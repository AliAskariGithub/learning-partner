import { and, asc, desc, eq, inArray } from 'drizzle-orm';
import { db } from '@/db';
import {
  Connection,
  connectionModels,
  connections,
  ModelPurpose,
  ModelTier,
} from '@/db/schema';
import { STORAGE_LIMITS } from '@/config/limits';
import { decryptApiKey, encryptApiKey } from '@/lib/crypto';
import { getConnectionProvider } from '@/lib/connections/registry';
import { getModelCatalogAdapter } from './registry';
import { computeModelMergePlan, toSafeConnectionModel } from './merge';
import {
  FetchMergeSummary,
  KeyTierInfo,
  ListModelsResult,
  NormalizedModel,
  ProbeResult,
  SafeConnectionModel,
} from './types';
import { sanitizeProviderError } from './probe-classifier';
import { normalizeOpenAICompatibleModel, OpenAICompatibleRawModel } from './adapters/openai-compatible';
import { ProviderId } from '@/lib/connections/types';

// Short server-side cache of list results to avoid hammering providers
interface CachedListEntry {
  result: ListModelsResult;
  expiresAt: number;
}
const listCache = new Map<string, CachedListEntry>();

export function clearListCacheForConnection(connectionId: string) {
  listCache.delete(connectionId);
}

/**
 * Resolves a fresh plaintext token for a connection, refreshing OAuth tokens if needed.
 * Never logs or exposes credentials.
 */
async function resolveConnectionToken(conn: Connection): Promise<string> {
  if (conn.callMode === 'browser') return '';
  let plainToken = conn.encryptedAccessToken ? decryptApiKey(conn.encryptedAccessToken) : '';

  const isExpiredOrSoon =
    conn.accessTokenExpiresAt &&
    conn.accessTokenExpiresAt.getTime() - Date.now() < 5 * 60 * 1000;

  if (isExpiredOrSoon && conn.encryptedRefreshToken) {
    const providerImpl = getConnectionProvider(conn.provider);
    if (providerImpl?.refresh) {
      const plainRefresh = decryptApiKey(conn.encryptedRefreshToken);
      const refreshed = await providerImpl.refresh(plainRefresh);
      plainToken = refreshed.accessToken;

      await db
        .update(connections)
        .set({
          encryptedAccessToken: encryptApiKey(refreshed.accessToken),
          encryptedRefreshToken: refreshed.refreshToken
            ? encryptApiKey(refreshed.refreshToken)
            : conn.encryptedRefreshToken,
          accessTokenExpiresAt: refreshed.expiresIn
            ? new Date(Date.now() + refreshed.expiresIn * 1000)
            : null,
          status: 'connected',
          lastError: null,
          updatedAt: new Date(),
        })
        .where(eq(connections.id, conn.id));
    }
  }

  return plainToken;
}

/**
 * Fetches models from the provider adapter (or uses browser-supplied raw models for browser mode)
 * and merges them into `connection_models` while preserving user selections & pins.
 */
export async function fetchAndMergeConnectionModels(
  userId: string,
  connectionId: string,
  options: {
    forceRefresh?: boolean;
    browserRawModels?: OpenAICompatibleRawModel[];
  } = {}
): Promise<{
  models: SafeConnectionModel[];
  summary: FetchMergeSummary;
  keyTier: KeyTierInfo;
  warnings?: string[];
}> {
  const [conn] = await db
    .select()
    .from(connections)
    .where(and(eq(connections.id, connectionId), eq(connections.userId, userId)))
    .limit(1);

  if (!conn) {
    throw new Error('Connection not found.');
  }

  const adapter = getModelCatalogAdapter(conn.provider);
  let listResult: ListModelsResult;

  try {
    if (conn.callMode === 'browser') {
      if (!options.browserRawModels) {
        throw new Error('Browser-mode connections must supply the fetched model list from the browser.');
      }
      const overrides = (conn.modelCapabilityOverrides as Record<string, Record<string, boolean>> | null) || null;
      const normalized = options.browserRawModels
        .filter((r) => Boolean(r?.id))
        .map((r) => normalizeOpenAICompatibleModel(r, conn.provider as ProviderId, overrides));
      listResult = {
        models: normalized,
        keyTier: await adapter.detectKeyTier(conn, ''),
      };
    } else {
      const cached = !options.forceRefresh ? listCache.get(conn.id) : undefined;
      if (cached && cached.expiresAt > Date.now()) {
        listResult = cached.result;
      } else {
        const plainToken = await resolveConnectionToken(conn);
        listResult = await adapter.listModels(conn, plainToken);
        listCache.set(conn.id, {
          result: listResult,
          expiresAt: Date.now() + STORAGE_LIMITS.MODEL_MANAGER.LIST_CACHE_TTL_MS,
        });
      }
    }
  } catch (err) {
    const cleanErr = sanitizeProviderError(err instanceof Error ? err.message : 'Failed to fetch models.');
    await db
      .update(connections)
      .set({
        lastFetchError: cleanErr,
        updatedAt: new Date(),
      })
      .where(eq(connections.id, conn.id));
    throw new Error(cleanErr);
  }

  const now = new Date();
  const existingRows = await db
    .select()
    .from(connectionModels)
    .where(and(eq(connectionModels.connectionId, conn.id), eq(connectionModels.userId, userId)));

  const plan = computeModelMergePlan(
    existingRows,
    listResult.models,
    now,
    STORAGE_LIMITS.MODEL_MANAGER.VERIFICATION_MAX_AGE_DAYS
  );

  // Insert new models in chunks
  if (plan.toInsert.length > 0) {
    const chunkSize = 100;
    for (let i = 0; i < plan.toInsert.length; i += chunkSize) {
      const batch = plan.toInsert.slice(i, i + chunkSize).map(({ model }, idx) => ({
        connectionId: conn.id,
        userId,
        modelId: model.id,
        displayName: model.displayName,
        family: model.family,
        purpose: model.purpose,
        tier: model.tier,
        pricing: model.pricing,
        contextWindow: model.contextWindow,
        maxOutputTokens: model.maxOutputTokens,
        capabilities: model.capabilities,
        flags: model.flags,
        availability: 'listed' as const,
        verification: 'untested' as const,
        selected: false,
        pinned: false,
        sortOrder: i + idx,
        firstSeenAt: now,
        lastSeenAt: now,
        createdAt: now,
        updatedAt: now,
      }));
      await db.insert(connectionModels).values(batch).onConflictDoNothing();
    }
  }

  // Update existing models (preserving selection, pin, sortOrder)
  for (const item of plan.toUpdate) {
    await db
      .update(connectionModels)
      .set({
        displayName: item.model.displayName,
        family: item.model.family,
        purpose: item.model.purpose,
        tier: item.model.tier,
        pricing: item.model.pricing,
        contextWindow: item.model.contextWindow,
        maxOutputTokens: item.model.maxOutputTokens,
        capabilities: item.model.capabilities,
        flags: item.model.flags,
        availability: 'listed',
        ...(item.resetVerification
          ? { verification: 'untested' as const, verificationDetail: null, lastVerifiedAt: null }
          : {}),
        lastSeenAt: now,
        updatedAt: now,
      })
      .where(and(eq(connectionModels.id, item.id), eq(connectionModels.userId, userId)));
  }

  // Mark missing models as removed_by_provider (preserving selection)
  if (plan.toMarkRemoved.length > 0) {
    const removedIds = plan.toMarkRemoved.map((r) => r.id);
    await db
      .update(connectionModels)
      .set({
        availability: 'removed_by_provider',
        updatedAt: now,
      })
      .where(and(inArray(connectionModels.id, removedIds), eq(connectionModels.userId, userId)));
  }

  const keyTier = listResult.keyTier || { tier: 'unknown' as ModelTier, reason: 'Unknown key tier' };

  await db
    .update(connections)
    .set({
      keyTier: keyTier.tier,
      keyTierReason: keyTier.reason,
      lastFetchedAt: now,
      lastFetchError: null,
      updatedAt: now,
    })
    .where(eq(connections.id, conn.id));

  const updatedRows = await db
    .select()
    .from(connectionModels)
    .where(and(eq(connectionModels.connectionId, conn.id), eq(connectionModels.userId, userId)))
    .orderBy(desc(connectionModels.pinned), asc(connectionModels.sortOrder), asc(connectionModels.displayName));

  return {
    models: updatedRows.map((r) => toSafeConnectionModel(r)),
    summary: plan.summary,
    keyTier,
    warnings: listResult.warnings,
  };
}

/**
 * Runs budgeted, opt-in probing on 1 or up to PROBE_BATCH_CAP models.
 * - Never probes OpenRouter or ChatGPT plan connections in bulk.
 * - Pauses remaining batch if consecutive 429 rate limits occur.
 */
export async function probeConnectionModels(
  userId: string,
  connectionId: string,
  modelIds: string[],
  options: { batchCap?: number } = {}
): Promise<{
  results: Record<string, ProbeResult>;
  pausedDueToRateLimit: boolean;
  testedCount: number;
}> {
  const uniqueIds = Array.from(new Set(modelIds.map((m) => m.trim()).filter(Boolean)));
  if (uniqueIds.length === 0) {
    return { results: {}, pausedDueToRateLimit: false, testedCount: 0 };
  }

  const [conn] = await db
    .select()
    .from(connections)
    .where(and(eq(connections.id, connectionId), eq(connections.userId, userId)))
    .limit(1);

  if (!conn) {
    throw new Error('Connection not found.');
  }

  const adapter = getModelCatalogAdapter(conn.provider);
  const cap = options.batchCap ?? STORAGE_LIMITS.MODEL_MANAGER.PROBE_BATCH_CAP;

  if (uniqueIds.length > 1 && !adapter.supportsBulkProbe) {
    throw new Error(
      `Bulk testing is disabled for ${conn.provider} to protect your daily/plan limits. Test models one at a time if needed.`
    );
  }

  if (uniqueIds.length > cap) {
    throw new Error(`Batch test is capped at ${cap} models at a time.`);
  }

  const dbRows = await db
    .select()
    .from(connectionModels)
    .where(
      and(
        eq(connectionModels.connectionId, conn.id),
        eq(connectionModels.userId, userId),
        inArray(connectionModels.modelId, uniqueIds)
      )
    );
  const purposeById = new Map<string, ModelPurpose>();
  for (const row of dbRows) {
    purposeById.set(row.modelId, row.purpose);
  }

  const plainToken = await resolveConnectionToken(conn);
  const results: Record<string, ProbeResult> = {};
  const concurrency = Math.min(STORAGE_LIMITS.MODEL_MANAGER.PROBE_CONCURRENCY, uniqueIds.length);
  let consecutive429 = 0;
  let pausedDueToRateLimit = false;
  let index = 0;

  async function worker() {
    while (index < uniqueIds.length && !pausedDueToRateLimit) {
      const currentIdx = index++;
      const modelId = uniqueIds[currentIdx];
      const purpose = purposeById.get(modelId) || 'chat';

      const res = await adapter.probeModel(conn, plainToken, modelId, purpose);
      results[modelId] = res;

      if (res.status === 'rate_limited') {
        consecutive429++;
        if (consecutive429 >= STORAGE_LIMITS.MODEL_MANAGER.PROBE_CONSECUTIVE_429_PAUSE) {
          pausedDueToRateLimit = true;
        }
      } else {
        consecutive429 = 0;
      }

      if (res.status !== 'skipped') {
        await db
          .update(connectionModels)
          .set({
            verification: res.status,
            verificationDetail: res.detail,
            lastVerifiedAt: new Date(),
            updatedAt: new Date(),
          })
          .where(
            and(
              eq(connectionModels.connectionId, conn.id),
              eq(connectionModels.userId, userId),
              eq(connectionModels.modelId, modelId)
            )
          );
      }
    }
  }

  await Promise.all(Array.from({ length: concurrency }, () => worker()));

  return {
    results,
    pausedDueToRateLimit,
    testedCount: Object.keys(results).length,
  };
}

/**
 * Updates selected / pinned state for models on a connection, enforcing the soft cap
 * and keeping legacy `configuredModels` in sync for `getCredentialsForRequest()`.
 */
export async function updateConnectionModelSelections(
  userId: string,
  connectionId: string,
  params: {
    selectedModelIds?: string[];
    pinnedModelIds?: string[];
    removeModelIds?: string[];
  }
): Promise<{
  selectedCount: number;
  softCapExceeded: boolean;
}> {
  const [conn] = await db
    .select()
    .from(connections)
    .where(and(eq(connections.id, connectionId), eq(connections.userId, userId)))
    .limit(1);

  if (!conn) throw new Error('Connection not found.');

  const now = new Date();

  if (params.removeModelIds && params.removeModelIds.length > 0) {
    await db
      .delete(connectionModels)
      .where(
        and(
          eq(connectionModels.connectionId, connectionId),
          eq(connectionModels.userId, userId),
          inArray(connectionModels.modelId, params.removeModelIds)
        )
      );
  }

  let softCapExceeded = false;
  let selectedCount = 0;

  if (params.selectedModelIds) {
    const uniqueSelected = Array.from(new Set(params.selectedModelIds));
    if (uniqueSelected.length > STORAGE_LIMITS.MODEL_MANAGER.SOFT_CAP_SELECTED_PER_CONNECTION) {
      softCapExceeded = true;
    }
    const cappedSelected = uniqueSelected.slice(
      0,
      STORAGE_LIMITS.MODEL_MANAGER.SOFT_CAP_SELECTED_PER_CONNECTION
    );
    selectedCount = cappedSelected.length;

    // Reset all for this connection to false, then mark selected true
    await db
      .update(connectionModels)
      .set({ selected: false, updatedAt: now })
      .where(and(eq(connectionModels.connectionId, connectionId), eq(connectionModels.userId, userId)));

    if (cappedSelected.length > 0) {
      await db
        .update(connectionModels)
        .set({ selected: true, updatedAt: now })
        .where(
          and(
            eq(connectionModels.connectionId, connectionId),
            eq(connectionModels.userId, userId),
            inArray(connectionModels.modelId, cappedSelected)
          )
        );
    }

    // Sync into connection.modelCapabilityOverrides.configuredModels for getCredentialsForRequest compatibility
    const currentOverrides = (conn.modelCapabilityOverrides as Record<string, any>) || {};
    await db
      .update(connections)
      .set({
        modelCapabilityOverrides: {
          ...currentOverrides,
          configuredModels: cappedSelected,
        } as any,
        updatedAt: now,
      })
      .where(and(eq(connections.id, connectionId), eq(connections.userId, userId)));
  }

  if (params.pinnedModelIds) {
    const uniquePinned = Array.from(new Set(params.pinnedModelIds));
    await db
      .update(connectionModels)
      .set({ pinned: false, updatedAt: now })
      .where(and(eq(connectionModels.connectionId, connectionId), eq(connectionModels.userId, userId)));

    if (uniquePinned.length > 0) {
      await db
        .update(connectionModels)
        .set({ pinned: true, updatedAt: now })
        .where(
          and(
            eq(connectionModels.connectionId, connectionId),
            eq(connectionModels.userId, userId),
            inArray(connectionModels.modelId, uniquePinned)
          )
        );
    }
  }

  return { selectedCount, softCapExceeded };
}

/**
 * Returns all connection models for a user, safely serialized without rawMetadata or credentials.
 */
export async function listUserConnectionModels(
  userId: string,
  options: { connectionId?: string; selectedOnly?: boolean; purpose?: ModelPurpose } = {}
): Promise<SafeConnectionModel[]> {
  const conditions = [eq(connectionModels.userId, userId)];
  if (options.connectionId) {
    conditions.push(eq(connectionModels.connectionId, options.connectionId));
  }
  if (options.selectedOnly) {
    conditions.push(eq(connectionModels.selected, true));
  }
  if (options.purpose) {
    conditions.push(eq(connectionModels.purpose, options.purpose));
  }

  const rows = await db
    .select()
    .from(connectionModels)
    .where(and(...conditions))
    .orderBy(desc(connectionModels.pinned), asc(connectionModels.sortOrder), asc(connectionModels.displayName));

  return rows.map((r) => toSafeConnectionModel(r));
}

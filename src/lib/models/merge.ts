import {
  ConnectionModel,
  ModelAvailability,
  ModelVerificationStatus,
} from '@/db/schema';
import { STORAGE_LIMITS } from '@/config/limits';
import { FetchMergeSummary, NormalizedModel, SafeConnectionModel } from './types';

export interface MergeExistingRow {
  id: string;
  modelId: string;
  displayName: string;
  family: string;
  purpose: ConnectionModel['purpose'];
  tier: ConnectionModel['tier'];
  pricing: ConnectionModel['pricing'];
  contextWindow: number | null;
  maxOutputTokens: number | null;
  capabilities: ConnectionModel['capabilities'];
  flags: ConnectionModel['flags'];
  availability: ModelAvailability;
  verification: ModelVerificationStatus;
  verificationDetail: string | null;
  lastVerifiedAt: Date | null;
  selected: boolean;
  pinned: boolean;
  sortOrder: number;
  firstSeenAt: Date;
  lastSeenAt: Date;
}

export interface MergePlan {
  toInsert: Array<{
    modelId: string;
    model: NormalizedModel;
  }>;
  toUpdate: Array<{
    id: string;
    modelId: string;
    model: NormalizedModel;
    resetVerification: boolean;
    preservedSelected: boolean;
    preservedPinned: boolean;
    preservedSortOrder: number;
  }>;
  toMarkRemoved: Array<{
    id: string;
    modelId: string;
    preservedSelected: boolean;
  }>;
  summary: FetchMergeSummary;
}

/**
 * Pure merge planner for refetching provider models without losing user selections, pins, or valid verifications.
 * - New models -> inserted as `listed`, `selected: false`, `verification: 'untested'`
 * - Existing models still listed -> metadata updated, `availability: 'listed'`, selection & pin preserved,
 *   verification kept unless older than `verificationMaxAgeDays`
 * - Previously listed models missing from incoming list -> kept in DB as `removed_by_provider`, selection preserved
 */
export function computeModelMergePlan(
  existingRows: MergeExistingRow[],
  incomingModels: NormalizedModel[],
  now: Date = new Date(),
  verificationMaxAgeDays: number = STORAGE_LIMITS.MODEL_MANAGER.VERIFICATION_MAX_AGE_DAYS
): MergePlan {
  const existingById = new Map<string, MergeExistingRow>();
  for (const row of existingRows) {
    existingById.set(row.modelId, row);
  }

  const incomingById = new Map<string, NormalizedModel>();
  for (const m of incomingModels) {
    if (m.id && !incomingById.has(m.id)) {
      incomingById.set(m.id, m);
    }
  }

  const maxAgeMs = verificationMaxAgeDays * 24 * 60 * 60 * 1000;
  const toInsert: MergePlan['toInsert'] = [];
  const toUpdate: MergePlan['toUpdate'] = [];
  const toMarkRemoved: MergePlan['toMarkRemoved'] = [];

  for (const [modelId, model] of incomingById.entries()) {
    const existing = existingById.get(modelId);
    if (!existing) {
      toInsert.push({ modelId, model });
    } else {
      const isVerificationExpired =
        existing.lastVerifiedAt !== null &&
        now.getTime() - existing.lastVerifiedAt.getTime() > maxAgeMs;

      toUpdate.push({
        id: existing.id,
        modelId,
        model,
        resetVerification: isVerificationExpired,
        preservedSelected: existing.selected,
        preservedPinned: existing.pinned,
        preservedSortOrder: existing.sortOrder,
      });
    }
  }

  for (const existing of existingRows) {
    if (!incomingById.has(existing.modelId) && existing.availability !== 'removed_by_provider') {
      toMarkRemoved.push({
        id: existing.id,
        modelId: existing.modelId,
        preservedSelected: existing.selected,
      });
    }
  }

  return {
    toInsert,
    toUpdate,
    toMarkRemoved,
    summary: {
      totalListed: incomingById.size,
      addedCount: toInsert.length,
      updatedCount: toUpdate.length,
      removedCount: toMarkRemoved.length,
      unchangedCount: existingRows.length - toUpdate.length - toMarkRemoved.length,
    },
  };
}

export function toSafeConnectionModel(
  row: ConnectionModel,
  recentNewThresholdMs: number = 24 * 60 * 60 * 1000
): SafeConnectionModel {
  const isNew = Date.now() - row.firstSeenAt.getTime() < recentNewThresholdMs;
  return {
    id: row.id,
    connectionId: row.connectionId,
    modelId: row.modelId,
    displayName: row.displayName,
    family: row.family,
    purpose: row.purpose,
    tier: row.tier,
    pricing: row.pricing ?? null,
    contextWindow: row.contextWindow ?? null,
    maxOutputTokens: row.maxOutputTokens ?? null,
    capabilities: row.capabilities,
    flags: row.flags,
    availability: row.availability,
    verification: row.verification,
    verificationDetail: row.verificationDetail ?? null,
    lastVerifiedAt: row.lastVerifiedAt ? row.lastVerifiedAt.toISOString() : null,
    selected: row.selected,
    pinned: row.pinned,
    sortOrder: row.sortOrder,
    firstSeenAt: row.firstSeenAt.toISOString(),
    lastSeenAt: row.lastSeenAt.toISOString(),
    isNew,
  };
}

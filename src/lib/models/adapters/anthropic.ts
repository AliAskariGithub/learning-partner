import { Connection, ModelPurpose } from '@/db/schema';
import { STORAGE_LIMITS } from '@/config/limits';
import { findCatalogHint } from '@/config/model-catalog';
import {
  KeyTierInfo,
  ListModelsResult,
  ModelCatalogAdapter,
  NormalizedModel,
  ProbeResult,
} from '../types';
import {
  classifyProbeException,
  classifyProbeResponse,
  defaultCapabilities,
  fetchWithRetry,
  readJsonWithSizeLimit,
} from '../probe-classifier';

export interface AnthropicRawModel {
  id: string;
  type?: string;
  display_name?: string;
  name?: string;
  created_at?: string;
  lifecycle?: 'active' | 'deprecated' | 'retired' | string;
  max_tokens?: number;
  context_window?: number;
  capabilities?: {
    image_input?: boolean;
    vision?: boolean;
    structured_outputs?: boolean;
    tool_use?: boolean;
    thinking?: boolean;
    reasoning?: boolean;
  };
}

function deriveAnthropicFamily(id: string): string {
  const lower = id.toLowerCase();
  if (lower.includes('opus')) return 'Claude Opus';
  if (lower.includes('sonnet')) return 'Claude Sonnet';
  if (lower.includes('haiku')) return 'Claude Haiku';
  return 'Claude';
}

export function normalizeAnthropicModel(raw: AnthropicRawModel): NormalizedModel {
  const id = String(raw.id || '').trim();
  const hint = findCatalogHint('anthropic', id);
  const lower = id.toLowerCase();
  const apiCaps = raw.capabilities;

  const caps = {
    ...defaultCapabilities(),
    text: true,
    vision: apiCaps?.vision ?? apiCaps?.image_input ?? hint?.capabilities?.vision ?? !lower.includes('claude-2'),
    audio_input: false,
    audio_output: false,
    structured_output: apiCaps?.structured_outputs ?? hint?.capabilities?.structured_output ?? true,
    tool_use: apiCaps?.tool_use ?? hint?.capabilities?.tool_use ?? true,
    reasoning: apiCaps?.reasoning ?? apiCaps?.thinking ?? hint?.capabilities?.reasoning ?? (lower.includes('3-7') || lower.includes('sonnet-4') || lower.includes('opus-4')),
    streaming: true,
  };

  return {
    id,
    displayName: raw.display_name || raw.name || id,
    family: hint?.family || deriveAnthropicFamily(id),
    provider: 'anthropic',
    purpose: 'chat',
    tier: 'paid',
    pricing: null,
    contextWindow: raw.context_window ?? hint?.contextWindow ?? 200000,
    maxOutputTokens: raw.max_tokens ?? hint?.maxOutputTokens ?? 8192,
    capabilities: caps,
    flags: {
      preview: lower.includes('preview'),
      experimental: lower.includes('exp'),
      deprecated: raw.lifecycle === 'deprecated' || raw.lifecycle === 'retired' || lower.includes('claude-2'),
      router: false,
      recommended: hint?.recommended,
    },
    rawMetadata: raw as unknown as Record<string, unknown>,
  };
}

export const anthropicModelAdapter: ModelCatalogAdapter = {
  provider: 'anthropic',
  supportsBulkProbe: true,

  async detectKeyTier(): Promise<KeyTierInfo> {
    return {
      tier: 'paid',
      reason: 'Anthropic API requires paid API credits.',
    };
  },

  async listModels(connection: Connection, plainToken: string): Promise<ListModelsResult> {
    if (!plainToken) {
      throw new Error('Anthropic API key is missing.');
    }

    const models: NormalizedModel[] = [];
    let afterId: string | undefined;
    let pageCount = 0;
    let hasMore = false;

    do {
      pageCount++;
      const params = new URLSearchParams({ limit: '1000' });
      if (afterId) params.set('after_id', afterId);

      const res = await fetchWithRetry(
        `https://api.anthropic.com/v1/models?${params.toString()}`,
        {
          headers: {
            'x-api-key': plainToken,
            'anthropic-version': '2023-06-01',
          },
        },
        { maxRetries: 2, timeoutMs: 15000 }
      );

      if (!res.ok) {
        const errBody = await res.json().catch(() => ({}));
        throw new Error(errBody?.error?.message || `Anthropic returned HTTP ${res.status}`);
      }

      const json = await readJsonWithSizeLimit<{
        data?: AnthropicRawModel[];
        has_more?: boolean;
        last_id?: string;
      }>(res, STORAGE_LIMITS.MODEL_MANAGER.MAX_LIST_RESPONSE_BYTES);

      for (const raw of json.data || []) {
        if (!raw?.id) continue;
        models.push(normalizeAnthropicModel(raw));
      }

      hasMore = Boolean(json.has_more && json.last_id);
      afterId = json.last_id;
    } while (hasMore && pageCount < STORAGE_LIMITS.MODEL_MANAGER.MAX_PAGINATION_PAGES);

    return {
      models,
      keyTier: await this.detectKeyTier(connection, plainToken),
      truncated: hasMore,
    };
  },

  async probeModel(
    _connection: Connection,
    plainToken: string,
    modelId: string,
    purpose: ModelPurpose = 'chat'
  ): Promise<ProbeResult> {
    if (purpose !== 'chat') {
      return { status: 'skipped', detail: `Safe probe not supported for ${purpose}.` };
    }
    const start = Date.now();
    try {
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': plainToken,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          model: modelId,
          max_tokens: 4,
          messages: [{ role: 'user', content: 'Hi' }],
        }),
        signal: AbortSignal.timeout(STORAGE_LIMITS.MODEL_MANAGER.PROBE_TIMEOUT_MS),
      });
      const latencyMs = Date.now() - start;
      if (res.ok) return classifyProbeResponse(res.status, '', latencyMs);
      const errBody = await res.json().catch(() => ({}));
      return classifyProbeResponse(res.status, errBody?.error?.message || res.statusText, latencyMs);
    } catch (err) {
      return classifyProbeException(err, Date.now() - start);
    }
  },
};

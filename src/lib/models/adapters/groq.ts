import { Connection, ModelPurpose, ModelTier } from '@/db/schema';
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

export interface GroqRawModel {
  id: string;
  object?: string;
  created?: number;
  owned_by?: string;
  active?: boolean;
  context_window?: number;
  max_completion_tokens?: number;
}

export function normalizeGroqModel(raw: GroqRawModel, connectionKeyTier: ModelTier = 'unknown'): NormalizedModel {
  const id = String(raw.id || '').trim();
  const lower = id.toLowerCase();
  const hint = findCatalogHint('groq', id);
  const purpose: ModelPurpose =
    lower.includes('whisper') ? 'transcription' : lower.includes('guard') ? 'moderation' : 'chat';

  const caps = {
    ...defaultCapabilities(),
    text: purpose === 'chat',
    vision: lower.includes('vision') || lower.includes('llama-4'),
    audio_input: purpose === 'transcription',
    audio_output: false,
    structured_output: purpose === 'chat',
    tool_use: purpose === 'chat',
    reasoning: lower.includes('r1') || lower.includes('qwq') || lower.includes('deepseek'),
    streaming: purpose === 'chat',
    ...(hint?.capabilities || {}),
  };

  return {
    id,
    displayName: hint?.displayName || id,
    family: raw.owned_by || hint?.family || 'Groq',
    provider: 'groq',
    purpose,
    tier: connectionKeyTier,
    pricing: null,
    contextWindow: raw.context_window ?? hint?.contextWindow ?? null,
    maxOutputTokens: raw.max_completion_tokens ?? hint?.maxOutputTokens ?? null,
    capabilities: caps,
    flags: {
      preview: lower.includes('preview'),
      experimental: lower.includes('exp'),
      deprecated: raw.active === false,
      router: false,
      recommended: hint?.recommended,
    },
    rawMetadata: raw as unknown as Record<string, unknown>,
  };
}

export const groqModelAdapter: ModelCatalogAdapter = {
  provider: 'groq',
  supportsBulkProbe: true,

  async detectKeyTier(connection: Connection): Promise<KeyTierInfo> {
    // Groq's API does not expose organization plan; respect user-configured setting on connection
    const stored = (connection.keyTier as ModelTier) || 'unknown';
    if (stored === 'free') {
      return {
        tier: 'free',
        reason: connection.keyTierReason || 'Marked as Groq Free Plan in connection settings.',
      };
    }
    if (stored === 'paid') {
      return {
        tier: 'paid',
        reason: connection.keyTierReason || 'Marked as Groq Paid / Developer Plan in connection settings.',
      };
    }
    return {
      tier: 'unknown',
      reason: 'Groq API does not expose your plan tier. You can mark it as Free or Paid in connection settings.',
    };
  },

  async listModels(connection: Connection, plainToken: string): Promise<ListModelsResult> {
    if (!plainToken) {
      throw new Error('Groq API key is missing.');
    }

    const res = await fetchWithRetry(
      'https://api.groq.com/openai/v1/models',
      { headers: { Authorization: `Bearer ${plainToken}` } },
      { maxRetries: 2, timeoutMs: 15000 }
    );

    if (!res.ok) {
      const errBody = await res.json().catch(() => ({}));
      throw new Error(errBody?.error?.message || `Groq returned HTTP ${res.status}`);
    }

    const json = await readJsonWithSizeLimit<{ data?: GroqRawModel[] }>(
      res,
      STORAGE_LIMITS.MODEL_MANAGER.MAX_LIST_RESPONSE_BYTES
    );

    const keyTier = await this.detectKeyTier(connection, plainToken);
    const models = (json.data || [])
      .filter((raw) => Boolean(raw?.id) && raw.active !== false)
      .map((raw) => normalizeGroqModel(raw, keyTier.tier));

    return {
      models,
      keyTier,
    };
  },

  async probeModel(
    _connection: Connection,
    plainToken: string,
    modelId: string,
    purpose: ModelPurpose = 'chat'
  ): Promise<ProbeResult> {
    if (purpose !== 'chat') {
      return { status: 'skipped', detail: `Safe tiny probe is not supported for ${purpose} models on Groq.` };
    }

    const start = Date.now();
    try {
      const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${plainToken}`,
        },
        body: JSON.stringify({
          model: modelId,
          messages: [{ role: 'user', content: 'Hi' }],
          max_tokens: 4,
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

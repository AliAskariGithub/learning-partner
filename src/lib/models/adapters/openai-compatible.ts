import { Connection, ModelPurpose } from '@/db/schema';
import { STORAGE_LIMITS } from '@/config/limits';
import { ProviderId } from '@/lib/connections/types';
import { ssrfSafeFetch } from '@/lib/security/ssrf';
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
  readJsonWithSizeLimit,
} from '../probe-classifier';

export interface OpenAICompatibleRawModel {
  id: string;
  name?: string;
  owned_by?: string;
  context_length?: number;
  context_window?: number;
}

export function normalizeOpenAICompatibleModel(
  raw: OpenAICompatibleRawModel,
  provider: ProviderId = 'custom',
  overrides?: Record<string, Record<string, boolean>> | null
): NormalizedModel {
  const id = String(raw.id || '').trim();
  const modelOverride = overrides?.[id] || {};
  const baseCaps = defaultCapabilities();

  return {
    id,
    displayName: raw.name || id,
    family: raw.owned_by || (provider === 'omniroute' ? 'OmniRoute' : 'Custom'),
    provider,
    purpose: 'chat',
    tier: 'unknown',
    pricing: null,
    contextWindow: raw.context_length ?? raw.context_window ?? 32768,
    maxOutputTokens: null,
    capabilities: {
      ...baseCaps,
      text: modelOverride.text ?? true,
      vision: modelOverride.vision ?? false,
      audio_input: modelOverride.audioInput ?? modelOverride.audio_input ?? false,
      audio_output: modelOverride.audioOutput ?? modelOverride.audio_output ?? false,
      structured_output: modelOverride.structuredOutput ?? modelOverride.structured_output ?? false,
      tool_use: modelOverride.toolUse ?? modelOverride.tool_use ?? false,
      reasoning: modelOverride.reasoning ?? false,
      streaming: modelOverride.streaming ?? true,
    },
    flags: {
      preview: id.toLowerCase().includes('preview'),
      experimental: id.toLowerCase().includes('exp'),
      deprecated: false,
      router: false,
    },
    rawMetadata: raw as unknown as Record<string, unknown>,
  };
}

export function createOpenAICompatibleAdapter(provider: ProviderId): ModelCatalogAdapter {
  const defaultBaseUrl =
    provider === 'omniroute' ? 'http://localhost:20128/v1' : 'http://localhost:11434/v1';

  return {
    provider,
    supportsBulkProbe: true,

    async detectKeyTier(connection: Connection): Promise<KeyTierInfo> {
      const base = connection.baseUrl || defaultBaseUrl;
      const isLocal = base.includes('localhost') || base.includes('127.0.0.1');
      return {
        tier: 'unknown',
        reason: isLocal
          ? 'Local / self-hosted OpenAI-compatible endpoint.'
          : 'OpenAI-compatible endpoint (billing depends on your provider).',
      };
    },

    async listModels(connection: Connection, plainToken: string): Promise<ListModelsResult> {
      const rawUrl = (connection.baseUrl?.trim() || defaultBaseUrl).replace(/\/+$/, '');
      if (connection.callMode === 'browser') {
        throw new Error(
          'Browser-mode endpoints must be fetched directly from your browser and synced to the server.'
        );
      }

      const res = await ssrfSafeFetch(
        `${rawUrl}/models`,
        {
          headers: plainToken ? { Authorization: `Bearer ${plainToken}` } : {},
        },
        { allowLocalInDev: true, timeoutMs: 12000 }
      );

      if (!res.ok) {
        throw new Error(`Endpoint returned HTTP ${res.status}: ${res.statusText}`);
      }

      const json = await readJsonWithSizeLimit<{ data?: OpenAICompatibleRawModel[] }>(
        res,
        STORAGE_LIMITS.MODEL_MANAGER.MAX_LIST_RESPONSE_BYTES
      );

      const overrides = (connection.modelCapabilityOverrides as Record<string, Record<string, boolean>> | null) || null;
      const models = (json.data || [])
        .filter((raw) => Boolean(raw?.id))
        .map((raw) => normalizeOpenAICompatibleModel(raw, provider, overrides));

      return {
        models,
        keyTier: await this.detectKeyTier(connection, plainToken),
      };
    },

    async probeModel(
      connection: Connection,
      plainToken: string,
      modelId: string,
      purpose: ModelPurpose = 'chat'
    ): Promise<ProbeResult> {
      if (connection.callMode === 'browser') {
        return {
          status: 'skipped',
          detail: 'Browser-mode endpoints are probed from your browser, not the server.',
        };
      }
      if (purpose !== 'chat') {
        return { status: 'skipped', detail: `Safe tiny probe not supported for ${purpose}.` };
      }

      const rawUrl = (connection.baseUrl?.trim() || defaultBaseUrl).replace(/\/+$/, '');
      const start = Date.now();
      try {
        const res = await ssrfSafeFetch(
          `${rawUrl}/chat/completions`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              ...(plainToken ? { Authorization: `Bearer ${plainToken}` } : {}),
            },
            body: JSON.stringify({
              model: modelId,
              messages: [{ role: 'user', content: 'Hi' }],
              max_tokens: 4,
            }),
          },
          { allowLocalInDev: true, timeoutMs: STORAGE_LIMITS.MODEL_MANAGER.PROBE_TIMEOUT_MS }
        );
        const latencyMs = Date.now() - start;
        if (res.ok) return classifyProbeResponse(res.status, '', latencyMs);
        const errBody = await res.json().catch(() => ({}));
        return classifyProbeResponse(res.status, errBody?.error?.message || res.statusText, latencyMs);
      } catch (err) {
        return classifyProbeException(err, Date.now() - start);
      }
    },
  };
}

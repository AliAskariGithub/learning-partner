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

export interface GeminiRawModel {
  name: string;
  baseModelId?: string;
  version?: string;
  displayName?: string;
  description?: string;
  inputTokenLimit?: number;
  outputTokenLimit?: number;
  supportedGenerationMethods?: string[];
}

function classifyGeminiPurpose(raw: GeminiRawModel, cleanId: string): ModelPurpose {
  const methods = (raw.supportedGenerationMethods || []).map((m) => m.toLowerCase());
  const lower = cleanId.toLowerCase();

  if (methods.includes('embedcontent') || methods.includes('batchembedcontents') || lower.includes('embedding')) {
    return 'embedding';
  }
  if (lower.includes('tts')) {
    return 'speech_tts';
  }
  if (lower.includes('imagen') || methods.includes('generateimages') || lower.includes('-image')) {
    return 'image_generation';
  }
  if (methods.includes('generatecontent') || methods.includes('streamgeneratecontent')) {
    return 'chat';
  }
  return 'other';
}

function deriveGeminiFamily(cleanId: string): string {
  const lower = cleanId.toLowerCase();
  if (lower.startsWith('gemini-3.8')) return 'Gemini 3.8';
  if (lower.startsWith('gemini-3.7')) return 'Gemini 3.7';
  if (lower.startsWith('gemini-3.5')) return 'Gemini 3.5';
  if (lower.startsWith('gemini-3')) return 'Gemini 3';
  if (lower.startsWith('gemini-2.5')) return 'Gemini 2.5';
  if (lower.startsWith('gemini-2.0')) return 'Gemini 2.0';
  if (lower.startsWith('gemini-1.5')) return 'Gemini 1.5';
  if (lower.includes('gemma')) return 'Gemma';
  if (lower.includes('imagen')) return 'Imagen';
  if (lower.includes('embedding')) return 'Gemini Embeddings';
  return 'Google Gemini';
}

export function normalizeGeminiModel(raw: GeminiRawModel): NormalizedModel {
  const cleanId = (raw.baseModelId || raw.name || '').replace(/^models\//, '').trim();
  const purpose = classifyGeminiPurpose(raw, cleanId);
  const hint = findCatalogHint('gemini', cleanId);
  const methods = (raw.supportedGenerationMethods || []).map((m) => m.toLowerCase());
  const lower = cleanId.toLowerCase();

  const baseCaps = defaultCapabilities();
  const caps = {
    ...baseCaps,
    text: purpose === 'chat',
    vision: purpose === 'chat' && !lower.includes('embedding'),
    audio_input: purpose === 'chat' && (lower.includes('gemini-2') || lower.includes('gemini-3')),
    audio_output: purpose === 'speech_tts' || Boolean(hint?.capabilities?.audio_output),
    structured_output: purpose === 'chat',
    tool_use: purpose === 'chat',
    reasoning: Boolean(hint?.capabilities?.reasoning) || lower.includes('pro') || lower.includes('thinking'),
    streaming: methods.includes('streamgeneratecontent') || purpose === 'chat',
    ...(hint?.capabilities || {}),
  };

  return {
    id: cleanId,
    displayName: raw.displayName || cleanId,
    family: hint?.family || deriveGeminiFamily(cleanId),
    provider: 'gemini',
    purpose,
    // Google's models.list does not expose price or tier; set tier to 'unknown' until tested
    // and attach bundled catalog hint labelled "hint, may be outdated".
    tier: 'unknown',
    pricing: null,
    contextWindow: raw.inputTokenLimit ?? hint?.contextWindow ?? null,
    maxOutputTokens: raw.outputTokenLimit ?? hint?.maxOutputTokens ?? null,
    capabilities: caps,
    flags: {
      preview: lower.includes('preview'),
      experimental: lower.includes('exp'),
      deprecated: lower.includes('deprecated') || lower.includes('legacy'),
      router: false,
      recommended: hint?.recommended,
      tierHint: hint?.tierHint ?? null,
      tierHintNote: hint?.tierHint ? 'hint, may be outdated' : null,
    },
    rawMetadata: raw as unknown as Record<string, unknown>,
  };
}

export const geminiModelAdapter: ModelCatalogAdapter = {
  provider: 'gemini',
  supportsBulkProbe: true,

  async detectKeyTier(): Promise<KeyTierInfo> {
    return {
      tier: 'unknown',
      reason: 'Google Gemini API does not expose key billing tier; test individual models to verify access.',
    };
  },

  async listModels(_connection: Connection, plainToken: string): Promise<ListModelsResult> {
    if (!plainToken) {
      throw new Error('Google Gemini API key is missing.');
    }

    const models: NormalizedModel[] = [];
    let pageToken: string | undefined;
    let pageCount = 0;

    do {
      pageCount++;
      const params = new URLSearchParams({
        pageSize: '1000',
        key: plainToken,
      });
      if (pageToken) {
        params.set('pageToken', pageToken);
      }

      const res = await fetchWithRetry(
        `https://generativelanguage.googleapis.com/v1beta/models?${params.toString()}`,
        {},
        { maxRetries: 2, timeoutMs: 15000 }
      );

      if (!res.ok) {
        const errBody = await res.json().catch(() => ({}));
        const msg = errBody?.error?.message || `Google Gemini returned HTTP ${res.status}`;
        throw new Error(msg);
      }

      const json = await readJsonWithSizeLimit<{
        models?: GeminiRawModel[];
        nextPageToken?: string;
      }>(res, STORAGE_LIMITS.MODEL_MANAGER.MAX_LIST_RESPONSE_BYTES);

      for (const raw of json.models || []) {
        if (!raw?.name) continue;
        models.push(normalizeGeminiModel(raw));
      }

      pageToken = json.nextPageToken || undefined;
    } while (pageToken && pageCount < STORAGE_LIMITS.MODEL_MANAGER.MAX_PAGINATION_PAGES);

    return {
      models,
      keyTier: await this.detectKeyTier(_connection, plainToken),
      truncated: Boolean(pageToken),
    };
  },

  async probeModel(
    _connection: Connection,
    plainToken: string,
    modelId: string,
    purpose: ModelPurpose = 'chat'
  ): Promise<ProbeResult> {
    const start = Date.now();
    try {
      if (purpose === 'embedding') {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(modelId)}:embedContent?key=${encodeURIComponent(plainToken)}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              content: { parts: [{ text: 'ping' }] },
            }),
            signal: AbortSignal.timeout(STORAGE_LIMITS.MODEL_MANAGER.PROBE_TIMEOUT_MS),
          }
        );
        const latencyMs = Date.now() - start;
        if (res.ok) return classifyProbeResponse(res.status, '', latencyMs);
        const errBody = await res.json().catch(() => ({}));
        return classifyProbeResponse(res.status, errBody?.error?.message || res.statusText, latencyMs);
      }

      if (purpose !== 'chat') {
        return {
          status: 'skipped',
          detail: `Safe tiny probe is not supported for ${purpose} models on Gemini.`,
        };
      }

      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(modelId)}:generateContent?key=${encodeURIComponent(plainToken)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ role: 'user', parts: [{ text: 'Hi' }] }],
            generationConfig: { maxOutputTokens: 4 },
          }),
          signal: AbortSignal.timeout(STORAGE_LIMITS.MODEL_MANAGER.PROBE_TIMEOUT_MS),
        }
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

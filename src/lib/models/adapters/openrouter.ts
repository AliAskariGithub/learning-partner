import { Connection, ModelPurpose, ModelTier } from '@/db/schema';
import { STORAGE_LIMITS } from '@/config/limits';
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
  fetchWithRetry,
  readJsonWithSizeLimit,
} from '../probe-classifier';

export interface OpenRouterRawModel {
  id: string;
  name?: string;
  description?: string;
  context_length?: number;
  created?: number;
  architecture?: {
    modality?: string;
    input_modalities?: string[];
    output_modalities?: string[];
    tokenizer?: string;
  };
  pricing?: {
    prompt?: string | number;
    completion?: string | number;
    image?: string | number;
    request?: string | number;
  };
  top_provider?: {
    context_length?: number;
    max_completion_tokens?: number | null;
    is_moderated?: boolean;
  };
  supported_parameters?: string[];
}

function parsePerTokenPrice(val: string | number | undefined): number | null {
  if (val === undefined || val === null || val === '') return null;
  const num = typeof val === 'number' ? val : Number(val);
  if (!Number.isFinite(num)) return null;
  return num;
}

function deriveFamily(id: string): string {
  const slashIdx = id.indexOf('/');
  if (slashIdx > 0) {
    const vendor = id.slice(0, slashIdx);
    return vendor.charAt(0).toUpperCase() + vendor.slice(1);
  }
  return 'OpenRouter';
}

function derivePurpose(raw: OpenRouterRawModel): ModelPurpose {
  const outputMods = (raw.architecture?.output_modalities || []).map((m) => m.toLowerCase());
  const modalityStr = (raw.architecture?.modality || '').toLowerCase();
  const idLower = raw.id.toLowerCase();

  if (outputMods.includes('embeddings') || modalityStr.includes('->embeddings') || idLower.includes('embedding')) {
    return 'embedding';
  }
  if (outputMods.includes('speech') || outputMods.includes('audio') || idLower.includes('tts')) {
    return 'speech_tts';
  }
  if (outputMods.includes('transcription') || idLower.includes('whisper') || idLower.includes('transcribe')) {
    return 'transcription';
  }
  if (outputMods.includes('image') || modalityStr.endsWith('->image')) {
    return 'image_generation';
  }
  if (idLower.includes('moderation')) {
    return 'moderation';
  }
  if (outputMods.length === 0 || outputMods.includes('text') || modalityStr.includes('->text')) {
    return 'chat';
  }
  return 'other';
}

/**
 * Normalizes a single OpenRouter model object into NormalizedModel.
 * - Free = prompt === 0 && completion === 0 OR id.endsWith(':free')
 * - Sentinel price -1 (e.g. openrouter/auto) = router flag, pricing = null, tier = 'unknown' (NEVER free or cheapest)
 */
export function normalizeOpenRouterModel(raw: OpenRouterRawModel): NormalizedModel {
  const id = String(raw.id || '').trim();
  const promptNum = parsePerTokenPrice(raw.pricing?.prompt);
  const completionNum = parsePerTokenPrice(raw.pricing?.completion);

  const isRouter =
    promptNum === -1 ||
    completionNum === -1 ||
    id === 'openrouter/auto' ||
    id.endsWith('/auto');

  const isFree =
    !isRouter &&
    (id.endsWith(':free') || (promptNum === 0 && completionNum === 0));

  let tier: ModelTier = 'unknown';
  if (isRouter) {
    tier = 'unknown';
  } else if (isFree) {
    tier = 'free';
  } else if (promptNum !== null && promptNum > 0 || completionNum !== null && completionNum > 0) {
    tier = 'paid';
  }

  const pricing =
    isRouter || (promptNum === null && completionNum === null)
      ? null
      : {
          inputPer1M: promptNum !== null && promptNum >= 0 ? Number((promptNum * 1_000_000).toFixed(4)) : null,
          outputPer1M: completionNum !== null && completionNum >= 0 ? Number((completionNum * 1_000_000).toFixed(4)) : null,
          currency: 'USD',
        };

  const inputMods = (raw.architecture?.input_modalities || []).map((m) => m.toLowerCase());
  const outputMods = (raw.architecture?.output_modalities || []).map((m) => m.toLowerCase());
  const params = (raw.supported_parameters || []).map((p) => p.toLowerCase());
  const purpose = derivePurpose(raw);

  const idLower = id.toLowerCase();
  const nameLower = (raw.name || '').toLowerCase();

  return {
    id,
    displayName: raw.name || id,
    family: deriveFamily(id),
    provider: 'openrouter',
    purpose,
    tier,
    pricing,
    contextWindow: raw.context_length ?? raw.top_provider?.context_length ?? null,
    maxOutputTokens: raw.top_provider?.max_completion_tokens ?? null,
    capabilities: {
      text: purpose === 'chat' || outputMods.includes('text'),
      vision: inputMods.includes('image') || inputMods.includes('vision'),
      audio_input: inputMods.includes('audio') || purpose === 'transcription',
      audio_output: outputMods.includes('audio') || outputMods.includes('speech') || purpose === 'speech_tts',
      structured_output: params.includes('response_format') || params.includes('structured_outputs'),
      tool_use: params.includes('tools') || params.includes('tool_choice'),
      reasoning: params.includes('reasoning') || params.includes('include_reasoning'),
      streaming: purpose === 'chat',
    },
    flags: {
      preview: idLower.includes('preview') || nameLower.includes('preview'),
      experimental: idLower.includes(':exp') || idLower.includes('experimental'),
      deprecated: idLower.includes('deprecated'),
      router: isRouter,
    },
    rawMetadata: raw as unknown as Record<string, unknown>,
  };
}

export function detectOpenRouterKeyTierFromPayload(payload: any): KeyTierInfo {
  const data = payload?.data || payload || {};
  const isFreeTier = Boolean(data.is_free_tier);
  const limit = typeof data.limit === 'number' ? data.limit : null;
  const limitRemaining = typeof data.limit_remaining === 'number' ? data.limit_remaining : null;
  const usage = typeof data.usage === 'number' ? data.usage : null;
  const usageDaily = typeof data.usage_daily === 'number' ? data.usage_daily : null;
  const freeDailyRem =
    typeof data.free_model_daily_requests === 'number' ? data.free_model_daily_requests : null;

  const quotaInfo = {
    isFreeTier,
    limit,
    limitRemaining,
    usage,
    usageDaily,
    freeModelDailyRemaining: freeDailyRem,
  };

  if (isFreeTier && (limitRemaining === null || limitRemaining <= 0)) {
    return {
      tier: 'free',
      reason:
        freeDailyRem !== null
          ? `OpenRouter free tier (${freeDailyRem} free requests remaining today).`
          : 'OpenRouter free tier (no purchased credits; restricted to :free models).',
      quotaInfo,
    };
  }

  if (limitRemaining !== null && limitRemaining > 0) {
    return {
      tier: 'paid',
      reason: `OpenRouter paid credits available ($${limitRemaining.toFixed(2)} remaining).`,
      quotaInfo,
    };
  }

  if (!isFreeTier && (usage !== null || limit === null)) {
    return {
      tier: 'paid',
      reason: 'OpenRouter account has purchased credits.',
      quotaInfo,
    };
  }

  return {
    tier: 'unknown',
    reason: 'Could not determine OpenRouter key credit status.',
    quotaInfo,
  };
}

export const openrouterModelAdapter: ModelCatalogAdapter = {
  provider: 'openrouter',
  supportsBulkProbe: false, // Free requests count against daily limit; never bulk probe

  async detectKeyTier(_connection: Connection, plainToken: string): Promise<KeyTierInfo> {
    if (!plainToken) {
      return { tier: 'unknown', reason: 'No OpenRouter API key available.' };
    }
    try {
      const res = await fetchWithRetry(
        'https://openrouter.ai/api/v1/key',
        { headers: { Authorization: `Bearer ${plainToken}` } },
        { maxRetries: 1, timeoutMs: 10000 }
      );
      if (!res.ok) {
        return { tier: 'unknown', reason: `OpenRouter key-info returned HTTP ${res.status}.` };
      }
      const data = await readJsonWithSizeLimit(res);
      return detectOpenRouterKeyTierFromPayload(data);
    } catch {
      return { tier: 'unknown', reason: 'Failed to query OpenRouter key info.' };
    }
  },

  async listModels(connection: Connection, plainToken: string): Promise<ListModelsResult> {
    const headers: Record<string, string> = {};
    if (plainToken) {
      headers.Authorization = `Bearer ${plainToken}`;
    }

    // Default /api/v1/models returns text-output models only; also request output_modalities=all
    // so embeddings, speech/TTS, transcription, and image models are included.
    const endpoints = [
      'https://openrouter.ai/api/v1/models',
      'https://openrouter.ai/api/v1/models?output_modalities=all',
    ];

    const byId = new Map<string, NormalizedModel>();
    const warnings: string[] = [];

    const results = await Promise.allSettled(
      endpoints.map(async (url) => {
        const res = await fetchWithRetry(url, { headers }, { maxRetries: 2, timeoutMs: 15000 });
        if (!res.ok) {
          throw new Error(`OpenRouter models endpoint returned HTTP ${res.status}`);
        }
        return readJsonWithSizeLimit<{ data?: OpenRouterRawModel[] }>(
          res,
          STORAGE_LIMITS.MODEL_MANAGER.MAX_LIST_RESPONSE_BYTES
        );
      })
    );

    let anySuccess = false;
    for (const r of results) {
      if (r.status === 'fulfilled' && Array.isArray(r.value?.data)) {
        anySuccess = true;
        for (const raw of r.value.data) {
          if (!raw?.id) continue;
          const norm = normalizeOpenRouterModel(raw);
          byId.set(norm.id, norm);
        }
      } else if (r.status === 'rejected') {
        warnings.push(r.reason instanceof Error ? r.reason.message : 'Partial fetch failure');
      }
    }

    if (!anySuccess) {
      throw new Error(warnings[0] || 'Failed to fetch models from OpenRouter.');
    }

    const keyTier = await this.detectKeyTier(connection, plainToken);

    return {
      models: Array.from(byId.values()),
      keyTier,
      warnings: warnings.length > 0 ? warnings : undefined,
    };
  },

  async probeModel(
    _connection: Connection,
    plainToken: string,
    modelId: string,
    purpose: ModelPurpose = 'chat'
  ): Promise<ProbeResult> {
    if (purpose !== 'chat') {
      return {
        status: 'skipped',
        detail: `Safe tiny probe is not supported for ${purpose} models on OpenRouter.`,
      };
    }

    const start = Date.now();
    try {
      const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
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
      if (res.ok) {
        return classifyProbeResponse(res.status, '', latencyMs);
      }
      const errBody = await res.json().catch(() => ({}));
      const msg = errBody?.error?.message || res.statusText;
      return classifyProbeResponse(res.status, msg, latencyMs);
    } catch (err) {
      return classifyProbeException(err, Date.now() - start);
    }
  },
};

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

export interface OpenAIRawModel {
  id: string;
  object?: string;
  created?: number;
  owned_by?: string;
  shutdown_date?: string | null;
}

function classifyOpenAIPurpose(id: string): ModelPurpose {
  const lower = id.toLowerCase();
  if (lower.includes('embedding')) return 'embedding';
  if (lower.startsWith('tts-') || lower.includes('-tts')) return 'speech_tts';
  if (lower.startsWith('whisper') || lower.includes('transcribe')) return 'transcription';
  if (lower.startsWith('dall-e') || lower.includes('gpt-image')) return 'image_generation';
  if (lower.includes('moderation')) return 'moderation';
  if (
    lower.startsWith('gpt-') ||
    lower.startsWith('o1') ||
    lower.startsWith('o3') ||
    lower.startsWith('o4') ||
    lower.startsWith('chatgpt-')
  ) {
    // Exclude realtime/audio-only specialized suffixes unless chat
    if (lower.includes('realtime')) return 'other';
    return 'chat';
  }
  return 'other';
}

function deriveOpenAIFamily(id: string): string {
  const lower = id.toLowerCase();
  if (lower.startsWith('gpt-4.1')) return 'GPT-4.1';
  if (lower.startsWith('gpt-4o')) return 'GPT-4o';
  if (lower.startsWith('gpt-4')) return 'GPT-4';
  if (lower.startsWith('o4') || lower.startsWith('o3') || lower.startsWith('o1')) return 'o-series Reasoning';
  if (lower.includes('embedding')) return 'Embeddings';
  if (lower.includes('tts')) return 'Text-to-Speech';
  if (lower.includes('whisper') || lower.includes('transcribe')) return 'Transcription';
  if (lower.includes('dall-e') || lower.includes('image')) return 'Image Generation';
  if (lower.includes('moderation')) return 'Moderation';
  return 'OpenAI Other';
}

export function normalizeOpenAIModel(raw: OpenAIRawModel): NormalizedModel {
  const id = String(raw.id || '').trim();
  const lower = id.toLowerCase();
  const purpose = classifyOpenAIPurpose(id);
  const hint = findCatalogHint('openai', id);

  const isReasoning = lower.startsWith('o1') || lower.startsWith('o3') || lower.startsWith('o4');
  const caps = {
    ...defaultCapabilities(),
    text: purpose === 'chat',
    vision: purpose === 'chat' && (lower.includes('4o') || lower.includes('4.1') || lower.includes('vision') || lower.startsWith('o3') || lower.startsWith('o4')),
    audio_input: purpose === 'transcription' || lower.includes('audio-preview'),
    audio_output: purpose === 'speech_tts' || lower.includes('audio-preview'),
    structured_output: purpose === 'chat',
    tool_use: purpose === 'chat',
    reasoning: isReasoning,
    streaming: purpose === 'chat' || purpose === 'speech_tts',
    ...(hint?.capabilities || {}),
  };

  return {
    id,
    displayName: hint?.displayName || id,
    family: hint?.family || deriveOpenAIFamily(id),
    provider: 'openai',
    purpose,
    tier: 'paid',
    pricing: null,
    contextWindow: hint?.contextWindow ?? (purpose === 'chat' ? 128000 : null),
    maxOutputTokens: hint?.maxOutputTokens ?? null,
    capabilities: caps,
    flags: {
      preview: lower.includes('preview'),
      experimental: lower.includes('exp'),
      deprecated: Boolean(raw.shutdown_date),
      router: false,
      recommended: hint?.recommended,
    },
    rawMetadata: raw as unknown as Record<string, unknown>,
  };
}

export const openaiModelAdapter: ModelCatalogAdapter = {
  provider: 'openai',
  supportsBulkProbe: true,

  async detectKeyTier(): Promise<KeyTierInfo> {
    return {
      tier: 'paid',
      reason: 'OpenAI API requires paid API credits or billing setup.',
    };
  },

  async listModels(connection: Connection, plainToken: string): Promise<ListModelsResult> {
    if (!plainToken) {
      throw new Error('OpenAI API key is missing.');
    }

    const res = await fetchWithRetry(
      'https://api.openai.com/v1/models',
      { headers: { Authorization: `Bearer ${plainToken}` } },
      { maxRetries: 2, timeoutMs: 15000 }
    );

    if (!res.ok) {
      const errBody = await res.json().catch(() => ({}));
      throw new Error(errBody?.error?.message || `OpenAI returned HTTP ${res.status}`);
    }

    const json = await readJsonWithSizeLimit<{ data?: OpenAIRawModel[] }>(
      res,
      STORAGE_LIMITS.MODEL_MANAGER.MAX_LIST_RESPONSE_BYTES
    );

    const models = (json.data || [])
      .filter((raw) => Boolean(raw?.id))
      .map((raw) => normalizeOpenAIModel(raw));

    return {
      models,
      keyTier: await this.detectKeyTier(connection, plainToken),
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
        const res = await fetch('https://api.openai.com/v1/embeddings', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${plainToken}`,
          },
          body: JSON.stringify({ model: modelId, input: 'ping' }),
          signal: AbortSignal.timeout(STORAGE_LIMITS.MODEL_MANAGER.PROBE_TIMEOUT_MS),
        });
        const latencyMs = Date.now() - start;
        if (res.ok) return classifyProbeResponse(res.status, '', latencyMs);
        const errBody = await res.json().catch(() => ({}));
        return classifyProbeResponse(res.status, errBody?.error?.message || res.statusText, latencyMs);
      }

      if (purpose === 'speech_tts') {
        const res = await fetch('https://api.openai.com/v1/audio/speech', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${plainToken}`,
          },
          body: JSON.stringify({ model: modelId, input: 'Hi', voice: 'alloy' }),
          signal: AbortSignal.timeout(STORAGE_LIMITS.MODEL_MANAGER.PROBE_TIMEOUT_MS),
        });
        const latencyMs = Date.now() - start;
        if (res.ok) return classifyProbeResponse(res.status, '', latencyMs);
        const errBody = await res.json().catch(() => ({}));
        return classifyProbeResponse(res.status, errBody?.error?.message || res.statusText, latencyMs);
      }

      if (purpose !== 'chat') {
        return {
          status: 'skipped',
          detail: `Safe tiny probe is not supported for ${purpose} models.`,
        };
      }

      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${plainToken}`,
        },
        body: JSON.stringify({
          model: modelId,
          messages: [{ role: 'user', content: 'Hi' }],
          max_completion_tokens: 4,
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

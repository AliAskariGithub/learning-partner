import {
  ModelCapabilitiesJson,
  ModelPurpose,
} from '@/db/schema';
import { ProviderId } from '@/lib/connections/types';

export interface CatalogModelHint {
  idPattern: string; // exact id or prefix/substring match
  matchType?: 'exact' | 'prefix' | 'contains';
  provider: ProviderId;
  displayName?: string;
  family?: string;
  purpose?: ModelPurpose;
  tierHint?: 'free' | 'paid';
  tierHintNote?: string;
  recommended?: boolean;
  contextWindow?: number;
  maxOutputTokens?: number;
  capabilities?: Partial<ModelCapabilitiesJson>;
}

/**
 * Bundled, editable model catalog for capability & tier hints.
 * Note: Free/paid hints for providers whose APIs do not expose tier (such as Google Gemini)
 * are always labelled "hint, may be outdated" in the UI and leave tier as "unknown" until tested.
 */
export const BUNDLED_MODEL_CATALOG: CatalogModelHint[] = [
  // ── Google Gemini (tier hints are "hint, may be outdated") ──
  {
    idPattern: 'gemini-3.8-flash',
    matchType: 'prefix',
    provider: 'gemini',
    family: 'Gemini 3.8',
    purpose: 'chat',
    tierHint: 'free',
    tierHintNote: 'hint, may be outdated',
    recommended: true,
    contextWindow: 1048576,
    maxOutputTokens: 65536,
    capabilities: {
      text: true,
      vision: true,
      audio_input: true,
      audio_output: true,
      structured_output: true,
      tool_use: true,
      reasoning: true,
      streaming: true,
    },
  },
  {
    idPattern: 'gemini-3.7-flash',
    matchType: 'prefix',
    provider: 'gemini',
    family: 'Gemini 3.7',
    purpose: 'chat',
    tierHint: 'free',
    tierHintNote: 'hint, may be outdated',
    recommended: true,
    contextWindow: 1048576,
    maxOutputTokens: 65536,
    capabilities: {
      text: true,
      vision: true,
      audio_input: true,
      audio_output: true,
      structured_output: true,
      tool_use: true,
      reasoning: true,
      streaming: true,
    },
  },
  {
    idPattern: 'gemini-3.5-flash',
    matchType: 'prefix',
    provider: 'gemini',
    family: 'Gemini 3.5',
    purpose: 'chat',
    tierHint: 'free',
    tierHintNote: 'hint, may be outdated',
    recommended: true,
    contextWindow: 1048576,
    maxOutputTokens: 65536,
    capabilities: {
      text: true,
      vision: true,
      audio_input: true,
      audio_output: false,
      structured_output: true,
      tool_use: true,
      reasoning: true,
      streaming: true,
    },
  },
  {
    idPattern: 'gemini-2.5-flash',
    matchType: 'prefix',
    provider: 'gemini',
    family: 'Gemini 2.5',
    purpose: 'chat',
    tierHint: 'free',
    tierHintNote: 'hint, may be outdated',
    recommended: true,
    contextWindow: 1048576,
    maxOutputTokens: 65536,
    capabilities: {
      text: true,
      vision: true,
      audio_input: true,
      audio_output: false,
      structured_output: true,
      tool_use: true,
      reasoning: true,
      streaming: true,
    },
  },
  {
    idPattern: 'gemini-2.5-pro',
    matchType: 'prefix',
    provider: 'gemini',
    family: 'Gemini 2.5',
    purpose: 'chat',
    tierHint: 'paid',
    tierHintNote: 'hint, may be outdated',
    recommended: true,
    contextWindow: 1048576,
    maxOutputTokens: 65536,
    capabilities: {
      text: true,
      vision: true,
      audio_input: true,
      audio_output: false,
      structured_output: true,
      tool_use: true,
      reasoning: true,
      streaming: true,
    },
  },
  {
    idPattern: 'gemini-2.0-flash',
    matchType: 'prefix',
    provider: 'gemini',
    family: 'Gemini 2.0',
    purpose: 'chat',
    tierHint: 'free',
    tierHintNote: 'hint, may be outdated',
    contextWindow: 1048576,
    maxOutputTokens: 8192,
    capabilities: {
      text: true,
      vision: true,
      audio_input: true,
      audio_output: false,
      structured_output: true,
      tool_use: true,
      reasoning: false,
      streaming: true,
    },
  },
  {
    idPattern: 'tts',
    matchType: 'contains',
    provider: 'gemini',
    family: 'Gemini TTS',
    purpose: 'speech_tts',
    tierHint: 'free',
    tierHintNote: 'hint, may be outdated',
    capabilities: {
      text: false,
      vision: false,
      audio_input: false,
      audio_output: true,
      structured_output: false,
      tool_use: false,
      reasoning: false,
      streaming: true,
    },
  },
  {
    idPattern: 'embedding',
    matchType: 'contains',
    provider: 'gemini',
    family: 'Gemini Embeddings',
    purpose: 'embedding',
    tierHint: 'free',
    tierHintNote: 'hint, may be outdated',
    capabilities: {
      text: false,
      vision: false,
      audio_input: false,
      audio_output: false,
      structured_output: false,
      tool_use: false,
      reasoning: false,
      streaming: false,
    },
  },

  // ── Anthropic Claude ──
  {
    idPattern: 'claude-opus-4',
    matchType: 'prefix',
    provider: 'anthropic',
    family: 'Claude 4 Opus',
    purpose: 'chat',
    recommended: true,
    contextWindow: 200000,
    maxOutputTokens: 32000,
    capabilities: {
      text: true,
      vision: true,
      audio_input: false,
      audio_output: false,
      structured_output: true,
      tool_use: true,
      reasoning: true,
      streaming: true,
    },
  },
  {
    idPattern: 'claude-sonnet-4',
    matchType: 'prefix',
    provider: 'anthropic',
    family: 'Claude 4 Sonnet',
    purpose: 'chat',
    recommended: true,
    contextWindow: 200000,
    maxOutputTokens: 64000,
    capabilities: {
      text: true,
      vision: true,
      audio_input: false,
      audio_output: false,
      structured_output: true,
      tool_use: true,
      reasoning: true,
      streaming: true,
    },
  },
  {
    idPattern: 'claude-3-7-sonnet',
    matchType: 'prefix',
    provider: 'anthropic',
    family: 'Claude 3.7',
    purpose: 'chat',
    recommended: true,
    contextWindow: 200000,
    maxOutputTokens: 64000,
    capabilities: {
      text: true,
      vision: true,
      audio_input: false,
      audio_output: false,
      structured_output: true,
      tool_use: true,
      reasoning: true,
      streaming: true,
    },
  },
  {
    idPattern: 'claude-3-5-sonnet',
    matchType: 'prefix',
    provider: 'anthropic',
    family: 'Claude 3.5',
    purpose: 'chat',
    recommended: true,
    contextWindow: 200000,
    maxOutputTokens: 8192,
    capabilities: {
      text: true,
      vision: true,
      audio_input: false,
      audio_output: false,
      structured_output: true,
      tool_use: true,
      reasoning: false,
      streaming: true,
    },
  },
  {
    idPattern: 'claude-3-5-haiku',
    matchType: 'prefix',
    provider: 'anthropic',
    family: 'Claude 3.5 Haiku',
    purpose: 'chat',
    recommended: true,
    contextWindow: 200000,
    maxOutputTokens: 8192,
    capabilities: {
      text: true,
      vision: true,
      audio_input: false,
      audio_output: false,
      structured_output: true,
      tool_use: true,
      reasoning: false,
      streaming: true,
    },
  },

  // ── OpenAI ──
  {
    idPattern: 'gpt-4o',
    matchType: 'prefix',
    provider: 'openai',
    family: 'GPT-4o',
    purpose: 'chat',
    recommended: true,
    contextWindow: 128000,
    maxOutputTokens: 16384,
    capabilities: {
      text: true,
      vision: true,
      audio_input: false,
      audio_output: false,
      structured_output: true,
      tool_use: true,
      reasoning: false,
      streaming: true,
    },
  },
  {
    idPattern: 'gpt-4.1',
    matchType: 'prefix',
    provider: 'openai',
    family: 'GPT-4.1',
    purpose: 'chat',
    recommended: true,
    contextWindow: 1047576,
    maxOutputTokens: 32768,
    capabilities: {
      text: true,
      vision: true,
      audio_input: false,
      audio_output: false,
      structured_output: true,
      tool_use: true,
      reasoning: false,
      streaming: true,
    },
  },
  {
    idPattern: 'o3',
    matchType: 'prefix',
    provider: 'openai',
    family: 'o-series Reasoning',
    purpose: 'chat',
    recommended: true,
    contextWindow: 200000,
    maxOutputTokens: 100000,
    capabilities: {
      text: true,
      vision: true,
      audio_input: false,
      audio_output: false,
      structured_output: true,
      tool_use: true,
      reasoning: true,
      streaming: true,
    },
  },
  {
    idPattern: 'o4-mini',
    matchType: 'prefix',
    provider: 'openai',
    family: 'o-series Reasoning',
    purpose: 'chat',
    recommended: true,
    contextWindow: 200000,
    maxOutputTokens: 100000,
    capabilities: {
      text: true,
      vision: true,
      audio_input: false,
      audio_output: false,
      structured_output: true,
      tool_use: true,
      reasoning: true,
      streaming: true,
    },
  },

  // ── Groq ──
  {
    idPattern: 'llama-3.3-70b',
    matchType: 'prefix',
    provider: 'groq',
    family: 'Llama 3.3',
    purpose: 'chat',
    recommended: true,
    capabilities: {
      text: true,
      vision: false,
      audio_input: false,
      audio_output: false,
      structured_output: true,
      tool_use: true,
      reasoning: false,
      streaming: true,
    },
  },
  {
    idPattern: 'whisper',
    matchType: 'contains',
    provider: 'groq',
    family: 'Whisper',
    purpose: 'transcription',
    capabilities: {
      text: false,
      vision: false,
      audio_input: true,
      audio_output: false,
      structured_output: false,
      tool_use: false,
      reasoning: false,
      streaming: false,
    },
  },
];

/**
 * Documented ChatGPT Plan models (used by the ChatGPT OAuth plan-usage adapter).
 */
export const CHATGPT_PLAN_MODELS: Array<{
  id: string;
  displayName: string;
  family: string;
  contextWindow: number;
  maxOutputTokens: number;
  recommended?: boolean;
  capabilities: ModelCapabilitiesJson;
}> = [
  {
    id: 'gpt-4o',
    displayName: 'GPT-4o',
    family: 'GPT-4o',
    contextWindow: 128000,
    maxOutputTokens: 16384,
    recommended: true,
    capabilities: {
      text: true,
      vision: true,
      audio_input: true,
      audio_output: false,
      structured_output: true,
      tool_use: true,
      reasoning: false,
      streaming: true,
    },
  },
  {
    id: 'gpt-4o-mini',
    displayName: 'GPT-4o Mini',
    family: 'GPT-4o',
    contextWindow: 128000,
    maxOutputTokens: 16384,
    recommended: true,
    capabilities: {
      text: true,
      vision: true,
      audio_input: false,
      audio_output: false,
      structured_output: true,
      tool_use: true,
      reasoning: false,
      streaming: true,
    },
  },
  {
    id: 'o3-mini',
    displayName: 'o3-mini',
    family: 'o-series Reasoning',
    contextWindow: 200000,
    maxOutputTokens: 100000,
    recommended: true,
    capabilities: {
      text: true,
      vision: false,
      audio_input: false,
      audio_output: false,
      structured_output: true,
      tool_use: true,
      reasoning: true,
      streaming: true,
    },
  },
  {
    id: 'o1',
    displayName: 'o1',
    family: 'o-series Reasoning',
    contextWindow: 200000,
    maxOutputTokens: 100000,
    capabilities: {
      text: true,
      vision: true,
      audio_input: false,
      audio_output: false,
      structured_output: true,
      tool_use: true,
      reasoning: true,
      streaming: true,
    },
  },
];

export function findCatalogHint(provider: ProviderId, modelId: string): CatalogModelHint | null {
  const lower = modelId.toLowerCase();
  for (const hint of BUNDLED_MODEL_CATALOG) {
    if (hint.provider !== provider) continue;
    const pat = hint.idPattern.toLowerCase();
    const mode = hint.matchType || 'prefix';
    if (mode === 'exact' && lower === pat) return hint;
    if (mode === 'prefix' && lower.startsWith(pat)) return hint;
    if (mode === 'contains' && lower.includes(pat)) return hint;
  }
  return null;
}

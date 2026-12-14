import { ProviderId } from '@/lib/connections/types';
import { ModelCatalogAdapter } from './types';
import { openrouterModelAdapter } from './adapters/openrouter';
import { geminiModelAdapter } from './adapters/gemini';
import { anthropicModelAdapter } from './adapters/anthropic';
import { openaiModelAdapter } from './adapters/openai';
import { groqModelAdapter } from './adapters/groq';
import { createOpenAICompatibleAdapter } from './adapters/openai-compatible';
import { chatgptModelAdapter } from './adapters/chatgpt';

export const MODEL_CATALOG_ADAPTERS: Record<ProviderId, ModelCatalogAdapter> = {
  openrouter: openrouterModelAdapter,
  gemini: geminiModelAdapter,
  anthropic: anthropicModelAdapter,
  openai: openaiModelAdapter,
  groq: groqModelAdapter,
  omniroute: createOpenAICompatibleAdapter('omniroute'),
  custom: createOpenAICompatibleAdapter('custom'),
  chatgpt: chatgptModelAdapter,
};

/**
 * Returns the ModelCatalogAdapter for the given provider, falling back to the generic OpenAI-compatible adapter.
 */
export function getModelCatalogAdapter(provider: string): ModelCatalogAdapter {
  const normalized = provider.toLowerCase();
  if (normalized === 'google') return MODEL_CATALOG_ADAPTERS.gemini;
  if (normalized in MODEL_CATALOG_ADAPTERS) {
    return MODEL_CATALOG_ADAPTERS[normalized as ProviderId];
  }
  return createOpenAICompatibleAdapter('custom');
}

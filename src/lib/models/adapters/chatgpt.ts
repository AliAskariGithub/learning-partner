import { Connection, ModelPurpose } from '@/db/schema';
import { CHATGPT_PLAN_MODELS } from '@/config/model-catalog';
import {
  KeyTierInfo,
  ListModelsResult,
  ModelCatalogAdapter,
  NormalizedModel,
  ProbeResult,
} from '../types';

export function getChatGPTPlanNormalizedModels(): NormalizedModel[] {
  return CHATGPT_PLAN_MODELS.map((m) => ({
    id: m.id,
    displayName: m.displayName,
    family: m.family,
    provider: 'chatgpt',
    purpose: 'chat',
    tier: 'paid',
    pricing: {
      inputPer1M: null,
      outputPer1M: null,
      note: 'Included in your ChatGPT plan',
    },
    contextWindow: m.contextWindow,
    maxOutputTokens: m.maxOutputTokens,
    capabilities: m.capabilities,
    flags: {
      preview: false,
      experimental: false,
      deprecated: false,
      router: false,
      recommended: m.recommended,
    },
  }));
}

export const chatgptModelAdapter: ModelCatalogAdapter = {
  provider: 'chatgpt',
  supportsBulkProbe: false, // Never bulk probe plan-funded connections

  async detectKeyTier(connection: Connection): Promise<KeyTierInfo> {
    if (connection.status === 'not_eligible') {
      return {
        tier: 'unknown',
        reason: 'ChatGPT Plus or Pro subscription required for direct plan token usage.',
      };
    }
    return {
      tier: 'paid',
      reason: 'Included in your ChatGPT plan (Plus/Pro allowance).',
    };
  },

  async listModels(connection: Connection, plainToken: string): Promise<ListModelsResult> {
    const models = getChatGPTPlanNormalizedModels();
    return {
      models,
      keyTier: await this.detectKeyTier(connection, plainToken),
    };
  },

  async probeModel(
    _connection: Connection,
    _plainToken: string,
    _modelId: string,
    _purpose: ModelPurpose = 'chat'
  ): Promise<ProbeResult> {
    return {
      status: 'skipped',
      detail: 'ChatGPT plan-funded models are managed by your plan allowance and do not use bulk probing.',
    };
  },
};

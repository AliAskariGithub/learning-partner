import test from 'node:test';
import assert from 'node:assert/strict';

import {
  normalizeOpenRouterModel,
  detectOpenRouterKeyTierFromPayload,
} from '../../src/lib/models/adapters/openrouter.ts';
import { normalizeGeminiModel } from '../../src/lib/models/adapters/gemini.ts';
import { normalizeAnthropicModel } from '../../src/lib/models/adapters/anthropic.ts';
import { normalizeOpenAIModel } from '../../src/lib/models/adapters/openai.ts';
import { normalizeGroqModel } from '../../src/lib/models/adapters/groq.ts';
import { normalizeOpenAICompatibleModel } from '../../src/lib/models/adapters/openai-compatible.ts';
import { getChatGPTPlanNormalizedModels } from '../../src/lib/models/adapters/chatgpt.ts';
import { computeModelMergePlan } from '../../src/lib/models/merge.ts';
import {
  classifyProbeResponse,
  classifyProbeException,
} from '../../src/lib/models/probe-classifier.ts';
import {
  filterAndSortModels,
  isModelDisabledForFreeKey,
} from '../../src/lib/models/filter-utils.ts';
import { buildDropdownConnectionGroups } from '../../src/lib/models/dropdown-utils.ts';
import { STORAGE_LIMITS } from '../../src/config/limits.ts';

test('Phase 8: OpenRouter Normalization (pricing 0, -1 router, modalities)', () => {
  // 1. Free model with pricing 0
  const freeModel = normalizeOpenRouterModel({
    id: 'meta-llama/llama-3.3-70b-instruct:free',
    name: 'Llama 3.3 70B (free)',
    context_length: 131072,
    architecture: {
      modality: 'text->text',
      input_modalities: ['text'],
      output_modalities: ['text'],
    },
    pricing: { prompt: '0', completion: '0' },
    supported_parameters: ['tools', 'response_format', 'reasoning'],
  });
  assert.equal(freeModel.tier, 'free');
  assert.equal(freeModel.flags.router, false);
  assert.equal(freeModel.pricing?.inputPer1M, 0);
  assert.equal(freeModel.capabilities.tool_use, true);
  assert.equal(freeModel.capabilities.structured_output, true);
  assert.equal(freeModel.capabilities.reasoning, true);

  // 2. Sentinel price -1 (openrouter/auto) -> NEVER free or cheapest, marked router
  const routerModel = normalizeOpenRouterModel({
    id: 'openrouter/auto',
    name: 'Auto Router',
    context_length: 200000,
    pricing: { prompt: '-1', completion: '-1' },
  });
  assert.equal(routerModel.flags.router, true);
  assert.equal(routerModel.pricing, null);
  assert.notEqual(routerModel.tier, 'free');

  // 3. Non-text modality (embeddings / speech)
  const embedModel = normalizeOpenRouterModel({
    id: 'openai/text-embedding-3-small',
    name: 'OpenAI Embeddings',
    architecture: {
      modality: 'text->embeddings',
      input_modalities: ['text'],
      output_modalities: ['embeddings'],
    },
    pricing: { prompt: '0.00000002', completion: '0' },
  });
  assert.equal(embedModel.purpose, 'embedding');
  assert.equal(embedModel.tier, 'paid');
});

test('Phase 8: Other Provider Normalizers (Gemini, Anthropic, OpenAI, Groq, OpenAI-Compatible, ChatGPT)', () => {
  // Gemini
  const gemChat = normalizeGeminiModel({
    name: 'models/gemini-2.5-flash',
    baseModelId: 'gemini-2.5-flash',
    displayName: 'Gemini 2.5 Flash',
    inputTokenLimit: 1048576,
    outputTokenLimit: 65536,
    supportedGenerationMethods: ['generateContent', 'streamGenerateContent'],
  });
  assert.equal(gemChat.id, 'gemini-2.5-flash');
  assert.equal(gemChat.purpose, 'chat');
  assert.equal(gemChat.tier, 'unknown');
  assert.equal(gemChat.flags.tierHintNote, 'hint, may be outdated');

  const gemEmbed = normalizeGeminiModel({
    name: 'models/text-embedding-004',
    supportedGenerationMethods: ['embedContent'],
  });
  assert.equal(gemEmbed.purpose, 'embedding');

  // Anthropic
  const claude = normalizeAnthropicModel({
    id: 'claude-3-7-sonnet-20250219',
    display_name: 'Claude 3.7 Sonnet',
    lifecycle: 'active',
    capabilities: { vision: true, tool_use: true, reasoning: true },
  });
  assert.equal(claude.tier, 'paid');
  assert.equal(claude.capabilities.vision, true);
  assert.equal(claude.capabilities.reasoning, true);

  // OpenAI purpose classification
  assert.equal(normalizeOpenAIModel({ id: 'gpt-4o' }).purpose, 'chat');
  assert.equal(normalizeOpenAIModel({ id: 'text-embedding-3-small' }).purpose, 'embedding');
  assert.equal(normalizeOpenAIModel({ id: 'tts-1' }).purpose, 'speech_tts');
  assert.equal(normalizeOpenAIModel({ id: 'whisper-1' }).purpose, 'transcription');
  assert.equal(normalizeOpenAIModel({ id: 'dall-e-3' }).purpose, 'image_generation');
  assert.equal(normalizeOpenAIModel({ id: 'omni-moderation-latest' }).purpose, 'moderation');
  assert.equal(normalizeOpenAIModel({ id: 'babbage-002' }).purpose, 'other');

  // Groq
  const groqModel = normalizeGroqModel(
    {
      id: 'llama-3.3-70b-versatile',
      owned_by: 'Meta',
      context_window: 131072,
      max_completion_tokens: 32768,
    },
    'free'
  );
  assert.equal(groqModel.tier, 'free');
  assert.equal(groqModel.contextWindow, 131072);

  // OpenAI-Compatible (text-only default + per-model override)
  const customModel = normalizeOpenAICompatibleModel(
    { id: 'qwen-2.5-vl' },
    'custom',
    { 'qwen-2.5-vl': { vision: true } }
  );
  assert.equal(customModel.capabilities.text, true);
  assert.equal(customModel.capabilities.vision, true);
  assert.equal(customModel.capabilities.audio_output, false);

  // ChatGPT Plan
  const planModels = getChatGPTPlanNormalizedModels();
  assert.ok(planModels.length > 0);
  assert.equal(planModels[0].pricing?.note, 'Included in your ChatGPT plan');
});

test('Phase 8: Key Tier Detection', () => {
  const freeOr = detectOpenRouterKeyTierFromPayload({
    data: { is_free_tier: true, limit_remaining: 0, free_model_daily_requests: 42 },
  });
  assert.equal(freeOr.tier, 'free');
  assert.equal(freeOr.quotaInfo?.freeModelDailyRemaining, 42);

  const paidOr = detectOpenRouterKeyTierFromPayload({
    data: { is_free_tier: false, limit_remaining: 15.5 },
  });
  assert.equal(paidOr.tier, 'paid');
});

test('Phase 8: Free vs Paid Default View Rules', () => {
  const baseCaps = {
    text: true,
    vision: false,
    audio_input: false,
    audio_output: false,
    structured_output: true,
    tool_use: true,
    reasoning: false,
    streaming: true,
  };
  const baseFlags = { preview: false, experimental: false, deprecated: false, router: false };
  const sampleModels = [
    {
      id: '1',
      connectionId: 'c1',
      modelId: 'free-model',
      displayName: 'Free Model',
      family: 'Llama',
      purpose: 'chat',
      tier: 'free',
      pricing: { inputPer1M: 0, outputPer1M: 0 },
      contextWindow: 32000,
      maxOutputTokens: 4096,
      capabilities: baseCaps,
      flags: baseFlags,
      availability: 'listed',
      verification: 'untested',
      verificationDetail: null,
      lastVerifiedAt: null,
      selected: false,
      pinned: false,
      sortOrder: 0,
      firstSeenAt: new Date().toISOString(),
      lastSeenAt: new Date().toISOString(),
    },
    {
      id: '2',
      connectionId: 'c1',
      modelId: 'paid-model',
      displayName: 'Paid Model',
      family: 'GPT',
      purpose: 'chat',
      tier: 'paid',
      pricing: { inputPer1M: 5, outputPer1M: 15 },
      contextWindow: 128000,
      maxOutputTokens: 8192,
      capabilities: baseCaps,
      flags: baseFlags,
      availability: 'listed',
      verification: 'untested',
      verificationDetail: null,
      lastVerifiedAt: null,
      selected: false,
      pinned: false,
      sortOrder: 1,
      firstSeenAt: new Date().toISOString(),
      lastSeenAt: new Date().toISOString(),
    },
  ];

  const freeDefaultVisible = filterAndSortModels(sampleModels, {
    search: '',
    purposeTab: 'chat',
    tierFilter: 'all',
    statusFilter: 'all',
    capabilityFilters: [],
    connectionKeyTier: 'free',
    showPaidOnFreeKey: false,
    sortBy: 'name',
  });
  assert.equal(freeDefaultVisible.length, 1);
  assert.equal(freeDefaultVisible[0].modelId, 'free-model');

  const freeWithToggleVisible = filterAndSortModels(sampleModels, {
    search: '',
    purposeTab: 'chat',
    tierFilter: 'all',
    statusFilter: 'all',
    capabilityFilters: [],
    connectionKeyTier: 'free',
    showPaidOnFreeKey: true,
    sortBy: 'name',
  });
  assert.equal(freeWithToggleVisible.length, 2);
  assert.equal(isModelDisabledForFreeKey(sampleModels[1], 'free'), true);
});

test('Phase 8: Merge Logic on Refetch (new, removed, preserved selection, verification age)', () => {
  const now = new Date('2026-12-08T12:00:00Z');
  const oldVerifiedAt = new Date('2026-11-01T12:00:00Z'); // > 14 days old
  const freshVerifiedAt = new Date('2026-12-05T12:00:00Z'); // < 14 days old
  const baseCaps = {
    text: true,
    vision: false,
    audio_input: false,
    audio_output: false,
    structured_output: true,
    tool_use: true,
    reasoning: false,
    streaming: true,
  };
  const baseFlags = { preview: false, experimental: false, deprecated: false, router: false };

  const existingRows = [
    {
      id: 'row-1',
      modelId: 'kept-selected-fresh',
      displayName: 'Kept Fresh',
      family: 'Gemini',
      purpose: 'chat',
      tier: 'unknown',
      pricing: null,
      contextWindow: 100000,
      maxOutputTokens: 8192,
      capabilities: baseCaps,
      flags: baseFlags,
      availability: 'listed',
      verification: 'working',
      verificationDetail: 'OK',
      lastVerifiedAt: freshVerifiedAt,
      selected: true,
      pinned: true,
      sortOrder: 0,
      firstSeenAt: oldVerifiedAt,
      lastSeenAt: freshVerifiedAt,
    },
    {
      id: 'row-2',
      modelId: 'kept-stale-verification',
      displayName: 'Kept Stale',
      family: 'Gemini',
      purpose: 'chat',
      tier: 'unknown',
      pricing: null,
      contextWindow: 100000,
      maxOutputTokens: 8192,
      capabilities: baseCaps,
      flags: baseFlags,
      availability: 'listed',
      verification: 'working',
      verificationDetail: 'OK',
      lastVerifiedAt: oldVerifiedAt,
      selected: false,
      pinned: false,
      sortOrder: 1,
      firstSeenAt: oldVerifiedAt,
      lastSeenAt: oldVerifiedAt,
    },
    {
      id: 'row-3',
      modelId: 'disappeared-model',
      displayName: 'Old Disappeared',
      family: 'Gemini',
      purpose: 'chat',
      tier: 'unknown',
      pricing: null,
      contextWindow: 32000,
      maxOutputTokens: 4096,
      capabilities: baseCaps,
      flags: baseFlags,
      availability: 'listed',
      verification: 'working',
      verificationDetail: 'OK',
      lastVerifiedAt: freshVerifiedAt,
      selected: true,
      pinned: false,
      sortOrder: 2,
      firstSeenAt: oldVerifiedAt,
      lastSeenAt: freshVerifiedAt,
    },
  ];

  const incoming = [
    {
      id: 'kept-selected-fresh',
      displayName: 'Kept Fresh Updated',
      family: 'Gemini',
      provider: 'gemini',
      purpose: 'chat',
      tier: 'unknown',
      pricing: null,
      contextWindow: 200000,
      maxOutputTokens: 8192,
      capabilities: baseCaps,
      flags: baseFlags,
    },
    {
      id: 'kept-stale-verification',
      displayName: 'Kept Stale',
      family: 'Gemini',
      provider: 'gemini',
      purpose: 'chat',
      tier: 'unknown',
      pricing: null,
      contextWindow: 100000,
      maxOutputTokens: 8192,
      capabilities: baseCaps,
      flags: baseFlags,
    },
    {
      id: 'brand-new-model',
      displayName: 'Brand New',
      family: 'Gemini',
      provider: 'gemini',
      purpose: 'chat',
      tier: 'unknown',
      pricing: null,
      contextWindow: 1000000,
      maxOutputTokens: 8192,
      capabilities: baseCaps,
      flags: baseFlags,
    },
  ];

  const plan = computeModelMergePlan(existingRows, incoming, now, 14);
  assert.equal(plan.summary.addedCount, 1);
  assert.equal(plan.summary.updatedCount, 2);
  assert.equal(plan.summary.removedCount, 1);

  assert.equal(plan.toInsert[0].modelId, 'brand-new-model');
  assert.equal(plan.toMarkRemoved[0].modelId, 'disappeared-model');
  assert.equal(plan.toMarkRemoved[0].preservedSelected, true);

  const freshUpdate = plan.toUpdate.find((u) => u.modelId === 'kept-selected-fresh');
  assert.equal(freshUpdate.resetVerification, false);
  assert.equal(freshUpdate.preservedSelected, true);
  assert.equal(freshUpdate.preservedPinned, true);

  const staleUpdate = plan.toUpdate.find((u) => u.modelId === 'kept-stale-verification');
  assert.equal(staleUpdate.resetVerification, true);
});

test('Phase 8: Probe Classifier & Batch Cap Policy', () => {
  assert.equal(classifyProbeResponse(200, '').status, 'working');

  const r429 = classifyProbeResponse(429, 'Too many requests');
  assert.equal(r429.status, 'rate_limited');
  assert.equal(r429.shouldPauseBatch, true);

  assert.equal(classifyProbeResponse(403, 'Permission denied').status, 'not_available');
  assert.equal(classifyProbeResponse(404, 'Model not found').status, 'not_available');
  assert.equal(classifyProbeResponse(429, 'Quota exceeded, limit: 0').status, 'not_available');

  const timeoutErr = new Error('The operation was aborted due to timeout');
  timeoutErr.name = 'TimeoutError';
  assert.equal(classifyProbeException(timeoutErr).status, 'error');

  assert.equal(STORAGE_LIMITS.MODEL_MANAGER.PROBE_BATCH_CAP, 10);
  assert.equal(STORAGE_LIMITS.MODEL_MANAGER.PROBE_CONSECUTIVE_429_PAUSE, 2);
});

test('Phase 8: ModelSwitcher Dropdown Shows Only Selected Models (and Pinned First)', () => {
  const connFetched = {
    id: 'conn-1',
    provider: 'openrouter',
    method: 'oauth_key',
    callMode: 'server',
    status: 'connected',
    accountLabel: 'OpenRouter Key',
    isDefault: true,
    autoFallback: false,
    createdAt: new Date().toISOString(),
  };
  const connUnfetched = {
    id: 'conn-2',
    provider: 'gemini',
    method: 'api_key',
    callMode: 'server',
    status: 'connected',
    accountLabel: 'Gemini Key',
    isDefault: false,
    autoFallback: false,
    createdAt: new Date().toISOString(),
  };

  const baseCaps = {
    text: true,
    vision: false,
    audio_input: false,
    audio_output: false,
    structured_output: true,
    tool_use: true,
    reasoning: false,
    streaming: true,
  };
  const baseFlags = { preview: false, experimental: false, deprecated: false, router: false };

  const fetchedModels = [
    {
      id: 'm1',
      connectionId: 'conn-1',
      modelId: 'unselected-model',
      displayName: 'Unselected Model',
      family: 'Meta',
      purpose: 'chat',
      tier: 'free',
      pricing: { inputPer1M: 0, outputPer1M: 0 },
      contextWindow: 32000,
      maxOutputTokens: 4096,
      capabilities: baseCaps,
      flags: baseFlags,
      availability: 'listed',
      verification: 'untested',
      verificationDetail: null,
      lastVerifiedAt: null,
      selected: false,
      pinned: false,
      sortOrder: 0,
      firstSeenAt: new Date().toISOString(),
      lastSeenAt: new Date().toISOString(),
    },
    {
      id: 'm2',
      connectionId: 'conn-1',
      modelId: 'selected-unpinned',
      displayName: 'Alpha Selected',
      family: 'Meta',
      purpose: 'chat',
      tier: 'free',
      pricing: { inputPer1M: 0, outputPer1M: 0 },
      contextWindow: 32000,
      maxOutputTokens: 4096,
      capabilities: baseCaps,
      flags: baseFlags,
      availability: 'listed',
      verification: 'working',
      verificationDetail: 'OK',
      lastVerifiedAt: new Date().toISOString(),
      selected: true,
      pinned: false,
      sortOrder: 1,
      firstSeenAt: new Date().toISOString(),
      lastSeenAt: new Date().toISOString(),
    },
    {
      id: 'm3',
      connectionId: 'conn-1',
      modelId: 'selected-pinned',
      displayName: 'Zeta Pinned',
      family: 'Meta',
      purpose: 'chat',
      tier: 'paid',
      pricing: { inputPer1M: 1, outputPer1M: 2 },
      contextWindow: 128000,
      maxOutputTokens: 4096,
      capabilities: baseCaps,
      flags: baseFlags,
      availability: 'listed',
      verification: 'working',
      verificationDetail: 'OK',
      lastVerifiedAt: new Date().toISOString(),
      selected: true,
      pinned: true,
      sortOrder: 2,
      firstSeenAt: new Date().toISOString(),
      lastSeenAt: new Date().toISOString(),
    },
  ];

  const groups = buildDropdownConnectionGroups([connFetched, connUnfetched], fetchedModels, '');
  assert.equal(groups[0].hasFetchedCatalog, true);
  assert.equal(groups[0].models.length, 2);
  // Pinned model comes first even though "Zeta" > "Alpha"
  assert.equal(groups[0].models[0].id, 'selected-pinned');
  assert.equal(groups[0].models[1].id, 'selected-unpinned');
  // Unfetched connection retains small default list so dropdown is never empty
  assert.equal(groups[1].hasFetchedCatalog, false);
  assert.ok(groups[1].models.length > 0);
});

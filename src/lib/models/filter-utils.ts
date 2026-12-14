import { ModelPurpose, ModelTier, ModelVerificationStatus } from '@/db/schema';
import { SafeConnectionModel } from './types';

export type ModelSortBy = 'name' | 'context' | 'price' | 'newest';
export type ModelTierFilter = 'all' | 'free' | 'paid';
export type ModelStatusFilter = 'all' | 'working' | 'untested' | 'not_available';
export type ModelPurposeTab = 'chat' | 'embedding' | 'speech_tts' | 'transcription' | 'other';
export type CapabilityFilterKey = 'vision' | 'audio' | 'structured_output' | 'reasoning';

export interface FilterModelsOptions {
  search: string;
  purposeTab: ModelPurposeTab;
  tierFilter: ModelTierFilter;
  statusFilter: ModelStatusFilter;
  capabilityFilters: CapabilityFilterKey[];
  connectionKeyTier: ModelTier;
  showPaidOnFreeKey: boolean;
  sortBy: ModelSortBy;
}

/**
 * Pure filter + sort function for connection models.
 * Enforces the Free-key rule: when `connectionKeyTier === 'free'` and `!showPaidOnFreeKey`,
 * paid models are hidden from the list.
 */
export function filterAndSortModels(
  models: SafeConnectionModel[],
  opts: FilterModelsOptions
): SafeConnectionModel[] {
  const q = opts.search.trim().toLowerCase();

  const filtered = models.filter((m) => {
    // 1. Purpose tab
    if (opts.purposeTab === 'other') {
      if (m.purpose === 'chat' || m.purpose === 'embedding' || m.purpose === 'speech_tts' || m.purpose === 'transcription') {
        return false;
      }
    } else if (m.purpose !== opts.purposeTab) {
      return false;
    }

    // 2. Free-key default view rule
    if (opts.connectionKeyTier === 'free' && !opts.showPaidOnFreeKey && m.tier === 'paid') {
      return false;
    }

    // 3. Tier filter
    if (opts.tierFilter === 'free' && m.tier !== 'free') return false;
    if (opts.tierFilter === 'paid' && m.tier !== 'paid') return false;

    // 4. Status filter
    if (opts.statusFilter === 'working' && m.verification !== 'working') return false;
    if (opts.statusFilter === 'untested' && m.verification !== 'untested') return false;
    if (opts.statusFilter === 'not_available' && m.verification !== 'not_available') return false;

    // 5. Capability chips
    for (const cap of opts.capabilityFilters) {
      if (cap === 'vision' && !m.capabilities.vision) return false;
      if (cap === 'audio' && !m.capabilities.audio_input && !m.capabilities.audio_output) return false;
      if (cap === 'structured_output' && !m.capabilities.structured_output) return false;
      if (cap === 'reasoning' && !m.capabilities.reasoning) return false;
    }

    // 6. Search (id or displayName)
    if (q) {
      const idMatch = m.modelId.toLowerCase().includes(q);
      const nameMatch = m.displayName.toLowerCase().includes(q);
      const famMatch = m.family.toLowerCase().includes(q);
      if (!idMatch && !nameMatch && !famMatch) return false;
    }

    return true;
  });

  return [...filtered].sort((a, b) => {
    if (opts.sortBy === 'context') {
      return (b.contextWindow ?? 0) - (a.contextWindow ?? 0);
    }
    if (opts.sortBy === 'price') {
      // Routers (pricing: null with flags.router) must NEVER sort as cheapest (0)
      const aPrice = a.flags.router
        ? Number.POSITIVE_INFINITY
        : a.tier === 'free'
        ? 0
        : a.pricing?.inputPer1M ?? Number.MAX_SAFE_INTEGER;
      const bPrice = b.flags.router
        ? Number.POSITIVE_INFINITY
        : b.tier === 'free'
        ? 0
        : b.pricing?.inputPer1M ?? Number.MAX_SAFE_INTEGER;
      if (aPrice !== bPrice) return aPrice - bPrice;
    }
    if (opts.sortBy === 'newest') {
      return new Date(b.firstSeenAt).getTime() - new Date(a.firstSeenAt).getTime();
    }
    return a.displayName.localeCompare(b.displayName);
  });
}

export function isModelDisabledForFreeKey(
  model: SafeConnectionModel,
  connectionKeyTier: ModelTier
): boolean {
  return connectionKeyTier === 'free' && model.tier === 'paid';
}

export function formatRelativeTime(isoDate: string | null | undefined): string {
  if (!isoDate) return 'Never fetched';
  const diffMs = Date.now() - new Date(isoDate).getTime();
  if (diffMs < 60_000) return 'Just now';
  const mins = Math.floor(diffMs / 60_000);
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export function isConnectionModelListStale(
  lastFetchedAt: string | null | undefined,
  staleDays: number = 7
): boolean {
  if (!lastFetchedAt) return false;
  const ageMs = Date.now() - new Date(lastFetchedAt).getTime();
  return ageMs > staleDays * 24 * 60 * 60 * 1000;
}

export function getPurposeLabel(purpose: ModelPurpose): string {
  switch (purpose) {
    case 'chat':
      return 'Chat';
    case 'embedding':
      return 'Embeddings';
    case 'speech_tts':
      return 'Voice (TTS)';
    case 'transcription':
      return 'Transcription';
    default:
      return 'Other';
  }
}

export function getVerificationBadgeLabel(v: ModelVerificationStatus): string {
  switch (v) {
    case 'working':
      return 'Working';
    case 'rate_limited':
      return 'Rate limited';
    case 'not_available':
      return 'Not available';
    case 'error':
      return 'Error';
    default:
      return 'Untested';
  }
}

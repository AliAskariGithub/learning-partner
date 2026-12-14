import {
  Connection,
  ModelAvailability,
  ModelCapabilitiesJson,
  ModelFlagsJson,
  ModelPricingJson,
  ModelPurpose,
  ModelTier,
  ModelVerificationStatus,
} from '@/db/schema';
import { ProviderId } from '@/lib/connections/types';

export interface NormalizedModel {
  id: string;
  displayName: string;
  family: string;
  provider: ProviderId;
  purpose: ModelPurpose;
  tier: ModelTier;
  pricing: ModelPricingJson | null;
  contextWindow: number | null;
  maxOutputTokens: number | null;
  capabilities: ModelCapabilitiesJson;
  flags: ModelFlagsJson;
  rawMetadata?: Record<string, unknown>; // Server-side only; never serialized to client
}

export interface KeyTierQuotaInfo {
  isFreeTier?: boolean;
  limit?: number | null;
  limitRemaining?: number | null;
  usage?: number | null;
  usageDaily?: number | null;
  freeModelDailyRemaining?: number | null;
  freeModelDailyLimit?: number | null;
}

export interface KeyTierInfo {
  tier: ModelTier;
  reason: string;
  quotaInfo?: KeyTierQuotaInfo;
}

export interface ListModelsResult {
  models: NormalizedModel[];
  keyTier?: KeyTierInfo;
  warnings?: string[];
  truncated?: boolean;
}

export type ProbeStatus = ModelVerificationStatus | 'skipped';

export interface ProbeResult {
  status: ProbeStatus;
  detail: string;
  httpStatus?: number;
  latencyMs?: number;
  shouldPauseBatch?: boolean;
}

export interface ModelCatalogAdapter {
  provider: ProviderId;
  supportsBulkProbe: boolean;
  listModels: (connection: Connection, plainToken: string) => Promise<ListModelsResult>;
  detectKeyTier: (connection: Connection, plainToken: string) => Promise<KeyTierInfo>;
  probeModel: (
    connection: Connection,
    plainToken: string,
    modelId: string,
    purpose?: ModelPurpose
  ) => Promise<ProbeResult>;
}

/**
 * Client-safe representation of a row in `connection_models` (never includes rawMetadata or credentials).
 */
export interface SafeConnectionModel {
  id: string;
  connectionId: string;
  modelId: string;
  displayName: string;
  family: string;
  purpose: ModelPurpose;
  tier: ModelTier;
  pricing: ModelPricingJson | null;
  contextWindow: number | null;
  maxOutputTokens: number | null;
  capabilities: ModelCapabilitiesJson;
  flags: ModelFlagsJson;
  availability: ModelAvailability;
  verification: ModelVerificationStatus;
  verificationDetail: string | null;
  lastVerifiedAt: string | null;
  selected: boolean;
  pinned: boolean;
  sortOrder: number;
  firstSeenAt: string;
  lastSeenAt: string;
  isNew?: boolean;
}

export interface FetchMergeSummary {
  totalListed: number;
  addedCount: number;
  updatedCount: number;
  removedCount: number;
  unchangedCount: number;
}

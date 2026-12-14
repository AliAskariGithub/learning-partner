import { MODEL_CATALOG, ModelDefinition, ProviderId } from '@/lib/ai/providers';
import { SafeConnection } from '@/lib/connections/types';
import { SafeConnectionModel } from './types';

export interface DropdownConnectionGroup {
  connection: SafeConnection;
  hasFetchedCatalog: boolean;
  models: Array<{
    id: string;
    displayName: string;
    provider: ProviderId;
    tier?: 'free' | 'paid' | 'unknown';
    pinned?: boolean;
    unavailable?: boolean;
    unavailableReason?: string | null;
    contextWindow: number;
    capabilities: {
      vision: boolean;
      audioInput: boolean;
      audioOutput: boolean;
      structuredOutput: boolean;
      reasoning: boolean;
    };
  }>;
}

function mapConnectionProviderToModelProvider(connProvider: string): ProviderId {
  if (connProvider === 'gemini') return 'google';
  if (connProvider === 'chatgpt') return 'openai';
  if (connProvider === 'omniroute') return 'custom';
  return connProvider as ProviderId;
}

/**
 * Builds the connection-grouped model list for the input-bar ModelSwitcher dropdown.
 * - If a connection has fetched models (`fetchedModels.length > 0`), ONLY models with `selected === true`
 *   (and `purpose === 'chat'`) are included, ordered with pinned models first.
 * - If a connection has 0 fetched models yet, falls back to the small default `MODEL_CATALOG` list
 *   so the dropdown is never empty before the user's first fetch.
 */
export function buildDropdownConnectionGroups(
  connections: SafeConnection[],
  fetchedModels: SafeConnectionModel[],
  searchQuery: string = ''
): DropdownConnectionGroup[] {
  const q = searchQuery.trim().toLowerCase();

  return connections.map((conn) => {
    const connFetched = fetchedModels.filter((m) => m.connectionId === conn.id);
    const hasFetchedCatalog = connFetched.length > 0;
    const mappedProvider = mapConnectionProviderToModelProvider(conn.provider);

    if (hasFetchedCatalog) {
      const selectedChat = connFetched
        .filter((m) => m.selected && m.purpose === 'chat')
        .filter((m) => {
          if (!q) return true;
          return (
            m.modelId.toLowerCase().includes(q) ||
            m.displayName.toLowerCase().includes(q)
          );
        })
        .sort((a, b) => {
          if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
          return a.displayName.localeCompare(b.displayName);
        });

      return {
        connection: conn,
        hasFetchedCatalog: true,
        models: selectedChat.map((m) => ({
          id: m.modelId,
          displayName: m.displayName,
          provider: mappedProvider,
          tier: m.tier,
          pinned: m.pinned,
          unavailable:
            m.availability === 'removed_by_provider' || m.verification === 'not_available',
          unavailableReason:
            m.availability === 'removed_by_provider'
              ? 'No longer listed by provider'
              : m.verification === 'not_available'
              ? m.verificationDetail || 'Not available on this key'
              : null,
          contextWindow: m.contextWindow ?? 128000,
          capabilities: {
            vision: Boolean(m.capabilities?.vision),
            audioInput: Boolean(m.capabilities?.audio_input),
            audioOutput: Boolean(m.capabilities?.audio_output),
            structuredOutput: Boolean(m.capabilities?.structured_output),
            reasoning: Boolean(m.capabilities?.reasoning),
          },
        })),
      };
    }

    // Fallback to existing small default list until the user fetches & confirms a selection
    const fallbackDefs: ModelDefinition[] = MODEL_CATALOG.filter(
      (m) => m.provider === mappedProvider
    );

    const filteredFallback = fallbackDefs.filter((m) => {
      if (!q) return true;
      return m.id.toLowerCase().includes(q) || m.name.toLowerCase().includes(q);
    });

    return {
      connection: conn,
      hasFetchedCatalog: false,
      models: filteredFallback.map((m) => ({
        id: m.id,
        displayName: m.name,
        provider: m.provider,
        pinned: false,
        unavailable: false,
        contextWindow: m.capabilities.contextWindow,
        capabilities: {
          vision: m.capabilities.vision,
          audioInput: m.capabilities.audioInput,
          audioOutput: m.capabilities.audioOutput,
          structuredOutput: m.capabilities.structuredOutput,
          reasoning: false,
        },
      })),
    };
  });
}

'use client';

import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import {
  ChevronDown,
  Sparkles,
  Check,
  Eye,
  Mic,
  Headphones,
  Activity,
  ExternalLink,
  Bot,
  Zap,
  Sliders,
  Search,
  Pin,
  Brain,
  AlertTriangle,
} from 'lucide-react';
import {
  PROVIDER_REGISTRY,
  getModelDefinition,
  registerDynamicModelCapabilities,
} from '@/lib/ai/providers';
import { SafeApiKey } from '@/app/app/api-key-actions';
import { SafeConnection } from '@/lib/connections/types';
import { getUserConnections } from '@/app/app/connection-actions';
import { SafeConnectionModel } from '@/lib/models/types';
import { buildDropdownConnectionGroups } from '@/lib/models/dropdown-utils';
import { ConfigureModelsDialog } from '@/components/ai/ConfigureModelsDialog';
import { Tooltip } from '@/components/ui/tooltip';
import { useToast } from '@/components/ui/toast';
import { GlidingHighlight } from '@/components/ui/DirectionalHover';

interface ModelSwitcherProps {
  selectedModelId: string;
  onSelectModel: (modelId: string) => void;
  userKeys?: SafeApiKey[];
  connections?: SafeConnection[];
  onOpenManageKeys: () => void;
  disabled?: boolean;
  notebookId?: string;
}

export function ModelSwitcher({
  selectedModelId,
  onSelectModel,
  userKeys = [],
  connections: propConnections,
  onOpenManageKeys,
  disabled = false,
  notebookId,
}: ModelSwitcherProps) {
  const { toast } = useToast();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [configureOpen, setConfigureOpen] = useState(false);
  const [configureConnId, setConfigureConnId] = useState<string | null>(null);
  const [hoveredModelId, setHoveredModelId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [loadedConnections, setLoadedConnections] = useState<SafeConnection[]>([]);
  const [fetchedModels, setFetchedModels] = useState<SafeConnectionModel[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const loadModelsFromServer = useCallback(async () => {
    try {
      const res = await fetch('/api/models');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.connections)) setLoadedConnections(data.connections);
        if (Array.isArray(data.models)) {
          registerDynamicModelCapabilities(data.models);
          setFetchedModels(data.models);
        }
      }
    } catch {
      // ignore background fetch errors
    }
  }, []);

  // Fetch connections & user's connection_models
  useEffect(() => {
    if (propConnections && propConnections.length > 0) {
      setLoadedConnections(propConnections);
    } else {
      getUserConnections()
        .then((conns) => {
          if (conns && conns.length > 0) setLoadedConnections(conns);
        })
        .catch(() => {});
    }
    loadModelsFromServer();
  }, [propConnections, loadModelsFromServer]);

  // Remember and restore last used model per notebook
  useEffect(() => {
    if (!notebookId) return;
    try {
      const saved = localStorage.getItem(`lp_model_${notebookId}`);
      if (saved && saved !== selectedModelId) {
        onSelectModel(saved);
      }
    } catch {
      // Ignore localStorage errors
    }
  }, [notebookId]);

  const activeConnections =
    propConnections && propConnections.length > 0 ? propConnections : loadedConnections;

  const hasAnyConnection =
    activeConnections.some((c) => c.status === 'connected') || userKeys.length > 0;

  const connectionGroups = useMemo(
    () => buildDropdownConnectionGroups(activeConnections, fetchedModels, searchQuery),
    [activeConnections, fetchedModels, searchQuery]
  );

  const activeModel = getModelDefinition(selectedModelId);

  const displayName = useMemo(() => {
    const matched = fetchedModels.find((m) => m.modelId === selectedModelId);
    if (matched) return matched.displayName;
    return activeModel.name;
  }, [fetchedModels, selectedModelId, activeModel.name]);

  const formatContextSize = (tokens: number) => {
    if (tokens >= 1000000) return `${Math.round(tokens / 1000000)}M`;
    return `${Math.round(tokens / 1000)}k`;
  };

  const handleSelect = (modelId: string, unavailable?: boolean, unavailableReason?: string | null, connId?: string) => {
    if (unavailable) {
      toast({
        title: 'Model unavailable',
        description: `${unavailableReason || 'This model is not available on your key.'} Refetch models to update your list.`,
        variant: 'error',
      });
      setConfigureConnId(connId || null);
      setDropdownOpen(false);
      setConfigureOpen(true);
      return;
    }

    if (notebookId) {
      try {
        localStorage.setItem(`lp_model_${notebookId}`, modelId);
      } catch {}
    }
    onSelectModel(modelId);
    setDropdownOpen(false);
  };

  const handleTogglePin = async (
    e: React.MouseEvent,
    connectionId: string,
    modelId: string
  ) => {
    e.stopPropagation();
    setFetchedModels((prev) =>
      prev.map((m) =>
        m.connectionId === connectionId && m.modelId === modelId
          ? { ...m, pinned: !m.pinned }
          : m
      )
    );
    await fetch('/api/models/selection', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ connectionId, togglePinModelId: modelId }),
    }).catch(() => {});
  };

  return (
    <div className="relative inline-block" ref={containerRef}>
      {/* Trigger Button */}
      <Tooltip
        content={
          hasAnyConnection
            ? `Active Model: ${displayName} · Click to switch`
            : 'Configure your AI connection (Gemini Key or ChatGPT)'
        }
      >
        <button
          type="button"
          disabled={disabled}
          onClick={() => setDropdownOpen(!dropdownOpen)}
          suppressHydrationWarning
          className={`h-8 flex items-center gap-1.5 px-2.5 rounded-xl text-xs font-display font-medium transition-colors cursor-pointer shadow-sm shrink-0 disabled:opacity-50 ${
            !hasAnyConnection
              ? 'text-purple-600 bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/30 dark:text-purple-300'
              : 'text-zinc-800 bg-zinc-100 hover:bg-zinc-200 border border-zinc-200 dark:text-[#f4f4f2] dark:bg-[#222222] dark:hover:bg-[#2a2a2a] dark:border-[#333333]'
          }`}
          aria-haspopup="listbox"
          aria-expanded={dropdownOpen}
        >
          {!hasAnyConnection && <Zap className="w-3.5 h-3.5 text-purple-500 shrink-0" />}
          <span
            className="truncate max-w-[95px] xs:max-w-[130px] sm:max-w-[160px]"
            suppressHydrationWarning
          >
            {hasAnyConnection ? displayName : 'Configure Model'}
          </span>
          <ChevronDown
            className={`w-3.5 h-3.5 text-zinc-400 dark:text-[#9a9a94] transition-transform duration-200 ${
              dropdownOpen ? 'rotate-180 text-purple-500 dark:text-purple-400' : ''
            }`}
          />
        </button>
      </Tooltip>

      {/* Dropdown Menu */}
      {dropdownOpen && (
        <div
          className="absolute right-0 max-sm:fixed max-sm:bottom-20 max-sm:inset-x-4 max-sm:w-auto bottom-full mb-2 sm:w-84 sm:max-w-[360px] rounded-2xl bg-white border border-zinc-200 shadow-2xl p-2.5 z-50 text-xs text-zinc-900 dark:bg-[#1f1f1f] dark:border-[#303030] dark:text-[#f4f4f2] backdrop-blur-xl animate-in fade-in zoom-in-95 duration-100 max-h-[60vh] sm:max-h-[440px] flex flex-col"
          onMouseLeave={() => setHoveredModelId(null)}
        >
          {!hasAnyConnection ? (
            <div className="p-4 text-center space-y-3">
              <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-600 dark:text-purple-400 mx-auto">
                <Bot className="w-5 h-5" />
              </div>
              <div>
                <p className="font-display font-bold text-xs text-zinc-900 dark:text-[#f4f4f2]">
                  Configure Model
                </p>
                <p className="text-[11px] text-zinc-500 dark:text-[#9a9a94] font-serif mt-1 leading-snug">
                  Add your Gemini Key (Recommended) or connect with ChatGPT to power your study assistant.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setDropdownOpen(false);
                  onOpenManageKeys();
                }}
                className="w-full py-2 px-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-display font-semibold text-xs transition cursor-pointer shadow-md flex items-center justify-center gap-1.5"
              >
                <Zap className="w-3.5 h-3.5" />
                Connect AI
              </button>
            </div>
          ) : (
            <>
              {/* Search Box Inside Dropdown */}
              <div className="relative mb-2 shrink-0">
                <Search className="w-3.5 h-3.5 text-zinc-400 dark:text-[#9a9a94] absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search selected models..."
                  aria-label="Search models"
                  className="w-full h-8 pl-8 pr-2.5 rounded-xl border border-zinc-200 dark:border-[#303030] bg-zinc-50 dark:bg-[#191919] text-xs text-zinc-900 dark:text-[#f4f4f2] focus:outline-none focus:ring-1 focus:ring-brand-500"
                />
              </div>

              {/* Scrollable Connection Groups */}
              <div className="flex-1 min-h-0 overflow-y-auto space-y-3 pr-0.5 scrollbar-thin scrollbar-thumb-zinc-300 dark:scrollbar-thumb-[#303030]">
                {connectionGroups.map(({ connection: conn, hasFetchedCatalog, models }) => {
                  const providerKey =
                    conn.provider === 'gemini'
                      ? 'google'
                      : conn.provider === 'chatgpt'
                      ? 'openai'
                      : conn.provider === 'omniroute'
                      ? 'custom'
                      : conn.provider;
                  const providerMeta = (PROVIDER_REGISTRY as any)[providerKey];

                  const isCapped = conn.status === 'capped_or_exhausted';
                  const isNotEligible = conn.status === 'not_eligible';
                  const isRevoked = conn.status === 'revoked' || conn.status === 'expired';
                  const connDisabled = isCapped || isNotEligible || isRevoked;

                  return (
                    <div key={conn.id} className="space-y-1">
                      {/* Connection Group Header */}
                      <div className="flex items-center justify-between px-2 pt-1 text-[11px] font-display font-bold text-zinc-500 dark:text-[#9a9a94]">
                        <span className="truncate flex items-center gap-1.5">
                          <span>{conn.accountLabel}</span>
                          {!hasFetchedCatalog && (
                            <span className="text-[9px] font-mono font-normal opacity-70">
                              (default)
                            </span>
                          )}
                        </span>
                        {providerMeta?.usageUrl && (
                          <a
                            href={providerMeta.usageUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="text-[9px] text-amber-400 hover:text-amber-300 flex items-center gap-1 hover:underline font-mono shrink-0"
                          >
                            <Activity className="w-2.5 h-2.5" />
                            Usage
                            <ExternalLink className="w-2 h-2 text-amber-400/70" />
                          </a>
                        )}
                      </div>

                      {/* Empty State when fetched catalog has 0 selected */}
                      {hasFetchedCatalog && models.length === 0 && !searchQuery ? (
                        <div className="mx-1 p-2.5 rounded-xl border border-dashed border-zinc-200 dark:border-[#303030] text-center space-y-1.5">
                          <p className="text-[11px] text-zinc-500 dark:text-[#9a9a94]">
                            No models selected for this connection. Fetch and choose models.
                          </p>
                          <button
                            type="button"
                            onClick={() => {
                              setConfigureConnId(conn.id);
                              setDropdownOpen(false);
                              setConfigureOpen(true);
                            }}
                            className="text-[11px] font-display font-semibold text-brand-400 hover:underline cursor-pointer"
                          >
                            Choose models →
                          </button>
                        </div>
                      ) : (
                        <div className="space-y-0.5 relative">
                          {models.map((m) => {
                            const isSelected = selectedModelId === m.id;
                            const itemKey = `${conn.id}:${m.id}`;

                            return (
                              <div
                                key={itemKey}
                                className="relative group"
                                onMouseEnter={() => setHoveredModelId(itemKey)}
                              >
                                <GlidingHighlight
                                  activeId={isSelected ? itemKey : null}
                                  hoverId={hoveredModelId}
                                  itemId={itemKey}
                                  layoutId="model-list-glide"
                                  className={
                                    isSelected
                                      ? 'bg-purple-500/15 border border-purple-500/30 dark:bg-purple-500/20 dark:border-purple-500/40'
                                      : 'bg-zinc-100 border border-zinc-200 dark:bg-[#262626] dark:border-[#383838]'
                                  }
                                />
                                <div
                                  role="option"
                                  aria-selected={isSelected}
                                  onClick={() => {
                                    if (!connDisabled) {
                                      handleSelect(m.id, m.unavailable, m.unavailableReason, conn.id);
                                    }
                                  }}
                                  className={`relative z-10 w-full flex items-center justify-between p-2 rounded-xl text-left transition-colors cursor-pointer ${
                                    connDisabled || m.unavailable
                                      ? 'opacity-60 text-zinc-400 dark:text-[#9a9a94]'
                                      : isSelected
                                      ? 'text-purple-600 dark:text-purple-300 font-semibold'
                                      : 'text-zinc-900 dark:text-[#f4f4f2]'
                                  }`}
                                >
                                  <div className="min-w-0 pr-2 flex-1">
                                    <div className="flex items-center gap-1.5">
                                      <span className="truncate">{m.displayName}</span>
                                      {isSelected && (
                                        <Check className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400 shrink-0" />
                                      )}
                                      {m.tier === 'free' && (
                                        <span className="text-[9px] px-1.5 py-0.2 rounded font-mono bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                                          Free
                                        </span>
                                      )}
                                      {m.tier === 'paid' && (
                                        <span className="text-[9px] px-1.5 py-0.2 rounded font-mono bg-amber-500/15 text-amber-400 border border-amber-500/30">
                                          Paid
                                        </span>
                                      )}
                                      {m.unavailable && (
                                        <span className="text-[9px] px-1.5 py-0.2 rounded font-mono bg-rose-500/15 text-rose-400 border border-rose-500/30 inline-flex items-center gap-0.5">
                                          <AlertTriangle className="w-2.5 h-2.5" />
                                          Unavailable
                                        </span>
                                      )}
                                    </div>

                                    <div className="flex items-center gap-1.5 mt-0.5 text-[10px] text-zinc-500 dark:text-[#9a9a94]">
                                      <span className="font-mono bg-zinc-100 text-zinc-600 border border-zinc-200 px-1.5 py-0.2 rounded dark:bg-[#191919] dark:text-[#9a9a94] dark:border-[#303030]">
                                        {formatContextSize(m.contextWindow)}
                                      </span>
                                      {m.capabilities.vision && <Eye className="w-3 h-3 text-cyan-400" />}
                                      {m.capabilities.audioInput && <Mic className="w-3 h-3 text-amber-400" />}
                                      {m.capabilities.audioOutput && <Headphones className="w-3 h-3 text-purple-400" />}
                                      {m.capabilities.structuredOutput && <Sparkles className="w-3 h-3 text-emerald-400" />}
                                      {m.capabilities.reasoning && <Brain className="w-3 h-3 text-brand-400" />}
                                    </div>
                                  </div>

                                  {hasFetchedCatalog && (
                                    <button
                                      type="button"
                                      onClick={(e) => handleTogglePin(e, conn.id, m.id)}
                                      title={m.pinned ? 'Unpin model' : 'Pin model to top'}
                                      aria-label={m.pinned ? `Unpin ${m.displayName}` : `Pin ${m.displayName}`}
                                      className={`p-1 rounded-lg transition cursor-pointer shrink-0 ${
                                        m.pinned
                                          ? 'text-brand-400 opacity-100'
                                          : 'text-muted-foreground opacity-0 group-hover:opacity-100 hover:text-foreground'
                                      }`}
                                    >
                                      <Pin className="w-3 h-3" />
                                    </button>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Bottom Actions */}
              <div className="pt-2 border-t border-zinc-200 dark:border-[#303030] mt-2 space-y-1 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setConfigureConnId(activeConnections[0]?.id || null);
                    setDropdownOpen(false);
                    setConfigureOpen(true);
                  }}
                  className="w-full flex items-center justify-between p-2 rounded-xl text-xs font-display font-semibold text-brand-500 hover:bg-zinc-100 dark:text-brand-400 dark:hover:bg-[#262626] transition cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <Sliders className="w-3.5 h-3.5" />
                    <span>Configure models</span>
                  </span>
                  <ChevronDown className="w-3 h-3 -rotate-90" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setDropdownOpen(false);
                    onOpenManageKeys();
                  }}
                  className="w-full flex items-center justify-between p-2 rounded-xl text-xs font-display font-medium text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100 dark:text-[#9a9a94] dark:hover:text-[#f4f4f2] dark:hover:bg-[#262626] transition cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <Bot className="w-3.5 h-3.5" />
                    <span>Connect AI &amp; Connections...</span>
                  </span>
                  <ChevronDown className="w-3 h-3 -rotate-90" />
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {/* Configure Models Dialog */}
      <ConfigureModelsDialog
        open={configureOpen}
        onOpenChange={setConfigureOpen}
        connections={activeConnections}
        initialConnectionId={configureConnId}
        onOpenConnectionSettings={onOpenManageKeys}
        onModelsConfirmed={loadModelsFromServer}
      />
    </div>
  );
}

'use client';

import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';
import { Dialog } from '@/components/ui/dialog';
import { Button, Input } from '@/components/ui';
import { useToast } from '@/components/ui/toast';
import { SafeConnection } from '@/lib/connections/types';
import { FetchMergeSummary, SafeConnectionModel } from '@/lib/models/types';
import {
  CapabilityFilterKey,
  filterAndSortModels,
  formatRelativeTime,
  getVerificationBadgeLabel,
  isConnectionModelListStale,
  isModelDisabledForFreeKey,
  ModelPurposeTab,
  ModelSortBy,
  ModelStatusFilter,
  ModelTierFilter,
} from '@/lib/models/filter-utils';
import { STORAGE_LIMITS } from '@/config/limits';
import { getBrowserKey } from '@/lib/connections/browser-store';
import {
  AlertCircle,
  AlertTriangle,
  Bot,
  Brain,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Eye,
  HelpCircle,
  Loader2,
  Mic,
  Play,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
  Volume2,
  Wrench,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface ConfigureModelsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  connections: SafeConnection[];
  initialConnectionId?: string | null;
  autoFetchOnOpen?: boolean;
  onOpenConnectionSettings?: () => void;
  onModelsConfirmed?: () => void;
}

type VirtualRow =
  | { type: 'group'; family: string; count: number; selectedInGroup: number }
  | { type: 'model'; model: SafeConnectionModel };

const PROVIDER_LABELS: Record<string, string> = {
  gemini: 'Google Gemini',
  chatgpt: 'ChatGPT Plan',
  anthropic: 'Anthropic Claude',
  openai: 'OpenAI',
  openrouter: 'OpenRouter',
  groq: 'Groq',
  omniroute: 'OmniRoute',
  custom: 'Custom Endpoint',
};

export function ConfigureModelsDialog({
  open,
  onOpenChange,
  connections: initialConnections,
  initialConnectionId,
  autoFetchOnOpen = false,
  onOpenConnectionSettings,
  onModelsConfirmed,
}: ConfigureModelsDialogProps) {
  const { toast } = useToast();

  const [connections, setConnections] = useState<SafeConnection[]>(initialConnections);
  const [modelsByConn, setModelsByConn] = useState<Record<string, SafeConnectionModel[]>>({});
  const [activeConnId, setActiveConnId] = useState<string | null>(initialConnectionId || null);
  const [loadingInitial, setLoadingInitial] = useState(false);

  // Draft selection state (Set of selected modelIds for active connection)
  const [draftSelectedIds, setDraftSelectedIds] = useState<Set<string>>(new Set());
  const [savedSelectedIds, setSavedSelectedIds] = useState<Set<string>>(new Set());
  const [confirmUnsavedOpen, setConfirmUnsavedOpen] = useState(false);

  // Fetch & Progress state
  const [fetchingConnId, setFetchingConnId] = useState<string | null>(null);
  const [fetchProgressText, setFetchProgressText] = useState<string>('');
  const [fetchError, setFetchError] = useState<{
    message: string;
    category: string;
  } | null>(null);
  const [fetchSummary, setFetchSummary] = useState<FetchMergeSummary | null>(null);

  // Sequential "Fetch all connections" state
  const [fetchingAll, setFetchingAll] = useState(false);
  const [fetchAllStatuses, setFetchAllStatuses] = useState<
    Record<string, 'pending' | 'fetching' | 'done' | 'error'>
  >({});

  // Key tier popover
  const [tierPopoverOpen, setTierPopoverOpen] = useState(false);

  // Search, Filters, Sorting
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [purposeTab, setPurposeTab] = useState<ModelPurposeTab>('chat');
  const [tierFilter, setTierFilter] = useState<ModelTierFilter>('all');
  const [statusFilter, setStatusFilter] = useState<ModelStatusFilter>('all');
  const [capabilityFilters, setCapabilityFilters] = useState<CapabilityFilterKey[]>([]);
  const [sortBy, setSortBy] = useState<ModelSortBy>('name');
  const [showPaidOnFreeKey, setShowPaidOnFreeKey] = useState(false);
  const [collapsedFamilies, setCollapsedFamilies] = useState<Set<string>>(new Set());

  // Probing state
  const [probingIds, setProbingIds] = useState<Set<string>>(new Set());
  const [batchProbeConfirmOpen, setBatchProbeConfirmOpen] = useState(false);
  const [batchProbing, setBatchProbing] = useState(false);

  // Saving state
  const [savingSelection, setSavingSelection] = useState(false);

  // Shift-click & keyboard focus tracking
  const lastClickedModelIdRef = useRef<string | null>(null);
  const [focusedIndex, setFocusedIndex] = useState<number>(-1);
  const scrollParentRef = useRef<HTMLDivElement>(null);

  // Debounce search input
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(searchInput), 180);
    return () => clearTimeout(t);
  }, [searchInput]);

  // Load models & fresh connection metadata when dialog opens
  const loadAll = useCallback(async () => {
    setLoadingInitial(true);
    try {
      const res = await fetch('/api/models');
      if (res.ok) {
        const data = await res.json();
        const conns: SafeConnection[] = data.connections || [];
        const allModels: SafeConnectionModel[] = data.models || [];
        setConnections(conns);

        const grouped: Record<string, SafeConnectionModel[]> = {};
        for (const c of conns) grouped[c.id] = [];
        for (const m of allModels) {
          if (!grouped[m.connectionId]) grouped[m.connectionId] = [];
          grouped[m.connectionId].push(m);
        }
        setModelsByConn(grouped);

        const targetId =
          (initialConnectionId && conns.some((c) => c.id === initialConnectionId) && initialConnectionId) ||
          (activeConnId && conns.some((c) => c.id === activeConnId) && activeConnId) ||
          conns[0]?.id ||
          null;
        setActiveConnId(targetId);
      }
    } catch {
      toast({ title: 'Failed to load models', variant: 'error' });
    } finally {
      setLoadingInitial(false);
    }
  }, [initialConnectionId, activeConnId, toast]);

  useEffect(() => {
    if (open) {
      setFetchError(null);
      setFetchSummary(null);
      setConfirmUnsavedOpen(false);
      loadAll();
    }
  }, [open]);

  // Sync draft selection when active connection or its models change
  useEffect(() => {
    if (!activeConnId) return;
    const list = modelsByConn[activeConnId] || [];
    const selected = new Set(list.filter((m) => m.selected).map((m) => m.modelId));
    setDraftSelectedIds(new Set(selected));
    setSavedSelectedIds(new Set(selected));
    setFetchError(null);
    setFetchSummary(null);
    setTierPopoverOpen(false);
    setShowPaidOnFreeKey(false);
  }, [activeConnId, modelsByConn]);

  const activeConnection = useMemo(
    () => connections.find((c) => c.id === activeConnId) || null,
    [connections, activeConnId]
  );

  const activeModels = useMemo(
    () => (activeConnId ? modelsByConn[activeConnId] || [] : []),
    [activeConnId, modelsByConn]
  );

  const isDirty = useMemo(() => {
    if (draftSelectedIds.size !== savedSelectedIds.size) return true;
    for (const id of draftSelectedIds) {
      if (!savedSelectedIds.has(id)) return true;
    }
    return false;
  }, [draftSelectedIds, savedSelectedIds]);

  const connectionKeyTier = activeConnection?.keyTier || 'unknown';

  const filteredModels = useMemo(
    () =>
      filterAndSortModels(activeModels, {
        search: debouncedSearch,
        purposeTab,
        tierFilter,
        statusFilter,
        capabilityFilters,
        connectionKeyTier,
        showPaidOnFreeKey,
        sortBy,
      }),
    [
      activeModels,
      debouncedSearch,
      purposeTab,
      tierFilter,
      statusFilter,
      capabilityFilters,
      connectionKeyTier,
      showPaidOnFreeKey,
      sortBy,
    ]
  );

  const hiddenPaidCount = useMemo(() => {
    if (connectionKeyTier !== 'free' || showPaidOnFreeKey) return 0;
    return activeModels.filter((m) => m.tier === 'paid').length;
  }, [activeModels, connectionKeyTier, showPaidOnFreeKey]);

  // Group filtered models by family into flat virtualizer rows
  const virtualRows = useMemo<VirtualRow[]>(() => {
    const groups = new Map<string, SafeConnectionModel[]>();
    for (const m of filteredModels) {
      const fam = m.family || 'Other';
      if (!groups.has(fam)) groups.set(fam, []);
      groups.get(fam)!.push(m);
    }
    const rows: VirtualRow[] = [];
    for (const [family, items] of groups.entries()) {
      const selectedInGroup = items.filter((i) => draftSelectedIds.has(i.modelId)).length;
      rows.push({ type: 'group', family, count: items.length, selectedInGroup });
      if (!collapsedFamilies.has(family)) {
        for (const item of items) {
          rows.push({ type: 'model', model: item });
        }
      }
    }
    return rows;
  }, [filteredModels, collapsedFamilies, draftSelectedIds]);

  const rowVirtualizer = useVirtualizer({
    count: virtualRows.length,
    getScrollElement: () => scrollParentRef.current,
    estimateSize: (index) => (virtualRows[index]?.type === 'group' ? 42 : 76),
    overscan: 10,
  });

  // Fetch models for a single connection
  const handleFetchConnection = useCallback(
    async (conn: SafeConnection, forceRefresh = true) => {
      setFetchingConnId(conn.id);
      setFetchError(null);
      setFetchSummary(null);
      setFetchProgressText(`Fetching models from ${PROVIDER_LABELS[conn.provider] || conn.provider}…`);

      try {
        let browserRawModels: any[] | undefined;

        // Browser-mode endpoints fetch /models directly from user's browser
        if (conn.callMode === 'browser') {
          const base = (conn.baseUrl || 'http://localhost:11434/v1').replace(/\/+$/, '');
          const browserKey = await getBrowserKey(conn.id).catch(() => null);
          const directRes = await fetch(`${base}/models`, {
            headers: browserKey ? { Authorization: `Bearer ${browserKey}` } : {},
          });
          if (!directRes.ok) {
            throw new Error(`Browser endpoint returned HTTP ${directRes.status}`);
          }
          const directJson = await directRes.json();
          browserRawModels = Array.isArray(directJson?.data) ? directJson.data : [];
        }

        const res = await fetch('/api/models/fetch', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            connectionId: conn.id,
            forceRefresh,
            browserRawModels,
          }),
        });

        const data = await res.json();
        if (!res.ok) {
          setFetchError({
            message: data.error || 'Failed to fetch models.',
            category: data.category || 'network',
          });
          return false;
        }

        const fetchedModels: SafeConnectionModel[] = data.models || [];
        setFetchProgressText(`Fetching… ${fetchedModels.length} models found`);

        setModelsByConn((prev) => ({ ...prev, [conn.id]: fetchedModels }));
        setConnections((prev) =>
          prev.map((c) =>
            c.id === conn.id
              ? {
                  ...c,
                  keyTier: data.keyTier?.tier || c.keyTier,
                  keyTierReason: data.keyTier?.reason || c.keyTierReason,
                  lastFetchedAt: new Date().toISOString(),
                  lastFetchError: null,
                }
              : c
          )
        );
        if (data.summary) {
          setFetchSummary(data.summary);
        }
        return true;
      } catch (err) {
        setFetchError({
          message: err instanceof Error ? err.message : 'Network error while fetching models.',
          category: 'network',
        });
        return false;
      } finally {
        setFetchingConnId(null);
      }
    },
    []
  );

  // Auto-fetch on open if requested (e.g., right after saving a new connection)
  useEffect(() => {
    if (open && autoFetchOnOpen && activeConnection && activeModels.length === 0 && !fetchingConnId) {
      handleFetchConnection(activeConnection, true);
    }
  }, [open, autoFetchOnOpen, activeConnection?.id]);

  // Sequential "Fetch all connections"
  const handleFetchAllConnections = async () => {
    if (connections.length === 0 || fetchingAll) return;
    setFetchingAll(true);
    const initial: Record<string, 'pending' | 'fetching' | 'done' | 'error'> = {};
    for (const c of connections) initial[c.id] = 'pending';
    setFetchAllStatuses(initial);

    for (const c of connections) {
      setFetchAllStatuses((prev) => ({ ...prev, [c.id]: 'fetching' }));
      const ok = await handleFetchConnection(c, true);
      setFetchAllStatuses((prev) => ({ ...prev, [c.id]: ok ? 'done' : 'error' }));
    }
    setFetchingAll(false);
    toast({ title: 'Finished fetching all connections', variant: 'success' });
  };

  // Toggle selection with Shift-click range support
  const toggleModelSelection = (model: SafeConnectionModel, shiftKey = false) => {
    if (isModelDisabledForFreeKey(model, connectionKeyTier)) return;

    setDraftSelectedIds((prev) => {
      const next = new Set(prev);
      const visibleIds = filteredModels
        .filter((m) => !isModelDisabledForFreeKey(m, connectionKeyTier))
        .map((m) => m.modelId);

      if (shiftKey && lastClickedModelIdRef.current) {
        const startIdx = visibleIds.indexOf(lastClickedModelIdRef.current);
        const endIdx = visibleIds.indexOf(model.modelId);
        if (startIdx !== -1 && endIdx !== -1) {
          const [lo, hi] = startIdx < endIdx ? [startIdx, endIdx] : [endIdx, startIdx];
          const targetState = !prev.has(model.modelId);
          for (let i = lo; i <= hi; i++) {
            if (targetState) next.add(visibleIds[i]);
            else next.delete(visibleIds[i]);
          }
          return next;
        }
      }

      if (next.has(model.modelId)) next.delete(model.modelId);
      else next.add(model.modelId);
      lastClickedModelIdRef.current = model.modelId;
      return next;
    });
  };

  // Bulk selection helpers
  const selectWhere = (predicate: (m: SafeConnectionModel) => boolean) => {
    setDraftSelectedIds((prev) => {
      const next = new Set(prev);
      for (const m of filteredModels) {
        if (!isModelDisabledForFreeKey(m, connectionKeyTier) && predicate(m)) {
          next.add(m.modelId);
        }
      }
      return next;
    });
  };

  const handleConfirm = async () => {
    if (!activeConnId) return;
    setSavingSelection(true);
    try {
      const res = await fetch('/api/models/selection', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          connectionId: activeConnId,
          selectedModelIds: Array.from(draftSelectedIds),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ title: 'Could not save selection', description: data.error, variant: 'error' });
        return;
      }

      if (data.softCapExceeded) {
        toast({
          title: 'Selection capped',
          description: `Saved the first ${STORAGE_LIMITS.MODEL_MANAGER.SOFT_CAP_SELECTED_PER_CONNECTION} models (per-connection soft limit).`,
          variant: 'info',
        });
      } else {
        toast({
          title: 'Models updated',
          description: `${draftSelectedIds.size} model${draftSelectedIds.size === 1 ? '' : 's'} enabled in your dropdown.`,
          variant: 'success',
        });
      }

      setModelsByConn((prev) => ({
        ...prev,
        [activeConnId]: (prev[activeConnId] || []).map((m) => ({
          ...m,
          selected: draftSelectedIds.has(m.modelId),
        })),
      }));
      setSavedSelectedIds(new Set(draftSelectedIds));
      onModelsConfirmed?.();
      onOpenChange(false);
    } finally {
      setSavingSelection(false);
    }
  };

  // Probe single model
  const handleProbeSingle = async (modelId: string) => {
    if (!activeConnId) return;
    setProbingIds((prev) => new Set(prev).add(modelId));
    try {
      const res = await fetch('/api/models/probe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ connectionId: activeConnId, modelIds: [modelId] }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ title: 'Probe failed', description: data.error, variant: 'error' });
        return;
      }
      const probeRes = data.results?.[modelId];
      if (probeRes) {
        setModelsByConn((prev) => ({
          ...prev,
          [activeConnId]: (prev[activeConnId] || []).map((m) =>
            m.modelId === modelId
              ? {
                  ...m,
                  verification: probeRes.status === 'skipped' ? m.verification : probeRes.status,
                  verificationDetail: probeRes.detail,
                  lastVerifiedAt: new Date().toISOString(),
                }
              : m
          ),
        }));
      }
    } finally {
      setProbingIds((prev) => {
        const next = new Set(prev);
        next.delete(modelId);
        return next;
      });
    }
  };

  // Batch probe selected (max 10, never OpenRouter or ChatGPT)
  const batchEligibleIds = useMemo(
    () =>
      Array.from(draftSelectedIds).slice(0, STORAGE_LIMITS.MODEL_MANAGER.PROBE_BATCH_CAP),
    [draftSelectedIds]
  );

  const supportsBulkProbe =
    activeConnection &&
    activeConnection.provider !== 'openrouter' &&
    activeConnection.provider !== 'chatgpt';

  const handleBatchProbe = async () => {
    if (!activeConnId || batchEligibleIds.length === 0) return;
    setBatchProbeConfirmOpen(false);
    setBatchProbing(true);
    try {
      const res = await fetch('/api/models/probe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          connectionId: activeConnId,
          modelIds: batchEligibleIds,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ title: 'Batch test failed', description: data.error, variant: 'error' });
        return;
      }
      const results = data.results || {};
      setModelsByConn((prev) => ({
        ...prev,
        [activeConnId]: (prev[activeConnId] || []).map((m) => {
          const r = results[m.modelId];
          if (!r || r.status === 'skipped') return m;
          return {
            ...m,
            verification: r.status,
            verificationDetail: r.detail,
            lastVerifiedAt: new Date().toISOString(),
          };
        }),
      }));

      if (data.pausedDueToRateLimit) {
        toast({
          title: 'Batch paused on rate limit (429)',
          description: `Tested ${data.testedCount} model(s) before hitting rate limits. Try again later.`,
          variant: 'info',
        });
      } else {
        toast({
          title: 'Batch test complete',
          description: `Tested ${data.testedCount} model(s).`,
          variant: 'success',
        });
      }
    } finally {
      setBatchProbing(false);
    }
  };

  const handleRemoveUnavailable = async (modelId: string) => {
    if (!activeConnId) return;
    await fetch('/api/models/selection', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        connectionId: activeConnId,
        removeModelIds: [modelId],
      }),
    });
    setModelsByConn((prev) => ({
      ...prev,
      [activeConnId]: (prev[activeConnId] || []).filter((m) => m.modelId !== modelId),
    }));
    setDraftSelectedIds((prev) => {
      const next = new Set(prev);
      next.delete(modelId);
      return next;
    });
  };

  const handleGroqPlanChange = async (tier: 'free' | 'paid') => {
    if (!activeConnId) return;
    await fetch('/api/models/selection', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        connectionId: activeConnId,
        groqKeyTier: tier,
      }),
    });
    setConnections((prev) =>
      prev.map((c) =>
        c.id === activeConnId
          ? { ...c, keyTier: tier, keyTierReason: `Marked as Groq ${tier} plan by user.` }
          : c
      )
    );
    setModelsByConn((prev) => ({
      ...prev,
      [activeConnId]: (prev[activeConnId] || []).map((m) => ({ ...m, tier })),
    }));
  };

  const handleRequestClose = (nextOpen: boolean) => {
    if (!nextOpen && isDirty) {
      setConfirmUnsavedOpen(true);
      return;
    }
    onOpenChange(nextOpen);
  };

  // Keyboard navigation in virtualized list
  const handleListKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (virtualRows.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setFocusedIndex((idx) => Math.min(virtualRows.length - 1, idx + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setFocusedIndex((idx) => Math.max(0, idx - 1));
    } else if (e.key === ' ' && focusedIndex >= 0) {
      const row = virtualRows[focusedIndex];
      if (row?.type === 'model') {
        e.preventDefault();
        toggleModelSelection(row.model, e.shiftKey);
      }
    }
  };

  const stale = isConnectionModelListStale(
    activeConnection?.lastFetchedAt,
    STORAGE_LIMITS.MODEL_MANAGER.STALE_LIST_DAYS
  );

  return (
    <Dialog
      open={open}
      onOpenChange={handleRequestClose}
      hideCloseButton
      className="sm:max-w-[1280px] xl:max-w-[1380px] w-[96vw] h-[90vh] sm:max-h-[90vh] max-sm:w-screen max-sm:h-[100dvh] max-sm:max-w-none max-sm:max-h-none max-sm:rounded-none p-0 sm:p-0 flex flex-col overflow-hidden"
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between px-5 sm:px-7 py-4 border-b border-border bg-surface shrink-0">
        <div>
          <h2 className="font-display text-base sm:text-lg font-bold text-foreground">
            Configure Models
          </h2>
          <p className="text-xs text-muted-foreground">
            Fetch every model your connections can access and choose which ones appear in your dropdown.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {connections.length > 1 && (
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={fetchingAll}
              onClick={handleFetchAllConnections}
              className="hidden sm:inline-flex text-xs gap-1.5"
            >
              {fetchingAll ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
              Fetch all connections
            </Button>
          )}
          <button
            type="button"
            onClick={() => handleRequestClose(false)}
            className="rounded-xl p-1.5 text-muted-foreground hover:bg-surface-raised hover:text-foreground transition cursor-pointer"
            aria-label="Close Configure Models dialog"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Sequential Fetch-All Progress Bar */}
      {Object.keys(fetchAllStatuses).length > 0 && fetchingAll && (
        <div className="px-4 sm:px-6 py-2 bg-surface-raised border-b border-border flex flex-wrap gap-2 items-center text-xs" aria-live="polite">
          <span className="font-display font-semibold text-foreground">Fetching all:</span>
          {connections.map((c) => {
            const st = fetchAllStatuses[c.id];
            return (
              <span
                key={c.id}
                className={cn(
                  'inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[11px]',
                  st === 'done'
                    ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400'
                    : st === 'error'
                    ? 'border-rose-500/30 bg-rose-500/10 text-rose-400'
                    : st === 'fetching'
                    ? 'border-brand-500/40 bg-brand-500/10 text-brand-400'
                    : 'border-border text-muted-foreground'
                )}
              >
                {st === 'fetching' && <Loader2 className="w-3 h-3 animate-spin" />}
                {st === 'done' && <Check className="w-3 h-3" />}
                {c.accountLabel}
              </span>
            );
          })}
        </div>
      )}

      {/* Main Split Body */}
      <div className="flex-1 min-h-0 flex flex-col lg:flex-row">
        {/* Mobile Connection Select */}
        <div className="lg:hidden p-3 border-b border-border bg-surface-raised flex items-center gap-2">
          <select
            aria-label="Select AI connection"
            value={activeConnId || ''}
            onChange={(e) => setActiveConnId(e.target.value)}
            className="flex-1 h-9 rounded-xl border border-border bg-surface px-3 text-xs font-display font-medium text-foreground"
          >
            {connections.map((c) => (
              <option key={c.id} value={c.id}>
                {c.accountLabel} ({(modelsByConn[c.id] || []).filter((m) => m.selected).length} selected)
              </option>
            ))}
          </select>
        </div>

        {/* Desktop Left Connection Switcher */}
        <aside className="hidden lg:flex w-64 xl:w-72 shrink-0 border-r border-border bg-surface-raised/40 flex-col p-4 gap-2 overflow-y-auto">
          <p className="px-2.5 py-1 text-[10px] font-display font-bold uppercase tracking-wider text-muted-foreground">
            Connections ({connections.length})
          </p>
          {connections.length === 0 ? (
            <div className="p-3 text-xs text-muted-foreground space-y-2">
              <p>No AI connections yet.</p>
              {onOpenConnectionSettings && (
                <Button size="sm" variant="primary" onClick={onOpenConnectionSettings} className="w-full text-xs">
                  Add Connection
                </Button>
              )}
            </div>
          ) : (
            connections.map((c) => {
              const list = modelsByConn[c.id] || [];
              const selCount = list.filter((m) => m.selected).length;
              const active = c.id === activeConnId;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setActiveConnId(c.id)}
                  className={cn(
                    'w-full text-left p-2.5 rounded-xl border transition-all cursor-pointer flex flex-col gap-1',
                    active
                      ? 'bg-brand-500/10 border-brand-500/40 text-foreground'
                      : 'bg-transparent border-transparent hover:bg-surface-raised text-muted-foreground hover:text-foreground'
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display font-semibold text-xs truncate">
                      {c.accountLabel}
                    </span>
                    <span
                      className={cn(
                        'w-2 h-2 rounded-full shrink-0',
                        c.status === 'connected' ? 'bg-emerald-400' : 'bg-amber-400'
                      )}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-muted-foreground">
                    <span>{PROVIDER_LABELS[c.provider] || c.provider}</span>
                    <span className="font-mono">{selCount} selected</span>
                  </div>
                </button>
              );
            })
          )}
        </aside>

        {/* Right Workspace */}
        <div className="flex-1 min-w-0 min-h-0 flex flex-col">
          {!activeConnection ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-3">
              <Bot className="w-10 h-10 text-muted-foreground opacity-40" />
              <p className="font-display font-bold text-sm">No connection selected</p>
              <p className="text-xs text-muted-foreground max-w-sm">
                Connect an AI provider first, then return here to fetch and choose your models.
              </p>
            </div>
          ) : (
            <>
              {/* Connection Header */}
              <div className="px-5 sm:px-7 py-4 border-b border-border bg-surface flex flex-wrap items-center justify-between gap-4 shrink-0">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-mono font-semibold bg-brand-500/15 text-brand-400 border border-brand-500/30">
                      {PROVIDER_LABELS[activeConnection.provider] || activeConnection.provider}
                    </span>
                    <h3 className="font-display font-bold text-sm text-foreground">
                      {activeConnection.accountLabel}
                    </h3>

                    {/* Key Type Badge + "How was this detected?" */}
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => setTierPopoverOpen((p) => !p)}
                        className={cn(
                          'inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-display font-semibold border cursor-pointer',
                          connectionKeyTier === 'free'
                            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                            : connectionKeyTier === 'paid'
                            ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                            : 'bg-surface-raised text-muted-foreground border-border'
                        )}
                      >
                        <span>
                          {connectionKeyTier === 'free'
                            ? 'Free tier'
                            : connectionKeyTier === 'paid'
                            ? 'Paid'
                            : 'Unknown'}
                        </span>
                        <HelpCircle className="w-3 h-3 opacity-80" />
                      </button>

                      {tierPopoverOpen && (
                        <div className="absolute left-0 top-full mt-1.5 z-40 w-72 p-3 rounded-xl border border-border bg-surface shadow-xl text-xs space-y-2">
                          <p className="font-display font-bold text-foreground">
                            How was this detected?
                          </p>
                          <p className="text-muted-foreground leading-relaxed">
                            {activeConnection.keyTierReason ||
                              'Tier is inferred from provider key metadata where exposed.'}
                          </p>
                          {activeConnection.provider === 'groq' && (
                            <div className="pt-2 border-t border-border space-y-1.5">
                              <p className="text-[11px] font-medium text-foreground">
                                Set your Groq plan:
                              </p>
                              <div className="flex gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => handleGroqPlanChange('free')}
                                  className={cn(
                                    'flex-1 py-1 rounded-lg border text-[11px] font-medium cursor-pointer',
                                    connectionKeyTier === 'free'
                                      ? 'border-brand-500 bg-brand-500/15 text-brand-400'
                                      : 'border-border text-muted-foreground'
                                  )}
                                >
                                  Free Plan
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleGroqPlanChange('paid')}
                                  className={cn(
                                    'flex-1 py-1 rounded-lg border text-[11px] font-medium cursor-pointer',
                                    connectionKeyTier === 'paid'
                                      ? 'border-brand-500 bg-brand-500/15 text-brand-400'
                                      : 'border-border text-muted-foreground'
                                  )}
                                >
                                  Paid Plan
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    {stale && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-amber-500/10 text-amber-400 border border-amber-500/30">
                        <AlertTriangle className="w-3 h-3" />
                        Stale — refetch recommended
                      </span>
                    )}
                  </div>

                  <p className="text-[11px] text-muted-foreground flex items-center gap-2">
                    <Clock className="w-3 h-3" />
                    <span>Last fetched {formatRelativeTime(activeConnection.lastFetchedAt)}</span>
                    {activeModels.length > 0 && (
                      <span>· {activeModels.length} models listed</span>
                    )}
                  </p>
                </div>

                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  disabled={fetchingConnId === activeConnection.id}
                  onClick={() => handleFetchConnection(activeConnection, true)}
                  className="text-xs gap-1.5 shrink-0"
                >
                  {fetchingConnId === activeConnection.id ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>{fetchProgressText || 'Fetching…'}</span>
                    </>
                  ) : (
                    <>
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Fetch all models</span>
                    </>
                  )}
                </Button>
              </div>

              {/* Status / Error / Summary Banners */}
              <div aria-live="polite">
                {fetchError && (
                  <div className="mx-4 sm:mx-6 mt-3 p-3 rounded-xl border border-rose-500/30 bg-rose-500/10 text-xs text-rose-300 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
                      <span>{fetchError.message}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      {fetchError.category === 'invalid_key' && onOpenConnectionSettings && (
                        <Button
                          type="button"
                          size="sm"
                          variant="secondary"
                          onClick={() => {
                            onOpenChange(false);
                            onOpenConnectionSettings();
                          }}
                          className="h-7 text-[11px]"
                        >
                          Connection settings
                        </Button>
                      )}
                      <Button
                        type="button"
                        size="sm"
                        variant="secondary"
                        onClick={() => handleFetchConnection(activeConnection, true)}
                        className="h-7 text-[11px]"
                      >
                        Retry
                      </Button>
                    </div>
                  </div>
                )}

                {fetchSummary && (
                  <div className="mx-4 sm:mx-6 mt-3 px-3 py-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-xs text-emerald-300 flex items-center justify-between">
                    <span className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                      Fetched {fetchSummary.totalListed} models (+{fetchSummary.addedCount} new,{' '}
                      {fetchSummary.removedCount} no longer listed).
                    </span>
                    <button
                      type="button"
                      onClick={() => setFetchSummary(null)}
                      className="text-emerald-400 hover:text-emerald-200 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>

              {/* Filters, Search & Purpose Tabs */}
              {activeModels.length > 0 && (
                <div className="px-5 sm:px-7 py-3.5 border-b border-border bg-surface-raised/30 space-y-3 shrink-0">
                  {/* Purpose Tabs + Search + Sort */}
                  <div className="flex flex-wrap items-center gap-3 justify-between">
                    <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
                      {(
                        [
                          { id: 'chat', label: 'Chat' },
                          { id: 'embedding', label: 'Embeddings' },
                          { id: 'speech_tts', label: 'Voice (TTS)' },
                          { id: 'transcription', label: 'Transcription' },
                          { id: 'other', label: 'Other' },
                        ] as const
                      ).map((tab) => (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setPurposeTab(tab.id)}
                          className={cn(
                            'px-3 py-1.5 rounded-lg text-xs font-display font-medium transition cursor-pointer whitespace-nowrap',
                            purposeTab === tab.id
                              ? 'bg-brand-500/15 text-brand-400 border border-brand-500/30'
                              : 'text-muted-foreground hover:text-foreground hover:bg-surface-raised'
                          )}
                        >
                          {tab.label}
                        </button>
                      ))}
                    </div>

                    <div className="flex items-center gap-2.5 flex-1 sm:flex-initial justify-end">
                      <div className="relative flex-1 sm:w-64">
                        <Search className="w-3.5 h-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
                        <Input
                          value={searchInput}
                          onChange={(e) => setSearchInput(e.target.value)}
                          placeholder="Search id or name..."
                          className="h-8.5 pl-8.5 text-xs"
                        />
                      </div>
                      <select
                        aria-label="Sort models"
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value as ModelSortBy)}
                        className="h-8.5 rounded-xl border border-border bg-surface px-2.5 text-xs text-foreground"
                      >
                        <option value="name">Sort: Name</option>
                        <option value="context">Sort: Context</option>
                        <option value="price">Sort: Price</option>
                        <option value="newest">Sort: Newest</option>
                      </select>
                    </div>
                  </div>

                  {/* Tier, Status, Capability Chips & Bulk Actions */}
                  <div className="flex flex-wrap items-center justify-between gap-3 text-[11px]">
                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        aria-label="Filter by tier"
                        value={tierFilter}
                        onChange={(e) => setTierFilter(e.target.value as ModelTierFilter)}
                        className="h-7 rounded-lg border border-border bg-surface px-2 text-[11px] text-foreground"
                      >
                        <option value="all">Tier: All</option>
                        <option value="free">Free</option>
                        <option value="paid">Paid</option>
                      </select>

                      <select
                        aria-label="Filter by status"
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value as ModelStatusFilter)}
                        className="h-7 rounded-lg border border-border bg-surface px-2 text-[11px] text-foreground"
                      >
                        <option value="all">Status: All</option>
                        <option value="working">Working</option>
                        <option value="untested">Untested</option>
                        <option value="not_available">Not available</option>
                      </select>

                      {(
                        [
                          { key: 'vision', label: 'Vision' },
                          { key: 'audio', label: 'Audio' },
                          { key: 'structured_output', label: 'Structured' },
                          { key: 'reasoning', label: 'Reasoning' },
                        ] as const
                      ).map((chip) => {
                        const active = capabilityFilters.includes(chip.key);
                        return (
                          <button
                            key={chip.key}
                            type="button"
                            onClick={() =>
                              setCapabilityFilters((prev) =>
                                active ? prev.filter((k) => k !== chip.key) : [...prev, chip.key]
                              )
                            }
                            className={cn(
                              'h-7 px-2 rounded-lg border transition cursor-pointer',
                              active
                                ? 'border-brand-500/40 bg-brand-500/15 text-brand-400'
                                : 'border-border bg-surface text-muted-foreground hover:text-foreground'
                            )}
                          >
                            {chip.label}
                          </button>
                        );
                      })}
                    </div>

                    {/* Bulk Actions */}
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => selectWhere(() => true)}
                        className="px-2 py-1 rounded-lg border border-border hover:bg-surface-raised text-muted-foreground hover:text-foreground cursor-pointer"
                      >
                        Select visible
                      </button>
                      <button
                        type="button"
                        onClick={() => selectWhere((m) => m.tier === 'free')}
                        className="px-2 py-1 rounded-lg border border-border hover:bg-surface-raised text-muted-foreground hover:text-foreground cursor-pointer"
                      >
                        Select free
                      </button>
                      <button
                        type="button"
                        onClick={() => selectWhere((m) => m.verification === 'working')}
                        className="px-2 py-1 rounded-lg border border-border hover:bg-surface-raised text-muted-foreground hover:text-foreground cursor-pointer"
                      >
                        Select working
                      </button>
                      <button
                        type="button"
                        onClick={() => selectWhere((m) => Boolean(m.flags?.recommended))}
                        className="px-2 py-1 rounded-lg border border-border hover:bg-surface-raised text-muted-foreground hover:text-foreground cursor-pointer"
                      >
                        Recommended
                      </button>
                      <button
                        type="button"
                        onClick={() => setDraftSelectedIds(new Set())}
                        className="px-2 py-1 rounded-lg border border-border hover:bg-surface-raised text-muted-foreground hover:text-rose-400 cursor-pointer"
                      >
                        Clear
                      </button>

                      {supportsBulkProbe && draftSelectedIds.size > 0 && (
                        <button
                          type="button"
                          disabled={batchProbing}
                          onClick={() => setBatchProbeConfirmOpen(true)}
                          className="px-2.5 py-1 rounded-lg border border-brand-500/30 bg-brand-500/10 text-brand-400 hover:bg-brand-500/20 cursor-pointer inline-flex items-center gap-1"
                        >
                          {batchProbing ? (
                            <Loader2 className="w-3 h-3 animate-spin" />
                          ) : (
                            <Play className="w-3 h-3" />
                          )}
                          Test selected ({batchEligibleIds.length})
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Free-key paid toggle */}
                  {connectionKeyTier === 'free' && (hiddenPaidCount > 0 || showPaidOnFreeKey) && (
                    <label className="flex items-center gap-2 text-[11px] text-muted-foreground cursor-pointer pt-0.5">
                      <input
                        type="checkbox"
                        checked={showPaidOnFreeKey}
                        onChange={(e) => setShowPaidOnFreeKey(e.target.checked)}
                        className="rounded border-border"
                      />
                      <span>
                        Show paid models (not usable with this key)
                        {hiddenPaidCount > 0 ? ` — ${hiddenPaidCount} hidden` : ''}
                      </span>
                    </label>
                  )}
                </div>
              )}

              {/* Virtualized Model List */}
              <div
                ref={scrollParentRef}
                tabIndex={0}
                onKeyDown={handleListKeyDown}
                role="listbox"
                aria-label="Available models"
                className="flex-1 min-h-0 overflow-y-auto px-5 sm:px-7 py-3 focus:outline-none"
              >
                {loadingInitial ? (
                  <div className="h-full flex items-center justify-center text-xs text-muted-foreground gap-2">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Loading models...</span>
                  </div>
                ) : activeModels.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-3">
                    <Sparkles className="w-8 h-8 text-brand-400 opacity-60" />
                    <p className="font-display font-bold text-sm text-foreground">
                      No models fetched yet
                    </p>
                    <p className="text-xs text-muted-foreground max-w-sm">
                      Click &quot;Fetch all models&quot; above to retrieve every model this connection can list. Until you confirm a selection, the default list stays active.
                    </p>
                  </div>
                ) : filteredModels.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-2">
                    <p className="font-display font-semibold text-sm text-foreground">
                      No models match your filters
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Try clearing your search or switching purpose tabs.
                    </p>
                  </div>
                ) : (
                  <div
                    style={{
                      height: `${rowVirtualizer.getTotalSize()}px`,
                      width: '100%',
                      position: 'relative',
                    }}
                  >
                    {rowVirtualizer.getVirtualItems().map((vRow) => {
                      const row = virtualRows[vRow.index];
                      if (!row) return null;

                      if (row.type === 'group') {
                        const collapsed = collapsedFamilies.has(row.family);
                        return (
                          <div
                            key={`group-${row.family}`}
                            style={{
                              position: 'absolute',
                              top: 0,
                              left: 0,
                              width: '100%',
                              height: `${vRow.size}px`,
                              transform: `translateY(${vRow.start}px)`,
                            }}
                            className="flex items-center"
                          >
                            <button
                              type="button"
                              onClick={() =>
                                setCollapsedFamilies((prev) => {
                                  const next = new Set(prev);
                                  if (next.has(row.family)) next.delete(row.family);
                                  else next.add(row.family);
                                  return next;
                                })
                              }
                              className="w-full flex items-center justify-between px-2 py-1 text-xs font-display font-bold text-muted-foreground hover:text-foreground cursor-pointer"
                            >
                              <span className="flex items-center gap-1.5">
                                {collapsed ? (
                                  <ChevronRight className="w-3.5 h-3.5" />
                                ) : (
                                  <ChevronDown className="w-3.5 h-3.5" />
                                )}
                                <span>{row.family}</span>
                                <span className="text-[10px] font-mono opacity-70">({row.count})</span>
                              </span>
                              {row.selectedInGroup > 0 && (
                                <span className="text-[10px] font-mono text-brand-400">
                                  {row.selectedInGroup} selected
                                </span>
                              )}
                            </button>
                          </div>
                        );
                      }

                      const m = row.model;
                      const checked = draftSelectedIds.has(m.modelId);
                      const disabledForFree = isModelDisabledForFreeKey(m, connectionKeyTier);
                      const isProbing = probingIds.has(m.modelId);
                      const isFocused = focusedIndex === vRow.index;

                      return (
                        <div
                          key={m.id}
                          role="option"
                          aria-selected={checked}
                          style={{
                            position: 'absolute',
                            top: 0,
                            left: 0,
                            width: '100%',
                            height: `${vRow.size}px`,
                            transform: `translateY(${vRow.start}px)`,
                          }}
                          className="py-1"
                        >
                          <div
                            onClick={(e) => {
                              if ((e.target as HTMLElement).closest('button')) return;
                              toggleModelSelection(m, e.shiftKey);
                            }}
                            className={cn(
                              'h-full rounded-xl border px-4 flex items-center justify-between gap-4 transition-colors',
                              disabledForFree
                                ? 'opacity-45 bg-surface-raised/20 border-border/50 cursor-not-allowed'
                                : checked
                                ? 'bg-brand-500/10 border-brand-500/40 cursor-pointer'
                                : 'bg-surface border-border/60 hover:bg-surface-raised/60 cursor-pointer',
                              isFocused && 'ring-2 ring-brand-500'
                            )}
                          >
                            {/* Left: Checkbox + Name + ID + Badges */}
                            <div className="flex items-center gap-3 min-w-0 flex-1">
                              <input
                                type="checkbox"
                                checked={checked}
                                disabled={disabledForFree}
                                onChange={() => {}}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  toggleModelSelection(m, e.shiftKey);
                                }}
                                aria-label={`Select ${m.displayName}`}
                                className="rounded border-border shrink-0 cursor-pointer disabled:cursor-not-allowed"
                              />
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <span className="font-display font-semibold text-xs text-foreground truncate max-w-[220px]">
                                    {m.displayName}
                                  </span>

                                  {m.tier === 'free' && (
                                    <span className="px-1.5 py-0.2 rounded text-[10px] font-mono bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                                      Free
                                    </span>
                                  )}
                                  {m.tier === 'paid' && (
                                    <span className="px-1.5 py-0.2 rounded text-[10px] font-mono bg-amber-500/15 text-amber-400 border border-amber-500/30">
                                      Paid
                                    </span>
                                  )}
                                  {m.flags.tierHint && m.tier === 'unknown' && (
                                    <span
                                      title="Bundled catalog hint, may be outdated"
                                      className="px-1.5 py-0.2 rounded text-[10px] font-mono bg-surface-raised text-muted-foreground border border-border"
                                    >
                                      {m.flags.tierHint} (hint, may be outdated)
                                    </span>
                                  )}
                                  {m.flags.router && (
                                    <span className="px-1.5 py-0.2 rounded text-[10px] font-mono bg-purple-500/15 text-purple-300 border border-purple-500/30">
                                      Router
                                    </span>
                                  )}
                                  {m.flags.preview && (
                                    <span className="px-1.5 py-0.2 rounded text-[10px] font-mono bg-sky-500/15 text-sky-400 border border-sky-500/30">
                                      Preview
                                    </span>
                                  )}
                                  {m.flags.deprecated && (
                                    <span className="px-1.5 py-0.2 rounded text-[10px] font-mono bg-rose-500/15 text-rose-400 border border-rose-500/30">
                                      Deprecated
                                    </span>
                                  )}
                                  {m.isNew && (
                                    <span className="px-1.5 py-0.2 rounded text-[10px] font-mono bg-brand-500/15 text-brand-400 border border-brand-500/30">
                                      New
                                    </span>
                                  )}
                                  {m.availability === 'removed_by_provider' && (
                                    <span className="px-1.5 py-0.2 rounded text-[10px] font-mono bg-rose-500/15 text-rose-400 border border-rose-500/30">
                                      No longer listed
                                    </span>
                                  )}
                                </div>
                                <p className="text-[11px] font-mono text-muted-foreground truncate">
                                  {m.modelId}
                                </p>
                              </div>
                            </div>

                            {/* Right: Capabilities, Context, Pricing, Verification & Test */}
                            <div className="flex items-center gap-3 shrink-0">
                              {/* Capability Icons */}
                              <div className="hidden md:flex items-center gap-1.5 text-muted-foreground">
                                {m.capabilities.vision && <span title="Vision"><Eye className="w-3.5 h-3.5 text-cyan-400" /></span>}
                                {(m.capabilities.audio_input || m.capabilities.audio_output) && (
                                  <span title="Audio">
                                    {m.capabilities.audio_output ? (
                                      <Volume2 className="w-3.5 h-3.5 text-purple-400" />
                                    ) : (
                                      <Mic className="w-3.5 h-3.5 text-amber-400" />
                                    )}
                                  </span>
                                )}
                                {m.capabilities.structured_output && (
                                  <span title="Structured output"><Sparkles className="w-3.5 h-3.5 text-emerald-400" /></span>
                                )}
                                {m.capabilities.tool_use && (
                                  <span title="Tool use"><Wrench className="w-3.5 h-3.5 text-sky-400" /></span>
                                )}
                                {m.capabilities.reasoning && (
                                  <span title="Reasoning"><Brain className="w-3.5 h-3.5 text-brand-400" /></span>
                                )}
                              </div>

                              {/* Context & Price */}
                              <div className="hidden sm:flex flex-col items-end text-[10px] font-mono text-muted-foreground min-w-[78px]">
                                <span>
                                  {m.contextWindow
                                    ? m.contextWindow >= 1_000_000
                                      ? `${(m.contextWindow / 1_000_000).toFixed(1)}M ctx`
                                      : `${Math.round(m.contextWindow / 1000)}k ctx`
                                    : '—'}
                                </span>
                                <span>
                                  {m.pricing?.note
                                    ? m.pricing.note
                                    : m.pricing?.inputPer1M !== null && m.pricing?.inputPer1M !== undefined
                                    ? `$${m.pricing.inputPer1M}/$${m.pricing.outputPer1M ?? '?'} 1M`
                                    : m.flags.router
                                    ? 'Dynamic'
                                    : '—'}
                                </span>
                              </div>

                              {/* Verification Status + Test Button */}
                              <div className="flex items-center gap-1.5">
                                <span
                                  title={m.verificationDetail || undefined}
                                  className={cn(
                                    'px-2 py-0.5 rounded-full text-[10px] font-medium border',
                                    m.verification === 'working'
                                      ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                                      : m.verification === 'rate_limited'
                                      ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                                      : m.verification === 'not_available' || m.verification === 'error'
                                      ? 'bg-rose-500/10 text-rose-400 border-rose-500/30'
                                      : 'bg-surface-raised text-muted-foreground border-border'
                                  )}
                                >
                                  {getVerificationBadgeLabel(m.verification)}
                                </span>

                                <button
                                  type="button"
                                  disabled={isProbing || m.availability === 'removed_by_provider'}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleProbeSingle(m.modelId);
                                  }}
                                  className="px-2 py-1 rounded-lg border border-border bg-surface hover:bg-surface-raised text-[11px] font-medium text-foreground disabled:opacity-40 cursor-pointer"
                                >
                                  {isProbing ? <Loader2 className="w-3 h-3 animate-spin" /> : 'Test'}
                                </button>

                                {m.availability === 'removed_by_provider' && (
                                  <button
                                    type="button"
                                    title="Remove unavailable model"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleRemoveUnavailable(m.modelId);
                                    }}
                                    className="p-1 rounded-lg text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="px-5 sm:px-7 py-3.5 border-t border-border bg-surface flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span className="font-display font-semibold text-foreground">
            {draftSelectedIds.size} {draftSelectedIds.size === 1 ? 'model' : 'models'} selected
          </span>
          {draftSelectedIds.size >= STORAGE_LIMITS.MODEL_MANAGER.SOFT_CAP_SELECTED_PER_CONNECTION && (
            <span className="text-amber-400 text-[11px]">
              (Soft cap: {STORAGE_LIMITS.MODEL_MANAGER.SOFT_CAP_SELECTED_PER_CONNECTION} per connection)
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => handleRequestClose(false)}
            className="text-xs"
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="primary"
            size="sm"
            disabled={!isDirty || savingSelection}
            onClick={handleConfirm}
            className="text-xs gap-1.5"
          >
            {savingSelection && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            Confirm
          </Button>
        </div>
      </div>

      {/* Batch Probe Confirmation Modal */}
      {batchProbeConfirmOpen && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/60 p-4">
          <div className="max-w-md w-full rounded-2xl border border-border bg-surface p-5 shadow-2xl space-y-3">
            <h4 className="font-display font-bold text-sm text-foreground">
              Test {batchEligibleIds.length} selected model{batchEligibleIds.length === 1 ? '' : 's'}?
            </h4>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Sends one tiny request per model, a few tokens each. On free tiers these count toward your daily limits.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <Button size="sm" variant="ghost" onClick={() => setBatchProbeConfirmOpen(false)}>
                Cancel
              </Button>
              <Button size="sm" variant="primary" onClick={handleBatchProbe}>
                Run tests
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Unsaved Changes Warning Modal */}
      {confirmUnsavedOpen && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/60 p-4">
          <div className="max-w-sm w-full rounded-2xl border border-border bg-surface p-5 shadow-2xl space-y-3">
            <h4 className="font-display font-bold text-sm text-foreground">Discard unsaved changes?</h4>
            <p className="text-xs text-muted-foreground">
              You have modified your model selection. Closing now will discard those changes.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <Button size="sm" variant="ghost" onClick={() => setConfirmUnsavedOpen(false)}>
                Keep editing
              </Button>
              <Button
                size="sm"
                variant="primary"
                onClick={() => {
                  setConfirmUnsavedOpen(false);
                  onOpenChange(false);
                }}
              >
                Discard
              </Button>
            </div>
          </div>
        </div>
      )}
    </Dialog>
  );
}

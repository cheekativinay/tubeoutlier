"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Crown,
  FilterX,
  FlaskConical,
  RefreshCw,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { useAppContext } from "@/components/AppShell";
import { QuickStartStrip } from "@/components/QuickStartStrip";
import {
  DEFAULT_FILTER_STATE,
  FREE_WATCHLIST_LIMIT,
  PRO_WATCHLIST_LIMIT,
  STARTER_PRESETS,
  downloadCsvFile,
  filterAndSortOutliers,
  formatCompactNumber,
  getMedianForVideo,
  outlierToNeighborVideo,
  type OutlierFilterState,
} from "@/lib/outliers-ui";
import {
  loadWatchlist,
  saveCompetitorVideo,
  saveWatchlist,
} from "@/lib/storage";
import type { WatchlistChannel } from "@/lib/types";
import {
  buildOutliersCsv,
  extractTitleFormulas,
  parseChannelInput,
  type OutlierChannelResult,
  type OutlierVideo,
} from "@/lib/youtube";
import { OutlierCard } from "./OutlierCard";
import { OutlierControlsBar } from "./OutlierControlsBar";
import { OutlierFilterBar } from "./OutlierFilterBar";
import { TitleFormulaPanel } from "./TitleFormulaPanel";

interface ScanApiResponse {
  results: OutlierChannelResult[];
  isDemo: boolean;
  channelsScanned: number;
}

interface ScanApiError {
  error?: {
    code?: string;
    message?: string;
  };
}

function SkeletonCards() {
  return (
    <div
      aria-label="Loading outlier videos"
      className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3"
    >
      {Array.from({ length: 6 }).map((_, index) => (
        <div
          key={index}
          className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]"
        >
          <div className="aspect-video w-full animate-pulse bg-[var(--surface-elevated)]" />
          <div className="space-y-3 p-4">
            <div className="h-4 w-4/5 animate-pulse rounded bg-[var(--surface-elevated)]" />
            <div className="h-4 w-3/5 animate-pulse rounded bg-[var(--surface-elevated)]" />
            <div className="h-8 w-full animate-pulse rounded-lg bg-[var(--surface-elevated)]" />
            <div className="h-10 w-full animate-pulse rounded-xl bg-[var(--surface-elevated)]" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function OutliersWorkspace() {
  const router = useRouter();
  const { proState, openUpgradeModal } = useAppContext();

  const [query, setQuery] = useState("");
  const [watchlist, setWatchlist] = useState<WatchlistChannel[]>([]);
  const [filters, setFilters] = useState<OutlierFilterState>(
    DEFAULT_FILTER_STATE
  );

  const [channelResults, setChannelResults] = useState<OutlierChannelResult[]>(
    []
  );
  const [isDemo, setIsDemo] = useState(false);
  const [activeTargetLabel, setActiveTargetLabel] = useState<string | null>(
    null
  );
  const [lastScannedChannels, setLastScannedChannels] = useState<string[]>([]);

  const [isScanning, setIsScanning] = useState(false);
  const [inlineHint, setInlineHint] = useState<string | null>(null);
  const [errorState, setErrorState] = useState<{
    code: string;
    message: string;
  } | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);

  const runScan = useCallback(
    async (channels: string[], label: string | null) => {
      if (channels.length === 0) return;

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      setIsScanning(true);
      setErrorState(null);
      setInlineHint(null);
      setLastScannedChannels(channels);
      setActiveTargetLabel(label);

      try {
        const res = await fetch("/api/outliers", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ channels }),
          signal: controller.signal,
        });

        const payload = (await res.json()) as ScanApiResponse & ScanApiError;

        if (!res.ok) {
          setErrorState({
            code: payload.error?.code ?? "SCAN_FAILED",
            message:
              payload.error?.message ??
              "Could not scan this channel right now. Please try again.",
          });
          setIsScanning(false);
          return;
        }

        setChannelResults(payload.results ?? []);
        setIsDemo(Boolean(payload.isDemo));
        setIsScanning(false);
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") {
          return;
        }
        setErrorState({
          code: "NETWORK_ERROR",
          message:
            "Network request failed while scanning YouTube metrics. Check your connection and retry.",
        });
        setIsScanning(false);
      }
    },
    []
  );

  useEffect(() => {
    setWatchlist(loadWatchlist());

    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const handleClearInput = () => {
    setQuery("");
    if (inlineHint) setInlineHint(null);
    if (errorState) setErrorState(null);
  };

  const handleClearResults = () => {
    abortRef.current?.abort();
    setQuery("");
    setChannelResults([]);
    setActiveTargetLabel(null);
    setLastScannedChannels([]);
    setErrorState(null);
    setInlineHint(null);
    setIsScanning(false);
  };

  const handleQueryChange = (value: string) => {
    setQuery(value);
    if (inlineHint) setInlineHint(null);
    if (errorState) setErrorState(null);

    const trimmed = value.trim();
    if (/youtube\.com\/(c|user)\//i.test(trimmed)) {
      setInlineHint(
        "Legacy /c/ or /user/ URLs cannot be resolved reliably without costly search quota. Open the channel on YouTube and copy its @handle or /channel/UC... URL."
      );
    }
  };

  const handleScanSubmit = () => {
    const parsed = parseChannelInput(query);
    if (!parsed.ok) {
      setInlineHint(parsed.message);
      return;
    }

    const label =
      parsed.lookup.kind === "handle"
        ? parsed.lookup.value
        : parsed.lookup.value.slice(0, 12);
    void runScan([query.trim()], label);
  };

  const handleSelectPreset = (handle: string) => {
    setQuery(handle);
    void runScan([handle], handle);
  };

  const handleAddToWatchlist = () => {
    const parsed = parseChannelInput(query);
    if (!parsed.ok) {
      setInlineHint(parsed.message);
      return;
    }

    const limit = proState.isPro ? PRO_WATCHLIST_LIMIT : FREE_WATCHLIST_LIMIT;
    const alreadyExists = watchlist.some(
      (item) => item.id === parsed.lookup.cacheKey
    );

    if (alreadyExists) {
      setInlineHint("This channel is already in your Watchlist.");
      return;
    }

    if (watchlist.length >= limit) {
      if (!proState.isPro) {
        openUpgradeModal();
      } else {
        setInlineHint(`Pro Watchlist limit reached (${PRO_WATCHLIST_LIMIT} channels).`);
      }
      return;
    }

    const label =
      parsed.lookup.kind === "handle"
        ? parsed.lookup.value
        : parsed.lookup.value;
    const next: WatchlistChannel[] = [
      ...watchlist,
      {
        id: parsed.lookup.cacheKey,
        input: query.trim(),
        label,
      },
    ];
    setWatchlist(next);
    saveWatchlist(next);
    setStatusMessage(`Saved ${label} to Watchlist ✓`);
    window.setTimeout(() => setStatusMessage(null), 2500);
  };

  const handleRemoveWatchlistItem = (id: string) => {
    const next = watchlist.filter((item) => item.id !== id);
    setWatchlist(next);
    saveWatchlist(next);
  };

  const handleScanWatchlistItem = (item: WatchlistChannel) => {
    setQuery(item.input);
    void runScan([item.input], item.label);
  };

  const handleScanEntireWatchlist = () => {
    if (watchlist.length === 0) return;
    const inputs = watchlist.map((item) => item.input);
    void runScan(inputs, `${watchlist.length} Watchlist Channels`);
  };

  const allVideos = useMemo(
    () => channelResults.flatMap((channel) => channel.videos),
    [channelResults]
  );

  const visibleVideos = useMemo(
    () => filterAndSortOutliers(allVideos, filters),
    [allVideos, filters]
  );

  const extractedFormulas = useMemo(
    () => extractTitleFormulas(visibleVideos, 5),
    [visibleVideos]
  );

  const handleUpdateFilters = (patch: Partial<OutlierFilterState>) => {
    setFilters((prev) => ({ ...prev, ...patch }));
  };

  const handleResetFilters = () => {
    setFilters({
      format: "all",
      minOutlier: 2,
      timeframe: "all",
      sort: "score",
    });
  };

  const handleExportCsv = () => {
    if (!proState.isPro) {
      openUpgradeModal();
      return;
    }
    if (visibleVideos.length === 0) return;
    const csv = buildOutliersCsv(visibleVideos);
    downloadCsvFile(csv);
    setStatusMessage(`Exported ${visibleVideos.length} rows to CSV ✓`);
    window.setTimeout(() => setStatusMessage(null), 2500);
  };

  const handleTestNextToThis = (video: OutlierVideo) => {
    const neighbor = outlierToNeighborVideo(video);
    saveCompetitorVideo(neighbor);
    router.push("/");
  };

  const aggregateStats = useMemo(() => {
    if (channelResults.length === 0) return null;
    const first = channelResults[0]!;
    if (channelResults.length === 1) {
      return {
        label: first.channelTitle,
        longMedian: first.longFormMedianViews,
        shortsMedian: first.shortsMedianViews,
      };
    }
    return {
      label: `${channelResults.length} channels scanned`,
      longMedian: null,
      shortsMedian: null,
    };
  }, [channelResults]);

  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col gap-4 px-3 py-5 sm:px-6 sm:py-6">
      <QuickStartStrip
        storageKey="outliers"
        text="How it works: 1) Paste any competitor @handle → 2) Spot 5x+ Outliers & 3x+ Cold-Viral (V/S) topics → 3) Click 'Test My Thumbnail Next to This'."
      />

      {/* Studio Page Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--ink)]">
            Niche Outlier Finder
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-[var(--ink-muted)]">
            Spot breakout packaging outliers against each channel&apos;s true
            median views — zero guesswork, zero{" "}
            <code className="text-[var(--ink)]">search.list</code> quota waste.
          </p>
        </div>

        {statusMessage ? (
          <div
            role="status"
            className="inline-flex items-center gap-1.5 self-start rounded-lg border border-emerald-500/35 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400"
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{statusMessage}</span>
          </div>
        ) : null}
      </div>

      {/* Demo Mode Notice */}
      {isDemo && !isScanning && channelResults.length > 0 ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-800 dark:text-amber-300">
          <div className="flex items-center gap-2">
            <FlaskConical className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              <strong>Demo Mode Active:</strong> Showing realistic sample
              channel outliers because{" "}
              <code className="rounded bg-black/10 px-1 py-0.5 dark:bg-white/10">
                YOUTUBE_API_KEY
              </code>{" "}
              is not configured on the server.
            </span>
          </div>
          <span className="font-medium opacity-85">
            All filters, scoring &amp; Feed Tester bridge work identically
          </span>
        </div>
      ) : null}

      {/* Controls Bar */}
      <OutlierControlsBar
        query={query}
        onQueryChange={handleQueryChange}
        onClearInput={handleClearInput}
        onScanSubmit={handleScanSubmit}
        onSelectPreset={handleSelectPreset}
        onAddToWatchlist={handleAddToWatchlist}
        onScanWatchlistItem={handleScanWatchlistItem}
        onScanEntireWatchlist={handleScanEntireWatchlist}
        onRemoveWatchlistItem={handleRemoveWatchlistItem}
        onOpenUpgrade={openUpgradeModal}
        watchlist={watchlist}
        activeTargetLabel={activeTargetLabel}
        isScanning={isScanning}
        isPro={proState.isPro}
        inlineHint={inlineHint}
      />

      {/* Actionable Error Banner */}
      {errorState ? (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs sm:text-sm text-red-700 dark:text-red-300"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{errorState.message}</span>
          </div>
          <div className="flex items-center gap-2">
            {errorState.code === "PRO_REQUIRED" ? (
              <button
                type="button"
                onClick={openUpgradeModal}
                className="tactile-btn inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[var(--accent-hover)] cursor-pointer"
              >
                <Crown className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Unlock Pro</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() =>
                  void runScan(lastScannedChannels, activeTargetLabel)
                }
                className="tactile-btn inline-flex items-center gap-1.5 rounded-lg border border-red-500/35 bg-red-500/15 px-3 py-1.5 text-xs font-semibold hover:bg-red-500/20 cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Retry</span>
              </button>
            )}
          </div>
        </div>
      ) : null}

      {/* Baseline Readout Strip */}
      {aggregateStats && !isScanning ? (
        <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-[var(--ink-muted)]">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span>
              Source:{" "}
              <strong className="text-[var(--ink)]">
                {aggregateStats.label}
              </strong>
            </span>
            {aggregateStats.longMedian !== null ? (
              <span>
                Long-form Median:{" "}
                <strong className="font-mono tabular-nums text-[var(--ink)]">
                  {formatCompactNumber(aggregateStats.longMedian)}
                </strong>{" "}
                views
              </span>
            ) : null}
            {aggregateStats.shortsMedian !== null ? (
              <span>
                Shorts Median:{" "}
                <strong className="font-mono tabular-nums text-[var(--ink)]">
                  {formatCompactNumber(aggregateStats.shortsMedian)}
                </strong>{" "}
                views
              </span>
            ) : null}
          </div>

          <button
            type="button"
            onClick={handleClearResults}
            className="tactile-btn inline-flex items-center gap-1 rounded-md border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-xs font-medium text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
          >
            <X className="h-3 w-3" aria-hidden="true" />
            <span>Clear Results</span>
          </button>
        </div>
      ) : null}

      {/* Filter Bar */}
      <OutlierFilterBar
        filters={filters}
        onChange={handleUpdateFilters}
        totalVideos={allVideos.length}
        visibleCount={visibleVideos.length}
        isPro={proState.isPro}
        onExportCsv={handleExportCsv}
      />

      {/* Results Stage: Loading / Idle / Empty / Cards */}
      {isScanning ? (
        <SkeletonCards />
      ) : channelResults.length === 0 && !errorState ? (
        <div className="flex min-h-[300px] flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)]/50 p-8 text-center">
          <Search
            className="h-9 w-9 text-[var(--ink-muted)]"
            aria-hidden="true"
          />
          <h2 className="mt-3 text-base font-bold tracking-tight text-[var(--ink)]">
            Scan any YouTube channel for outliers
          </h2>
          <p className="mt-1 max-w-md text-xs sm:text-sm text-[var(--ink-muted)]">
            Paste a <code className="text-[var(--ink)]">@handle</code>,{" "}
            <code className="text-[var(--ink)]">UC...</code> ID, or channel URL
            above, or try a starter niche below.
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            {STARTER_PRESETS.map((preset) => (
              <button
                key={preset.handle}
                type="button"
                onClick={() => handleSelectPreset(preset.handle)}
                className="tactile-btn inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] px-3 py-1.5 text-xs font-semibold text-[var(--ink)] hover:border-[var(--accent)]/60 cursor-pointer"
              >
                <span>{preset.label}</span>
                <span className="font-normal text-[var(--ink-muted)]">
                  · {preset.niche}
                </span>
              </button>
            ))}
          </div>
        </div>
      ) : visibleVideos.length === 0 ? (
        <div className="flex min-h-[300px] flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)]/50 p-8 text-center">
          <FilterX
            className="h-9 w-9 text-[var(--ink-muted)]"
            aria-hidden="true"
          />
          <h2 className="mt-3 text-base font-bold text-[var(--ink)]">
            {allVideos.length === 0
              ? "No public uploads found"
              : "No outliers match these filters"}
          </h2>
          <p className="mt-1 max-w-md text-xs sm:text-sm text-[var(--ink-muted)]">
            {allVideos.length === 0
              ? "Try scanning another @handle, UC... channel ID, or one of the starter niche presets above."
              : "Relax your minimum outlier threshold, timeframe, or format filter to see more breakout videos from this scan."}
          </p>
          {allVideos.length > 0 ? (
            <button
              type="button"
              onClick={handleResetFilters}
              className="tactile-btn mt-4 rounded-xl bg-[var(--ink)] px-4 py-2 text-xs sm:text-sm font-semibold text-[var(--bg)] hover:opacity-90 cursor-pointer"
            >
              Reset Filters (2x+ · All Formats)
            </button>
          ) : null}
        </div>
      ) : (
        <div className="space-y-5">
          <TitleFormulaPanel
            formulas={extractedFormulas}
            isPro={proState.isPro}
            onOpenUpgrade={openUpgradeModal}
          />

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {visibleVideos.map((video) => (
              <OutlierCard
                key={`${video.channelId}-${video.id}`}
                video={video}
                formatMedianViews={getMedianForVideo(video, channelResults)}
                onTestNextToThis={handleTestNextToThis}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

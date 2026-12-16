"use client";

import { useRef } from "react";
import {
  BookmarkPlus,
  Crown,
  Loader2,
  Play,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import {
  FREE_WATCHLIST_LIMIT,
  PRO_WATCHLIST_LIMIT,
  STARTER_PRESETS,
} from "@/lib/outliers-ui";
import type { WatchlistChannel } from "@/lib/types";

interface OutlierControlsBarProps {
  query: string;
  onQueryChange: (value: string) => void;
  onClearInput: () => void;
  onScanSubmit: () => void;
  onSelectPreset: (handle: string) => void;
  onAddToWatchlist: () => void;
  onScanWatchlistItem: (item: WatchlistChannel) => void;
  onScanEntireWatchlist: () => void;
  onRemoveWatchlistItem: (id: string) => void;
  onOpenUpgrade: () => void;
  watchlist: WatchlistChannel[];
  activeTargetLabel: string | null;
  isScanning: boolean;
  isPro: boolean;
  inlineHint: string | null;
}

export function OutlierControlsBar({
  query,
  onQueryChange,
  onClearInput,
  onScanSubmit,
  onSelectPreset,
  onAddToWatchlist,
  onScanWatchlistItem,
  onScanEntireWatchlist,
  onRemoveWatchlistItem,
  onOpenUpgrade,
  watchlist,
  activeTargetLabel,
  isScanning,
  isPro,
  inlineHint,
}: OutlierControlsBarProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const maxWatchlist = isPro ? PRO_WATCHLIST_LIMIT : FREE_WATCHLIST_LIMIT;
  const isAtFreeCap = !isPro && watchlist.length >= FREE_WATCHLIST_LIMIT;

  return (
    <section
      aria-label="Channel scanner and watchlist"
      className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5"
    >
      <form
        onSubmit={(event) => {
          event.preventDefault();
          onScanSubmit();
        }}
        className="flex flex-col gap-3 sm:flex-row sm:items-stretch"
      >
        <div className="relative flex-1 min-w-0">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]"
            aria-hidden="true"
          />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            placeholder="Paste @handle, UC... channel ID, or youtube.com/@handle"
            aria-label="YouTube channel handle, ID, or URL"
            className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] pl-10 pr-10 text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)]/70 focus:border-[var(--ink-muted)] focus:outline-none"
          />
          {query.length > 0 ? (
            <button
              type="button"
              onClick={() => {
                onClearInput();
                inputRef.current?.focus();
              }}
              aria-label="Clear channel input"
              title="Clear channel input"
              className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-[var(--ink-muted)] hover:bg-[var(--surface)] hover:text-[var(--ink)] cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : null}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="submit"
            disabled={isScanning}
            className="tactile-btn flex h-11 flex-1 sm:flex-initial items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 text-sm font-semibold text-white hover:bg-[var(--accent-hover)] disabled:opacity-60 cursor-pointer"
          >
            {isScanning ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Sparkles className="h-4 w-4" aria-hidden="true" />
            )}
            <span>{isScanning ? "Scanning…" : "Scan Channel"}</span>
          </button>

          <button
            type="button"
            onClick={onAddToWatchlist}
            disabled={isScanning}
            aria-label="Save channel to Watchlist"
            title="Save channel to Watchlist"
            className="tactile-btn flex h-11 items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] px-3.5 text-sm font-medium text-[var(--ink)] hover:border-[var(--ink-muted)]/60 disabled:opacity-50 cursor-pointer"
          >
            <BookmarkPlus className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Save</span>
          </button>
        </div>
      </form>

      {inlineHint ? (
        <p
          role="status"
          className="mt-2.5 text-xs text-amber-600 dark:text-amber-400"
        >
          {inlineHint}
        </p>
      ) : (
        <p className="mt-2.5 text-xs text-[var(--ink-muted)]">
          Supports <code className="text-[var(--ink)]">@handle</code>,{" "}
          <code className="text-[var(--ink)]">UC...</code> IDs, and{" "}
          <code className="text-[var(--ink)]">youtube.com/@handle</code> URLs
          (3 API units per scan · cached 6h).
        </p>
      )}

      {/* Starter Niche Presets + Watchlist */}
      <div className="mt-4 flex flex-col gap-3 border-t border-[var(--border)] pt-3.5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
            Starter Niches
          </span>
          {STARTER_PRESETS.map((preset) => {
            const isSelected = activeTargetLabel === preset.handle;
            return (
              <button
                key={preset.handle}
                type="button"
                disabled={isScanning}
                onClick={() => onSelectPreset(preset.handle)}
                className={`tactile-btn inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium cursor-pointer ${
                  isSelected
                    ? "border-[var(--accent)]/60 bg-[var(--accent)]/10 text-[var(--ink)]"
                    : "border-[var(--border)] bg-[var(--bg)] text-[var(--ink-muted)] hover:text-[var(--ink)]"
                }`}
              >
                <span className="font-semibold text-[var(--ink)]">
                  {preset.label}
                </span>
                <span className="text-[11px] opacity-75">· {preset.niche}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
            <span>
              Watchlist (
              <span className="font-mono tabular-nums">
                {watchlist.length}/{maxWatchlist}
              </span>
              )
            </span>
            {isAtFreeCap ? (
              <button
                type="button"
                onClick={onOpenUpgrade}
                className="inline-flex min-h-[26px] items-center gap-1 rounded-md border border-[var(--accent)]/35 bg-[var(--accent)]/10 px-2 py-0.5 text-[10px] font-semibold normal-case text-[var(--accent)] hover:bg-[var(--accent)]/15 cursor-pointer"
              >
                <Crown className="h-3 w-3" aria-hidden="true" />
                <span>25 on Pro</span>
              </button>
            ) : null}
          </div>

          {watchlist.length > 0 ? (
            <>
              {watchlist.map((item) => (
                <div
                  key={item.id}
                  className="inline-flex items-center rounded-lg border border-[var(--border)] bg-[var(--bg)] text-xs"
                >
                  <button
                    type="button"
                    disabled={isScanning}
                    onClick={() => onScanWatchlistItem(item)}
                    className="min-h-[32px] px-2.5 py-1 font-medium text-[var(--ink)] hover:bg-[var(--surface-elevated)] rounded-l-lg cursor-pointer"
                  >
                    {item.label}
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemoveWatchlistItem(item.id)}
                    aria-label={`Remove ${item.label} from Watchlist`}
                    className="flex min-h-[32px] min-w-[28px] items-center justify-center rounded-r-lg border-l border-[var(--border)] text-[var(--ink-muted)] hover:bg-red-500/10 hover:text-red-500 cursor-pointer"
                  >
                    <X className="h-3 w-3" aria-hidden="true" />
                  </button>
                </div>
              ))}

              {watchlist.length > 1 ? (
                <button
                  type="button"
                  disabled={isScanning}
                  onClick={onScanEntireWatchlist}
                  className="tactile-btn inline-flex min-h-[32px] items-center gap-1 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/15 disabled:opacity-50 cursor-pointer"
                >
                  <Play className="h-3 w-3" aria-hidden="true" />
                  <span>Scan Watchlist</span>
                </button>
              ) : null}
            </>
          ) : (
            <span className="text-xs text-[var(--ink-muted)]">
              Save up to {maxWatchlist} channels
            </span>
          )}
        </div>
      </div>
    </section>
  );
}

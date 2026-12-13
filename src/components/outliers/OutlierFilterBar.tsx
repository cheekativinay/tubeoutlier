"use client";

import { motion } from "framer-motion";
import { ArrowUpDown, Download, Lock } from "lucide-react";
import type {
  FormatFilter,
  MinOutlierFilter,
  OutlierFilterState,
  SortOption,
  TimeframeFilter,
} from "@/lib/outliers-ui";

const SPRING_PILL = { type: "spring", stiffness: 400, damping: 30 } as const;

interface OutlierFilterBarProps {
  filters: OutlierFilterState;
  onChange: (patch: Partial<OutlierFilterState>) => void;
  totalVideos: number;
  visibleCount: number;
  isPro: boolean;
  onExportCsv: () => void;
}

const FORMAT_OPTIONS: { id: FormatFilter; label: string }[] = [
  { id: "long", label: "Long-form" },
  { id: "short", label: "Shorts" },
  { id: "all", label: "All" },
];

const MIN_OUTLIER_OPTIONS: { id: MinOutlierFilter; label: string }[] = [
  { id: 2, label: "2x+" },
  { id: 5, label: "5x+" },
  { id: 10, label: "10x+" },
];

const TIMEFRAME_OPTIONS: { id: TimeframeFilter; label: string }[] = [
  { id: "30d", label: "30d" },
  { id: "90d", label: "90d" },
  { id: "1y", label: "1y" },
  { id: "all", label: "All" },
];

const SORT_OPTIONS: { id: SortOption; label: string }[] = [
  { id: "score", label: "Score" },
  { id: "views", label: "Views" },
  { id: "newest", label: "Newest" },
];

export function OutlierFilterBar({
  filters,
  onChange,
  totalVideos,
  visibleCount,
  isPro,
  onExportCsv,
}: OutlierFilterBarProps) {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3 sm:p-4 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex flex-wrap items-center gap-2 sm:gap-3">
        {/* Format Segmented Pills */}
        <div
          role="group"
          aria-label="Filter by video format"
          className="flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--bg)] p-1"
        >
          {FORMAT_OPTIONS.map((option) => {
            const active = filters.format === option.id;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => onChange({ format: option.id })}
                className={`tactile-btn relative rounded-md px-2.5 py-1.5 text-xs font-medium cursor-pointer ${
                  active
                    ? "text-[var(--ink)]"
                    : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                }`}
              >
                {active ? (
                  <motion.span
                    layoutId="outlier-format-pill"
                    transition={SPRING_PILL}
                    className="absolute inset-0 rounded-md border border-[var(--border)] bg-[var(--surface-elevated)] shadow-xs"
                    aria-hidden="true"
                  />
                ) : null}
                <span className="relative z-10 whitespace-nowrap">
                  {option.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Min Outlier Segmented Pills */}
        <div
          role="group"
          aria-label="Filter by minimum outlier score"
          className="flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--bg)] p-1"
        >
          {MIN_OUTLIER_OPTIONS.map((option) => {
            const active = filters.minOutlier === option.id;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => onChange({ minOutlier: option.id })}
                className={`tactile-btn tabular-nums relative rounded-md px-2.5 py-1.5 text-xs font-medium cursor-pointer ${
                  active
                    ? "text-[var(--ink)]"
                    : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                }`}
              >
                {active ? (
                  <motion.span
                    layoutId="outlier-min-pill"
                    transition={SPRING_PILL}
                    className="absolute inset-0 rounded-md border border-[var(--border)] bg-[var(--surface-elevated)] shadow-xs"
                    aria-hidden="true"
                  />
                ) : null}
                <span className="relative z-10 whitespace-nowrap">
                  {option.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Timeframe Segmented Pills */}
        <div
          role="group"
          aria-label="Filter by upload timeframe"
          className="flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--bg)] p-1"
        >
          {TIMEFRAME_OPTIONS.map((option) => {
            const active = filters.timeframe === option.id;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => onChange({ timeframe: option.id })}
                className={`tactile-btn tabular-nums relative rounded-md px-2.5 py-1.5 text-xs font-medium cursor-pointer ${
                  active
                    ? "text-[var(--ink)]"
                    : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                }`}
              >
                {active ? (
                  <motion.span
                    layoutId="outlier-time-pill"
                    transition={SPRING_PILL}
                    className="absolute inset-0 rounded-md border border-[var(--border)] bg-[var(--surface-elevated)] shadow-xs"
                    aria-hidden="true"
                  />
                ) : null}
                <span className="relative z-10 whitespace-nowrap">
                  {option.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Right controls: count, Sort & Pro CSV Export */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 lg:justify-end">
        <span className="tabular-nums text-xs text-[var(--ink-muted)]">
          Showing <strong className="text-[var(--ink)]">{visibleCount}</strong>{" "}
          of {totalVideos} videos
        </span>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Sort outlier videos"
            className="flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--bg)] p-1"
          >
            <span
              className="flex items-center pl-1.5 pr-1 text-[var(--ink-muted)]"
              aria-hidden="true"
            >
              <ArrowUpDown className="h-3 w-3" />
            </span>
            {SORT_OPTIONS.map((option) => {
              const active = filters.sort === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => onChange({ sort: option.id })}
                  className={`tactile-btn relative rounded-md px-2.5 py-1.5 text-xs font-medium cursor-pointer ${
                    active
                      ? "text-[var(--ink)]"
                      : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                  }`}
                >
                  {active ? (
                    <motion.span
                      layoutId="outlier-sort-pill"
                      transition={SPRING_PILL}
                      className="absolute inset-0 rounded-md border border-[var(--border)] bg-[var(--surface-elevated)] shadow-xs"
                      aria-hidden="true"
                    />
                  ) : null}
                  <span className="relative z-10 whitespace-nowrap">
                    {option.label}
                  </span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onExportCsv}
            disabled={visibleCount === 0}
            className={`tactile-btn inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold disabled:opacity-50 cursor-pointer ${
              isPro
                ? "border-[var(--border)] bg-[var(--ink)] text-[var(--bg)] hover:opacity-90"
                : "border-[var(--border)] bg-[var(--surface-elevated)] text-[var(--ink)] hover:border-[var(--accent)]/60"
            }`}
          >
            {isPro ? (
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Lock
                className="h-3.5 w-3.5 text-[var(--accent)]"
                aria-hidden="true"
              />
            )}
            <span>Export CSV</span>
            {!isPro ? (
              <span className="rounded bg-[var(--accent)]/15 px-1.5 py-0.5 text-[10px] font-bold text-[var(--accent)]">
                PRO
              </span>
            ) : null}
          </button>
        </div>
      </div>
    </div>
  );
}

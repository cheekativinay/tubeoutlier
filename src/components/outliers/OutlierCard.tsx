"use client";

import { ArrowRight, Flame, Sparkles, TrendingUp } from "lucide-react";
import { InfoTooltip } from "@/components/InfoTooltip";
import { getChannelInitials } from "@/lib/feed-tester";
import {
  formatColdViralRatio,
  formatCompactNumber,
  formatOutlierMultiplier,
  formatRelativeDate,
  formatViewsText,
  getOutlierTier,
  toProxiedImageUrl,
} from "@/lib/outliers-ui";
import type { OutlierVideo } from "@/lib/youtube";

interface OutlierCardProps {
  video: OutlierVideo;
  formatMedianViews: number;
  onTestNextToThis: (video: OutlierVideo) => void;
}

export function OutlierCard({
  video,
  formatMedianViews,
  onTestNextToThis,
}: OutlierCardProps) {
  const tier = getOutlierTier(video.outlierScore);
  const multiplierLabel = formatOutlierMultiplier(video.outlierScore);
  const displayThumb = toProxiedImageUrl(video.thumbnailUrl);
  const displayAvatar = toProxiedImageUrl(video.channelAvatarUrl);
  const initials = getChannelInitials(video.channelTitle);

  const badgeClass =
    tier === "breakout"
      ? "border-amber-400/75 bg-zinc-950/90 text-amber-300 shadow-[0_0_16px_rgba(251,191,36,0.28)]"
      : tier === "strong"
        ? "border-emerald-400/65 bg-emerald-950/90 text-emerald-200 shadow-sm"
        : tier === "solid"
          ? "border-emerald-500/40 bg-zinc-950/85 text-emerald-300"
          : "border-white/15 bg-zinc-950/85 text-zinc-300";

  const medianLabel =
    video.format === "short" ? "shorts median" : "long median";

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] transition-colors hover:border-[var(--ink-muted)]/50">
      {/* 16:9 Thumbnail Stage */}
      <div className="relative aspect-video w-full overflow-hidden bg-zinc-900">
        {displayThumb ? (
          <img
            src={displayThumb}
            alt={video.title}
            loading="lazy"
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-xs text-zinc-400">
            Thumbnail unavailable
          </div>
        )}

        {/* Top-left High-Contrast Outlier Multiplier Badge */}
        <div
          className={`font-mono tabular-nums absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-xs font-bold backdrop-blur-sm ${badgeClass}`}
        >
          {tier === "breakout" ? (
            <Flame className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
          ) : (
            <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          <span>{multiplierLabel}</span>
          {tier === "breakout" ? (
            <span className="ml-0.5 font-sans text-[10px] font-semibold uppercase tracking-wide text-emerald-300">
              Breakout
            </span>
          ) : null}
        </div>

        {/* Bottom-right Duration / Shorts Pill */}
        <div className="font-mono tabular-nums absolute bottom-2 right-2 flex items-center gap-1 rounded-[4px] bg-black/85 px-1.5 py-0.5 text-[11px] font-semibold leading-none text-white">
          {video.format === "short" ? (
            <span className="font-sans text-rose-400 font-bold">SHORTS</span>
          ) : null}
          <span>{video.durationFormatted}</span>
        </div>
      </div>

      {/* Metadata & Comparison Body */}
      <div className="flex flex-1 flex-col p-4">
        <h2 className="line-clamp-2 text-[15px] font-semibold tracking-tight leading-snug text-[var(--ink)]">
          {video.title}
        </h2>

        <div className="mt-3 flex items-center gap-2 text-xs text-[var(--ink-muted)]">
          <div className="flex h-6 w-6 shrink-0 items-center justify-center overflow-hidden rounded-full bg-zinc-800 text-[10px] font-bold text-white">
            {displayAvatar ? (
              <img
                src={displayAvatar}
                alt={video.channelTitle}
                className="h-full w-full object-cover"
              />
            ) : (
              <span>{initials}</span>
            )}
          </div>
          <span className="truncate font-medium text-[var(--ink)]">
            {video.channelTitle}
          </span>
          <span aria-hidden="true">·</span>
          <span className="shrink-0">{formatRelativeDate(video.publishedAt)}</span>
        </div>

        <div className="mt-3 mb-4 space-y-2">
          <div className="flex items-center justify-between gap-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs">
            <div>
              <span className="font-mono tabular-nums font-semibold text-[var(--ink)]">
                {formatViewsText(video.views)}
              </span>
            </div>
            <div className="text-[var(--ink-muted)]">
              vs{" "}
              <span className="font-mono tabular-nums font-medium text-[var(--ink)]">
                {formatCompactNumber(formatMedianViews)}
              </span>{" "}
              {medianLabel}
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 px-0.5 text-[11px]">
            <span className="inline-flex items-center gap-1 font-medium text-[var(--ink-muted)]">
              <span>Cold-Viral (V/S)</span>
              <InfoTooltip
                label="Cold-Viral (V/S)"
                content="Views ÷ Subscribers. 3x+ proves YouTube pushed this topic to cold non-subscribers—great for small channels."
              />
            </span>
            <span
              className={`font-mono tabular-nums inline-flex items-center gap-1 rounded-md border px-2 py-0.5 font-bold ${
                video.viewsToSubs >= 3
                  ? "border-amber-400/55 bg-emerald-500/15 text-emerald-700 dark:text-amber-300 shadow-[0_0_12px_rgba(16,185,129,0.18)]"
                  : video.viewsToSubs > 0
                    ? "border-[var(--border)] bg-[var(--bg)] text-[var(--ink)]"
                    : "border-[var(--border)] bg-[var(--bg)] text-[var(--ink-muted)]"
              }`}
            >
              {video.viewsToSubs >= 3 ? (
                <Sparkles className="h-3 w-3 text-emerald-500 dark:text-amber-300" aria-hidden="true" />
              ) : null}
              <span>
                {video.viewsToSubs > 0
                  ? `${formatColdViralRatio(video.viewsToSubs)} subs`
                  : "Hidden subs"}
              </span>
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onTestNextToThis(video)}
          className="tactile-btn mt-auto flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] px-3 py-2 text-xs sm:text-sm font-semibold text-[var(--ink)] hover:border-[var(--accent)]/60 hover:bg-[var(--accent)] hover:text-white cursor-pointer"
        >
          <span>Test My Thumbnail Next to This</span>
          <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        </button>
      </div>
    </article>
  );
}

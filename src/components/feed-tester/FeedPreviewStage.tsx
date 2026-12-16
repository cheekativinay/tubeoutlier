"use client";

import { Gauge, ImagePlus, Monitor, Moon, PanelRight, Smartphone, Sun, TrendingUp, X } from "lucide-react";
import { DEFAULT_NEIGHBOR_VIDEOS } from "@/lib/feed-tester";
import type { StopScrollAnalysis } from "@/lib/stop-scroll";
import type {
  AbCompareMode,
  ActiveVariant,
  FeedSurface,
  NeighborVideo,
  ThemeMode,
  ThumbnailDraft,
} from "@/lib/types";
import { YouTubeCard } from "./YouTubeCard";

interface FeedPreviewStageProps {
  draft: ThumbnailDraft;
  surface: FeedSurface;
  feedTheme: ThemeMode;
  abMode: AbCompareMode;
  activeVariant: ActiveVariant;
  onChangeSurface: (surface: FeedSurface) => void;
  onChangeFeedTheme: (theme: ThemeMode) => void;
  onChangeAbMode: (mode: AbCompareMode) => void;
  onChangeActiveVariant: (variant: ActiveVariant) => void;
  onLoadSample: () => void;
  competitorVideo?: NeighborVideo | null;
  onClearCompetitor?: () => void;
  stopScroll?: StopScrollAnalysis | null;
  onJumpToStopScroll?: () => void;
}

const SURFACES: { id: FeedSurface; label: string; Icon: typeof Smartphone }[] = [
  { id: "mobile", label: "Mobile 390px", Icon: Smartphone },
  { id: "desktop", label: "Desktop Grid", Icon: Monitor },
  { id: "sidebar", label: "Sidebar", Icon: PanelRight },
];

function renderNeighborCards(
  neighbors: NeighborVideo[],
  surface: FeedSurface,
  feedTheme: ThemeMode,
  blurPx: number,
  grayscale: boolean
) {
  return neighbors.map((neighbor) => (
    <YouTubeCard
      key={neighbor.id}
      surface={surface}
      feedTheme={feedTheme}
      thumbnailUrl={neighbor.thumbnailUrl}
      title={neighbor.title}
      channelName={neighbor.channelName}
      duration={neighbor.duration}
      viewsText={neighbor.viewsText}
      publishedText={neighbor.publishedText}
      avatarUrl={neighbor.avatarUrl}
      avatarInitials={neighbor.avatarInitials}
      avatarColor={neighbor.avatarColor}
      variantBadge={
        neighbor.isCompetitor
          ? typeof neighbor.outlierScore === "number"
            ? `${neighbor.outlierScore.toFixed(1)}x`
            : "COMPETITOR"
          : undefined
      }
      isCompetitor={neighbor.isCompetitor}
      blurPx={blurPx}
      grayscale={grayscale}
    />
  ));
}

export function FeedPreviewStage({
  draft,
  surface,
  feedTheme,
  abMode,
  activeVariant,
  onChangeSurface,
  onChangeFeedTheme,
  onChangeAbMode,
  onChangeActiveVariant,
  onLoadSample,
  competitorVideo,
  onClearCompetitor,
  stopScroll,
  onJumpToStopScroll,
}: FeedPreviewStageProps) {
  const hasB = draft.abEnabled && Boolean(draft.thumbnailB);
  const activeThumb =
    activeVariant === "B" && draft.thumbnailB ? draft.thumbnailB : draft.thumbnailA;

  const isFeedDark = feedTheme === "dark";
  const feedBg = isFeedDark ? "bg-[#0F0F0F]" : "bg-[#FFFFFF]";
  const feedBorder = isFeedDark ? "border-white/10" : "border-black/10";
  const neighbors = competitorVideo
    ? [competitorVideo, ...DEFAULT_NEIGHBOR_VIDEOS]
    : DEFAULT_NEIGHBOR_VIDEOS;

  return (
    <section className="flex-1 min-w-0 flex flex-col p-3 sm:p-6">
      {/* Stage Toolbar */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-1">
          {SURFACES.map(({ id, label, Icon }) => {
            const active = surface === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onChangeSurface(id)}
                className={`tactile-btn flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors duration-150 cursor-pointer ${
                  active
                    ? "bg-[var(--surface-elevated)] text-[var(--ink)] shadow-xs"
                    : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="whitespace-nowrap">{label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {hasB ? (
            <div className="flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-1">
              {(["A", "B", "A vs B"] as const).map((label) => {
                const isSelected =
                  label === "A vs B"
                    ? abMode === "side-by-side"
                    : abMode === "single" && activeVariant === label;
                return (
                  <button
                    key={label}
                    type="button"
                    onClick={() => {
                      if (label === "A vs B") {
                        onChangeAbMode("side-by-side");
                      } else {
                        onChangeAbMode("single");
                        onChangeActiveVariant(label);
                      }
                    }}
                    className={`tactile-btn rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors duration-150 cursor-pointer ${
                      isSelected
                        ? label === "A vs B"
                          ? "bg-[var(--accent)] text-white shadow-xs"
                          : "bg-[var(--surface-elevated)] text-[var(--ink)] shadow-xs"
                        : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                    }`}
                  >
                    <span className="whitespace-nowrap">{label}</span>
                  </button>
                );
              })}
            </div>
          ) : null}

          <div className="flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-1">
            {(["light", "dark"] as const).map((mode) => {
              const active = feedTheme === mode;
              const Icon = mode === "light" ? Sun : Moon;
              return (
                <button
                  key={mode}
                  type="button"
                  onClick={() => onChangeFeedTheme(mode)}
                  aria-label={`YouTube ${mode === "light" ? "Light" : "Dark"} Feed`}
                  className={`tactile-btn flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors duration-150 cursor-pointer ${
                    active
                      ? mode === "light"
                        ? "bg-white text-black shadow-xs"
                        : "bg-zinc-800 text-white shadow-xs"
                      : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span className="whitespace-nowrap">
                    {mode === "light" ? "YT Light" : "YT Dark"}
                  </span>
                </button>
              );
            })}
          </div>

          {stopScroll ? (
            <button
              type="button"
              onClick={onJumpToStopScroll}
              aria-label={`Stop-Scroll Score ${stopScroll.score} out of 100 — click to view breakdown`}
              className={`tactile-btn font-mono tabular-nums inline-flex h-[38px] items-center gap-1.5 rounded-lg border px-2.5 text-xs font-bold whitespace-nowrap cursor-pointer ${
                stopScroll.tier === "strong"
                  ? "border-emerald-500/40 bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/18"
                  : stopScroll.tier === "solid"
                    ? "border-amber-500/40 bg-amber-500/12 text-amber-600 dark:text-amber-400 hover:bg-amber-500/18"
                    : "border-rose-500/40 bg-rose-500/12 text-rose-600 dark:text-rose-400 hover:bg-rose-500/18"
              }`}
            >
              <Gauge className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Stop-Scroll: {stopScroll.score}/100</span>
            </button>
          ) : null}
        </div>
      </div>

      {/* Empty State */}
      {competitorVideo ? (
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-3.5 py-2 text-xs text-emerald-700 dark:text-emerald-300">
          <div className="flex items-center gap-2 min-w-0">
            <TrendingUp className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">
              <strong>Competitor Benchmark:</strong>{" "}
              {competitorVideo.channelName}
              {typeof competitorVideo.outlierScore === "number"
                ? ` (${competitorVideo.outlierScore.toFixed(1)}x outlier)`
                : ""}{" "}
              — &ldquo;{competitorVideo.title}&rdquo;
            </span>
          </div>
          {onClearCompetitor ? (
            <button
              type="button"
              onClick={onClearCompetitor}
              className="inline-flex items-center gap-1 rounded-md border border-emerald-500/30 px-2 py-0.5 font-semibold hover:bg-emerald-500/15 cursor-pointer"
            >
              <X className="h-3 w-3" aria-hidden="true" />
              <span>Clear</span>
            </button>
          ) : null}
        </div>
      ) : null}

      {!activeThumb ? (
        <div className="flex flex-1 min-h-[360px] flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)]/40 p-8 text-center">
          <ImagePlus className="h-10 w-10 text-[var(--ink-muted)]" />
          <h2 className="mt-3 text-base font-bold">No thumbnail loaded</h2>
          <p className="mt-1 max-w-sm text-sm text-[var(--ink-muted)]">
            Upload a 16:9 thumbnail on the left to test how it competes in real
            YouTube feeds, or load a sample packaging pair.
          </p>
          <button
            type="button"
            onClick={onLoadSample}
            className="tactile-btn mt-4 rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--accent-hover)] cursor-pointer"
          >
            Load Sample Thumbnail
          </button>
        </div>
      ) : (
        <div
          style={{ fontFamily: "var(--font-roboto), Roboto, Arial, sans-serif" }}
          className={`flex-1 rounded-2xl border ${feedBorder} ${feedBg} transition-colors overflow-hidden`}
        >
          {surface === "mobile" ? (
            <div className="mx-auto flex w-full max-w-[390px] flex-col gap-6 pt-3 pb-6">
              {abMode === "side-by-side" && hasB && draft.thumbnailB ? (
                <>
                  <YouTubeCard
                    surface="mobile"
                    feedTheme={feedTheme}
                    thumbnailUrl={draft.thumbnailA!}
                    title={draft.title}
                    channelName={draft.channelName}
                    duration={draft.duration}
                    viewsText={draft.viewsText}
                    publishedText={draft.publishedText}
                    avatarUrl={draft.avatarUrl}
                    blurPx={draft.blurPx}
                    grayscale={draft.grayscale}
                    showSafeZone={draft.showSafeZone}
                    variantBadge="A"
                    isUserCard
                  />
                  <YouTubeCard
                    surface="mobile"
                    feedTheme={feedTheme}
                    thumbnailUrl={draft.thumbnailB}
                    title={draft.title}
                    channelName={draft.channelName}
                    duration={draft.duration}
                    viewsText={draft.viewsText}
                    publishedText={draft.publishedText}
                    avatarUrl={draft.avatarUrl}
                    blurPx={draft.blurPx}
                    grayscale={draft.grayscale}
                    showSafeZone={draft.showSafeZone}
                    variantBadge="B"
                    isUserCard
                  />
                </>
              ) : (
                <YouTubeCard
                  surface="mobile"
                  feedTheme={feedTheme}
                  thumbnailUrl={activeThumb}
                  title={draft.title}
                  channelName={draft.channelName}
                  duration={draft.duration}
                  viewsText={draft.viewsText}
                  publishedText={draft.publishedText}
                  avatarUrl={draft.avatarUrl}
                  blurPx={draft.blurPx}
                  grayscale={draft.grayscale}
                  showSafeZone={draft.showSafeZone}
                  variantBadge={hasB ? activeVariant : undefined}
                  isUserCard
                />
              )}

              {renderNeighborCards(
                neighbors.slice(0, 2),
                "mobile",
                feedTheme,
                draft.blurPx,
                draft.grayscale
              )}
            </div>
          ) : null}

          {surface === "desktop" ? (
            <div className="p-4 sm:p-6 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-x-4 gap-y-8">
              <YouTubeCard
                surface="desktop"
                feedTheme={feedTheme}
                thumbnailUrl={
                  abMode === "side-by-side" && hasB
                    ? draft.thumbnailA!
                    : activeThumb
                }
                title={draft.title}
                channelName={draft.channelName}
                duration={draft.duration}
                viewsText={draft.viewsText}
                publishedText={draft.publishedText}
                avatarUrl={draft.avatarUrl}
                blurPx={draft.blurPx}
                grayscale={draft.grayscale}
                showSafeZone={draft.showSafeZone}
                variantBadge={
                  abMode === "side-by-side" && hasB
                    ? "A"
                    : hasB
                      ? activeVariant
                      : undefined
                }
                isUserCard
              />

              {abMode === "side-by-side" && hasB && draft.thumbnailB ? (
                <YouTubeCard
                  surface="desktop"
                  feedTheme={feedTheme}
                  thumbnailUrl={draft.thumbnailB}
                  title={draft.title}
                  channelName={draft.channelName}
                  duration={draft.duration}
                  viewsText={draft.viewsText}
                  publishedText={draft.publishedText}
                  avatarUrl={draft.avatarUrl}
                  blurPx={draft.blurPx}
                  grayscale={draft.grayscale}
                  showSafeZone={draft.showSafeZone}
                  variantBadge="B"
                  isUserCard
                />
              ) : null}

              {renderNeighborCards(
                neighbors.slice(0, abMode === "side-by-side" && hasB ? 4 : 5),
                "desktop",
                feedTheme,
                draft.blurPx,
                draft.grayscale
              )}
            </div>
          ) : null}

          {surface === "sidebar" ? (
            <div className="mx-auto w-full max-w-[402px] p-4 space-y-2.5">
              {abMode === "side-by-side" && hasB && draft.thumbnailB ? (
                <>
                  <YouTubeCard
                    surface="sidebar"
                    feedTheme={feedTheme}
                    thumbnailUrl={draft.thumbnailA!}
                    title={draft.title}
                    channelName={draft.channelName}
                    duration={draft.duration}
                    viewsText={draft.viewsText}
                    publishedText={draft.publishedText}
                    blurPx={draft.blurPx}
                    grayscale={draft.grayscale}
                    showSafeZone={draft.showSafeZone}
                    variantBadge="A"
                    isUserCard
                  />
                  <YouTubeCard
                    surface="sidebar"
                    feedTheme={feedTheme}
                    thumbnailUrl={draft.thumbnailB}
                    title={draft.title}
                    channelName={draft.channelName}
                    duration={draft.duration}
                    viewsText={draft.viewsText}
                    publishedText={draft.publishedText}
                    blurPx={draft.blurPx}
                    grayscale={draft.grayscale}
                    showSafeZone={draft.showSafeZone}
                    variantBadge="B"
                    isUserCard
                  />
                </>
              ) : (
                <YouTubeCard
                  surface="sidebar"
                  feedTheme={feedTheme}
                  thumbnailUrl={activeThumb}
                  title={draft.title}
                  channelName={draft.channelName}
                  duration={draft.duration}
                  viewsText={draft.viewsText}
                  publishedText={draft.publishedText}
                  blurPx={draft.blurPx}
                  grayscale={draft.grayscale}
                  showSafeZone={draft.showSafeZone}
                  variantBadge={hasB ? activeVariant : undefined}
                  isUserCard
                />
              )}

              {renderNeighborCards(
                neighbors,
                "sidebar",
                feedTheme,
                draft.blurPx,
                draft.grayscale
              )}
            </div>
          ) : null}
        </div>
      )}
    </section>
  );
}

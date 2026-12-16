import { getChannelInitials } from "./feed-tester";
import { parseAllowedImageUrl } from "./image-proxy";
import type { NeighborVideo } from "./types";
import type { OutlierChannelResult, OutlierVideo } from "./youtube";

export type FormatFilter = "long" | "short" | "all";
export type MinOutlierFilter = 2 | 5 | 10;
export type TimeframeFilter = "30d" | "90d" | "1y" | "all";
export type SortOption = "score" | "views" | "viewsToSubs" | "newest";

export interface OutlierFilterState {
  format: FormatFilter;
  minOutlier: MinOutlierFilter;
  timeframe: TimeframeFilter;
  sort: SortOption;
}

export interface StarterPreset {
  handle: string;
  label: string;
  niche: string;
}

export const FREE_WATCHLIST_LIMIT = 3;
export const PRO_WATCHLIST_LIMIT = 25;

export const DEFAULT_FILTER_STATE: OutlierFilterState = {
  format: "long",
  minOutlier: 2,
  timeframe: "all",
  sort: "score",
};

export const STARTER_PRESETS: StarterPreset[] = [
  { handle: "@veritasium", label: "@veritasium", niche: "Science Docs" },
  { handle: "@mkbhd", label: "@mkbhd", niche: "Tech Reviews" },
  { handle: "@aliabdaal", label: "@aliabdaal", niche: "Productivity" },
];

export type OutlierTier = "breakout" | "strong" | "solid" | "baseline";

export function getOutlierTier(score: number): OutlierTier {
  if (!Number.isFinite(score) || score < 2) return "baseline";
  if (score >= 10) return "breakout";
  if (score >= 5) return "strong";
  return "solid";
}

export function formatOutlierMultiplier(score: number): string {
  if (!Number.isFinite(score) || score <= 0) return "0.0x";
  if (score >= 100) return `${Math.round(score)}x`;
  return `${score.toFixed(1)}x`;
}

export function formatColdViralRatio(ratio: number): string {
  if (!Number.isFinite(ratio) || ratio <= 0) return "—";
  if (ratio >= 100) return `${Math.round(ratio)}x`;
  return `${ratio.toFixed(1)}x`;
}

export function formatCompactNumber(value: number): string {
  if (!Number.isFinite(value) || value < 0) return "0";
  if (value < 1000) return `${Math.round(value)}`;
  if (value < 1_000_000) {
    const k = value / 1000;
    return k >= 100 ? `${Math.round(k)}K` : `${Number(k.toFixed(1))}K`;
  }
  if (value < 1_000_000_000) {
    const m = value / 1_000_000;
    return m >= 100 ? `${Math.round(m)}M` : `${Number(m.toFixed(1))}M`;
  }
  const b = value / 1_000_000_000;
  return `${Number(b.toFixed(1))}B`;
}

export function formatViewsText(views: number): string {
  return `${formatCompactNumber(views)} views`;
}

export function formatRelativeDate(
  isoDate: string,
  nowMs: number = Date.now()
): string {
  const parsedMs = Date.parse(isoDate);
  if (!Number.isFinite(parsedMs)) return "Recently";

  const diffSeconds = Math.max(0, Math.floor((nowMs - parsedMs) / 1000));
  if (diffSeconds < 60) return "Just now";
  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) {
    return `${diffMinutes} ${diffMinutes === 1 ? "minute" : "minutes"} ago`;
  }
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) {
    return `${diffHours} ${diffHours === 1 ? "hour" : "hours"} ago`;
  }
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) {
    return `${diffDays} ${diffDays === 1 ? "day" : "days"} ago`;
  }
  if (diffDays < 30) {
    const weeks = Math.max(1, Math.floor(diffDays / 7));
    return `${weeks} ${weeks === 1 ? "week" : "weeks"} ago`;
  }
  if (diffDays < 365) {
    const months = Math.max(1, Math.floor(diffDays / 30));
    return `${months} ${months === 1 ? "month" : "months"} ago`;
  }
  const years = Math.max(1, Math.floor(diffDays / 365));
  return `${years} ${years === 1 ? "year" : "years"} ago`;
}

export function toProxiedImageUrl(rawUrl: string | null): string | null {
  if (!rawUrl) return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  if (trimmed.startsWith("data:") || trimmed.startsWith("/")) {
    return trimmed;
  }

  const allowed = parseAllowedImageUrl(trimmed);
  if (!allowed.ok) return null;

  return `/api/image-proxy?url=${encodeURIComponent(allowed.url.toString())}`;
}

export function filterAndSortOutliers(
  videos: OutlierVideo[],
  filters: OutlierFilterState,
  nowMs: number = Date.now()
): OutlierVideo[] {
  const dayMs = 24 * 60 * 60 * 1000;
  const cutoffMs =
    filters.timeframe === "30d"
      ? nowMs - 30 * dayMs
      : filters.timeframe === "90d"
        ? nowMs - 90 * dayMs
        : filters.timeframe === "1y"
          ? nowMs - 365 * dayMs
          : null;

  const filtered = videos.filter((video) => {
    if (filters.format !== "all" && video.format !== filters.format) {
      return false;
    }

    if (video.outlierScore < filters.minOutlier) {
      return false;
    }

    if (cutoffMs !== null) {
      const publishedMs = Date.parse(video.publishedAt);
      if (!Number.isFinite(publishedMs) || publishedMs < cutoffMs) {
        return false;
      }
    }

    return true;
  });

  return [...filtered].sort((a, b) => {
    if (filters.sort === "viewsToSubs") {
      if (b.viewsToSubs !== a.viewsToSubs) {
        return b.viewsToSubs - a.viewsToSubs;
      }
      if (b.outlierScore !== a.outlierScore) {
        return b.outlierScore - a.outlierScore;
      }
      return b.views - a.views;
    }
    if (filters.sort === "views") {
      return b.views - a.views;
    }
    if (filters.sort === "newest") {
      const timeA = Date.parse(a.publishedAt) || 0;
      const timeB = Date.parse(b.publishedAt) || 0;
      return timeB - timeA;
    }
    // Default sort by outlier score, tie-break by views
    if (b.outlierScore !== a.outlierScore) {
      return b.outlierScore - a.outlierScore;
    }
    return b.views - a.views;
  });
}

export function getMedianForVideo(
  video: OutlierVideo,
  channelResults: OutlierChannelResult[]
): number {
  const channel = channelResults.find(
    (entry) => entry.channelId === video.channelId
  );
  if (!channel) return 0;
  return video.format === "short"
    ? channel.shortsMedianViews
    : channel.longFormMedianViews;
}

export function outlierToNeighborVideo(
  video: OutlierVideo,
  nowMs: number = Date.now()
): NeighborVideo {
  const safeThumb = toProxiedImageUrl(video.thumbnailUrl) ?? "";
  const safeAvatar = toProxiedImageUrl(video.channelAvatarUrl);

  return {
    id: `competitor-${video.id}`,
    title: video.title,
    channelName: video.channelTitle,
    duration: video.durationFormatted,
    viewsText: formatViewsText(video.views),
    publishedText: formatRelativeDate(video.publishedAt, nowMs),
    thumbnailUrl: safeThumb,
    avatarUrl: safeAvatar,
    avatarInitials: getChannelInitials(video.channelTitle),
    avatarColor: "#059669",
    isCompetitor: true,
    outlierScore: video.outlierScore,
  };
}

export function downloadCsvFile(
  csvContent: string,
  filename: string = `tubeoutlier-scan-${Date.now()}.csv`
): void {
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  try {
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  } finally {
    URL.revokeObjectURL(url);
  }
}

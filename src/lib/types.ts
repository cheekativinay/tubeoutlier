export type ThemeMode = "light" | "dark";

export type FeedSurface = "mobile" | "desktop" | "sidebar";

export type AbCompareMode = "single" | "side-by-side";

export type ActiveVariant = "A" | "B";

export type TitleMeterStatus = "empty" | "safe" | "warning" | "danger";

export interface TitleEvaluation {
  length: number;
  status: TitleMeterStatus;
  label: string;
  hint: string;
}

export interface ThumbnailDraft {
  title: string;
  channelName: string;
  duration: string;
  viewsText: string;
  publishedText: string;
  thumbnailA: string | null;
  thumbnailB: string | null;
  avatarUrl: string | null;
  blurPx: number;
  grayscale: boolean;
  showSafeZone: boolean;
  abEnabled: boolean;
}

export interface NeighborVideo {
  id: string;
  title: string;
  channelName: string;
  duration: string;
  viewsText: string;
  publishedText: string;
  thumbnailUrl: string;
  avatarUrl?: string | null;
  avatarInitials: string;
  avatarColor: string;
  isCompetitor?: boolean;
  outlierScore?: number;
}

export interface WatchlistChannel {
  id: string;
  input: string;
  label: string;
}

export interface ProState {
  isPro: boolean;
  unlockedAt: string | null;
  planLabel: string | null;
}

import { z } from "zod";
import type {
  NeighborVideo,
  ProState,
  ThemeMode,
  ThumbnailDraft,
  WatchlistChannel,
} from "./types";

const STORAGE_KEYS = {
  theme: "tubeoutlier:theme:v1",
  draft: "tubeoutlier:feed-draft:v1",
  pro: "tubeoutlier:pro-state:v1",
  watchlist: "tubeoutlier:watchlist:v1",
  competitor: "tubeoutlier:competitor-video:v1",
  quickStart: "tubeoutlier:quickstart-dismissed:v1",
} as const;

export type QuickStartKey = "tester" | "outliers";

const themeSchema = z.enum(["light", "dark"]);

const draftSchema = z.object({
  title: z.string().max(120),
  channelName: z.string().max(80),
  duration: z.string().max(16),
  viewsText: z.string().max(40),
  publishedText: z.string().max(40),
  thumbnailA: z.string().nullable(),
  thumbnailB: z.string().nullable(),
  avatarUrl: z.string().nullable(),
  blurPx: z.number().min(0).max(8),
  grayscale: z.boolean(),
  showSafeZone: z.boolean(),
  abEnabled: z.boolean(),
});

const proSchema = z.object({
  isPro: z.boolean(),
  unlockedAt: z.string().nullable(),
  planLabel: z.string().nullable(),
});

const watchlistSchema = z
  .array(
    z.object({
      id: z.string().min(1).max(120),
      input: z.string().min(1).max(200),
      label: z.string().min(1).max(120),
    })
  )
  .max(25);

const competitorSchema = z.object({
  id: z.string().min(1).max(120),
  title: z.string().min(1).max(300),
  channelName: z.string().min(1).max(120),
  duration: z.string().min(1).max(20),
  viewsText: z.string().min(1).max(40),
  publishedText: z.string().min(1).max(40),
  thumbnailUrl: z.string().min(1).max(10000),
  avatarUrl: z.string().max(4000).nullable().optional(),
  avatarInitials: z.string().min(1).max(4),
  avatarColor: z.string().min(1).max(24),
  isCompetitor: z.boolean().optional(),
  outlierScore: z.number().nonnegative().optional(),
});

function isBrowser(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

export function loadTheme(): ThemeMode {
  if (!isBrowser()) return "dark";
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.theme);
    const parsed = themeSchema.safeParse(raw);
    return parsed.success ? parsed.data : "dark";
  } catch {
    return "dark";
  }
}

export function saveTheme(theme: ThemeMode): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(STORAGE_KEYS.theme, theme);
  } catch {
    // Ignore storage quota or private mode errors
  }
}

export function loadFeedDraft(): ThumbnailDraft | null {
  if (!isBrowser()) return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.draft);
    if (!raw) return null;
    const json: unknown = JSON.parse(raw);
    const parsed = draftSchema.safeParse(json);
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

export function saveFeedDraft(draft: ThumbnailDraft): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(STORAGE_KEYS.draft, JSON.stringify(draft));
  } catch {
    // Data URLs can exceed quota on large images; fail silently
  }
}

export function clearFeedDraft(): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.removeItem(STORAGE_KEYS.draft);
  } catch {
    // Ignore storage errors
  }
}

export function loadProState(): ProState {
  const fallback: ProState = { isPro: false, unlockedAt: null, planLabel: null };
  if (!isBrowser()) return fallback;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.pro);
    if (!raw) return fallback;
    const json: unknown = JSON.parse(raw);
    const parsed = proSchema.safeParse(json);
    return parsed.success ? parsed.data : fallback;
  } catch {
    return fallback;
  }
}

export function saveProState(state: ProState): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(STORAGE_KEYS.pro, JSON.stringify(state));
  } catch {
    // Ignore storage errors
  }
}

export function loadWatchlist(): WatchlistChannel[] {
  if (!isBrowser()) return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.watchlist);
    if (!raw) return [];
    const json: unknown = JSON.parse(raw);
    const parsed = watchlistSchema.safeParse(json);
    return parsed.success ? parsed.data : [];
  } catch {
    return [];
  }
}

export function saveWatchlist(channels: WatchlistChannel[]): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(
      STORAGE_KEYS.watchlist,
      JSON.stringify(channels.slice(0, 25))
    );
  } catch {
    // Ignore storage errors
  }
}

export function loadCompetitorVideo(): NeighborVideo | null {
  if (!isBrowser()) return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.competitor);
    if (!raw) return null;
    const json: unknown = JSON.parse(raw);
    const parsed = competitorSchema.safeParse(json);
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

export function saveCompetitorVideo(video: NeighborVideo): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(STORAGE_KEYS.competitor, JSON.stringify(video));
  } catch {
    // Ignore storage errors
  }
}

export function clearCompetitorVideo(): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.removeItem(STORAGE_KEYS.competitor);
  } catch {
    // Ignore storage errors
  }
}

export function loadQuickStartDismissed(key: QuickStartKey): boolean {
  if (!isBrowser()) return false;
  try {
    const raw = window.localStorage.getItem(`${STORAGE_KEYS.quickStart}:${key}`);
    return raw === "1";
  } catch {
    return false;
  }
}

export function saveQuickStartDismissed(key: QuickStartKey): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(`${STORAGE_KEYS.quickStart}:${key}`, "1");
  } catch {
    // Ignore storage errors
  }
}

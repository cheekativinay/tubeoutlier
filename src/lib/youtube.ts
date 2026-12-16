import { z } from "zod";

export type VideoFormat = "short" | "long";

export type ChannelLookup =
  | { kind: "handle"; value: string; cacheKey: string }
  | { kind: "id"; value: string; cacheKey: string };

export interface RawYouTubeVideo {
  id: string;
  title: string;
  publishedAt: string;
  thumbnailUrl: string;
  durationSeconds: number;
  durationFormatted: string;
  format: VideoFormat;
  views: number;
  likes: number;
  comments: number;
  channelTitle: string;
  channelId: string;
  channelAvatarUrl: string | null;
}

export interface OutlierVideo extends RawYouTubeVideo {
  outlierScore: number;
  viewsToSubs: number;
}

export type TitleHookArchetype =
  | "Curiosity Gap"
  | "First-Person Experiment"
  | "Negative Warning"
  | "Number/List"
  | "Versus/Comparison";

export interface ExtractedTitleFormula {
  id: string;
  archetype: TitleHookArchetype;
  template: string;
  sourceTitle: string;
  outlierScore: number;
  viewsToSubs: number;
}

export interface OutlierChannelResult {
  channelId: string;
  channelTitle: string;
  channelHandle: string | null;
  channelAvatarUrl: string | null;
  subscriberCount: number;
  longFormMedianViews: number;
  shortsMedianViews: number;
  videos: OutlierVideo[];
  isDemo: boolean;
  cached: boolean;
  fetchedAt: string;
}

export class YouTubeApiError extends Error {
  readonly code: string;
  readonly status: number;

  constructor(code: string, message: string, status: number) {
    super(message);
    this.name = "YouTubeApiError";
    this.code = code;
    this.status = status;
  }
}

const HANDLE_REGEX = /^@[A-Za-z0-9._-]{2,50}$/;
const CHANNEL_ID_REGEX = /^UC[A-Za-z0-9_-]{22}$/;
const YOUTUBE_HOSTS = new Set([
  "youtube.com",
  "www.youtube.com",
  "m.youtube.com",
]);

export function parseChannelInput(
  raw: string
):
  | { ok: true; lookup: ChannelLookup }
  | { ok: false; code: string; message: string } {
  const trimmed = raw.trim();
  if (!trimmed) {
    return {
      ok: false,
      code: "EMPTY_CHANNEL",
      message: "Enter a YouTube @handle, UC... channel ID, or channel URL.",
    };
  }

  const looksLikeUrl =
    /^https?:\/\//i.test(trimmed) ||
    /^(www\.|m\.)?youtube\.com\//i.test(trimmed);

  if (looksLikeUrl) {
    const withProtocol = /^https?:\/\//i.test(trimmed)
      ? trimmed
      : `https://${trimmed}`;

    let parsed: URL;
    try {
      parsed = new URL(withProtocol);
    } catch {
      return {
        ok: false,
        code: "INVALID_URL",
        message: "That URL could not be parsed. Paste a youtube.com/@handle or /channel/UC... URL.",
      };
    }

    if (!YOUTUBE_HOSTS.has(parsed.hostname.toLowerCase())) {
      return {
        ok: false,
        code: "INVALID_HOST",
        message: "Only youtube.com channel URLs are supported.",
      };
    }

    const segments = parsed.pathname.split("/").filter(Boolean);
    const first = segments[0] ?? "";
    const second = segments[1] ?? "";

    if (first.toLowerCase() === "c" || first.toLowerCase() === "user") {
      return {
        ok: false,
        code: "LEGACY_URL_UNSUPPORTED",
        message:
          "Legacy /c/ and /user/ URLs aren't supported without search quota. Paste the channel's @handle or /channel/UC... URL instead.",
      };
    }

    if (first.startsWith("@") && HANDLE_REGEX.test(first)) {
      const normalized = first.toLowerCase();
      return {
        ok: true,
        lookup: {
          kind: "handle",
          value: first,
          cacheKey: `handle:${normalized}`,
        },
      };
    }

    if (first.toLowerCase() === "channel" && CHANNEL_ID_REGEX.test(second)) {
      return {
        ok: true,
        lookup: {
          kind: "id",
          value: second,
          cacheKey: `id:${second}`,
        },
      };
    }

    return {
      ok: false,
      code: "UNSUPPORTED_CHANNEL_URL",
      message:
        "Use a youtube.com/@handle or youtube.com/channel/UC... URL.",
    };
  }

  if (trimmed.startsWith("@")) {
    if (!HANDLE_REGEX.test(trimmed)) {
      return {
        ok: false,
        code: "INVALID_HANDLE",
        message:
          "Handles must be 2–50 characters using letters, numbers, dots, underscores, or hyphens.",
      };
    }
    return {
      ok: true,
      lookup: {
        kind: "handle",
        value: trimmed,
        cacheKey: `handle:${trimmed.toLowerCase()}`,
      },
    };
  }

  if (CHANNEL_ID_REGEX.test(trimmed)) {
    return {
      ok: true,
      lookup: {
        kind: "id",
        value: trimmed,
        cacheKey: `id:${trimmed}`,
      },
    };
  }

  return {
    ok: false,
    code: "INVALID_CHANNEL_FORMAT",
    message:
      "Enter a valid @handle (e.g. @mkbhd), UC... channel ID, or youtube.com/@handle URL.",
  };
}

export function parseIsoDuration(iso: string): number {
  const trimmed = iso.trim();
  if (!trimmed) return 0;

  const match =
    /^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?$/.exec(trimmed);
  if (!match) return 0;

  const [, daysStr, hoursStr, minutesStr, secondsStr] = match;
  if (!daysStr && !hoursStr && !minutesStr && !secondsStr) {
    return 0;
  }

  const days = daysStr ? Number(daysStr) : 0;
  const hours = hoursStr ? Number(hoursStr) : 0;
  const minutes = minutesStr ? Number(minutesStr) : 0;
  const seconds = secondsStr ? Number(secondsStr) : 0;

  const total = days * 86400 + hours * 3600 + minutes * 60 + seconds;
  return Number.isFinite(total) && total >= 0 ? total : 0;
}

export function formatDuration(totalSeconds: number): string {
  if (!Number.isFinite(totalSeconds) || totalSeconds < 0) {
    return "0:00";
  }
  const rounded = Math.floor(totalSeconds);
  const hours = Math.floor(rounded / 3600);
  const minutes = Math.floor((rounded % 3600) / 60);
  const seconds = rounded % 60;

  const secPad = String(seconds).padStart(2, "0");
  if (hours > 0) {
    const minPad = String(minutes).padStart(2, "0");
    return `${hours}:${minPad}:${secPad}`;
  }
  return `${minutes}:${secPad}`;
}

export function classifyFormat(durationSeconds: number): VideoFormat {
  return durationSeconds <= 60 ? "short" : "long";
}

export function computeMedian(values: number[]): number {
  const valid = values
    .filter((v) => Number.isFinite(v) && v >= 0)
    .sort((a, b) => a - b);

  if (valid.length === 0) return 0;

  const mid = Math.floor(valid.length / 2);
  if (valid.length % 2 === 1) {
    return valid[mid] ?? 0;
  }

  const left = valid[mid - 1] ?? 0;
  const right = valid[mid] ?? 0;
  return Math.round((left + right) / 2);
}

export function computeViewsToSubs(views: number, subscriberCount: number): number {
  if (
    !Number.isFinite(views) ||
    !Number.isFinite(subscriberCount) ||
    views <= 0 ||
    subscriberCount <= 0
  ) {
    return 0;
  }
  return Number((views / subscriberCount).toFixed(2));
}

export function scoreChannelVideos(
  videos: RawYouTubeVideo[],
  subscriberCount: number = 0
): {
  longFormMedianViews: number;
  shortsMedianViews: number;
  scored: OutlierVideo[];
} {
  const longViews = videos
    .filter((v) => v.format === "long")
    .map((v) => v.views);
  const shortViews = videos
    .filter((v) => v.format === "short")
    .map((v) => v.views);

  const longFormMedianViews = computeMedian(longViews);
  const shortsMedianViews = computeMedian(shortViews);

  const scored: OutlierVideo[] = videos.map((video) => {
    const median =
      video.format === "short" ? shortsMedianViews : longFormMedianViews;
    const outlierScore =
      median > 0 ? Number((video.views / median).toFixed(2)) : 0;
    const viewsToSubs = computeViewsToSubs(video.views, subscriberCount);
    return {
      ...video,
      outlierScore,
      viewsToSubs,
    };
  });

  return {
    longFormMedianViews,
    shortsMedianViews,
    scored,
  };
}

export function classifyTitleHook(title: string): TitleHookArchetype {
  const clean = title.trim();
  if (
    /\bvs\.?\b|\bcompared to\b|\binstead of\b|\bcheaper than\b|\bbetter than\b/i.test(
      clean
    )
  ) {
    return "Versus/Comparison";
  }
  if (
    /\bi\s+(?:tried|tested|built|spent|lived|ate|quit|rebuilt|worked|used|bought|made|switched|finally|ran)\b|\bmy\s+\d+/i.test(
      clean
    )
  ) {
    return "First-Person Experiment";
  }
  if (
    /(?:\b\d+\s+(?:rules|ways|things|tips|mistakes|steps|secrets|reasons|habits|lessons)\b|^\d+\s+)/i.test(
      clean
    )
  ) {
    return "Number/List";
  }
  if (
    /\bdon'?t\b|\bnever\b|\bstop\b|\bavoid\b|\bmistakes?\b|\bruined\b|\bworst\b|\bfail(?:ed|s|ing)?\b|\bdie\b|\bburn\s*out\b/i.test(
      clean
    )
  ) {
    return "Negative Warning";
  }
  return "Curiosity Gap";
}

const CURIOSITY_BLUEPRINTS = [
  "The [Bold Adjective] [Mechanism/Story] Behind [Iconic Subject]",
  "How [Surprising Subject] Actually Works (And Why It Matters)",
  "Why [Common Assumption] Is [More Extreme Adjective] Than You Think",
  "Inside [Complex Topic]: The [Hidden Detail] Nobody Explained",
] as const;

export function buildTitleTemplate(
  title: string,
  archetype: TitleHookArchetype
): string {
  const cleaned = title.replace(/#shorts/gi, "").replace(/\s+/g, " ").trim();
  if (!cleaned) return "[Compelling Outcome] That [Unexpected Twist]";

  const parameterized = cleaned
    .replace(/\$\d[\d,.]*[kmb]?/gi, "[Budget]")
    .replace(/\b\d+(?:\.\d+)?%/g, "[%]")
    .replace(/\b(?:month|day|week|year|hour|minute|second)s?\s+\d+\b/gi, "[Timeframe]")
    .replace(/\b\d+\s+(?:months?|days?|weeks?|years?|hours?|minutes?|seconds?)\b/gi, "[Timeframe]")
    .replace(/\b\d[\d,.]*\b/g, "[N]");

  if (
    parameterized !== cleaned &&
    /\[[^\]]+\]/.test(parameterized) &&
    parameterized.length <= 84
  ) {
    return parameterized;
  }

  switch (archetype) {
    case "Versus/Comparison":
      return "[Expensive Option] vs [Budget Alternative] — Honest Result";
    case "Negative Warning":
      return "Why [Target Audience] Fail at [Goal] (Avoid [Common Mistake])";
    case "First-Person Experiment":
      return "I Tested [Strategy/Tool] for [Timeframe] — Here's What Happened";
    case "Number/List":
      return "[N] [Niche Rules/Mistakes] That Actually Changed [Outcome]";
    case "Curiosity Gap":
    default: {
      if (/^the\s+.+?\s+of\s+.+/i.test(cleaned)) {
        return "The [Bold Adjective] [Mechanism/Story] Behind [Topic]";
      }
      if (/\bthan\s+(?:i|we|you)\s+thought\b/i.test(cleaned)) {
        return "[Familiar Subject] Is [Way More Surprising] Than You Thought";
      }
      if (/^why\s+/i.test(cleaned)) {
        return "Why [Surprising Claim] Changes [Desired Outcome]";
      }
      if (/^how\s+/i.test(cleaned)) {
        return "How [Single Lever] [Achieved Specific Outcome]";
      }
      if (/^what\s+happens\b/i.test(cleaned)) {
        return "What Happens When You [Extreme Constraint]";
      }
      if (/:\s*/.test(cleaned)) {
        return "[Core Subject]: The [Hidden Breakdown] Nobody Mentions";
      }
      let hash = 0;
      for (let i = 0; i < cleaned.length; i++) {
        hash = (hash * 31 + cleaned.charCodeAt(i)) >>> 0;
      }
      return CURIOSITY_BLUEPRINTS[hash % CURIOSITY_BLUEPRINTS.length]!;
    }
  }
}

export function extractTitleFormulas(
  videos: OutlierVideo[],
  limit: number = 5
): ExtractedTitleFormula[] {
  if (videos.length === 0 || limit <= 0) return [];

  const ranked = [...videos].sort((a, b) => {
    if (b.outlierScore !== a.outlierScore) {
      return b.outlierScore - a.outlierScore;
    }
    return b.views - a.views;
  });

  const picked: ExtractedTitleFormula[] = [];
  const seenTemplates = new Set<string>();

  for (const video of ranked) {
    if (picked.length >= limit) break;
    const archetype = classifyTitleHook(video.title);
    const template = buildTitleTemplate(video.title, archetype);
    const dedupeKey = `${archetype}:${template.toLowerCase()}`;
    if (seenTemplates.has(dedupeKey)) continue;
    seenTemplates.add(dedupeKey);

    picked.push({
      id: `${video.channelId}-${video.id}`,
      archetype,
      template,
      sourceTitle: video.title,
      outlierScore: video.outlierScore,
      viewsToSubs: video.viewsToSubs,
    });
  }

  return picked;
}

const FORMULA_PREFIX_REGEX = /^[\s\u00A0]*[=+\-@\t\r]/;

export function sanitizeCsvCell(value: string | number): string {
  const raw = String(value);
  const neutralized = FORMULA_PREFIX_REGEX.test(raw) ? `'${raw}` : raw;
  const needsQuotes = /[",\n\r]/.test(neutralized);
  if (!needsQuotes) return neutralized;
  return `"${neutralized.replace(/"/g, '""')}"`;
}

export function buildOutliersCsv(videos: OutlierVideo[]): string {
  const headers = [
    "Video ID",
    "Title",
    "Channel",
    "Format",
    "Outlier Score",
    "Cold-Viral (V/S)",
    "Views",
    "Likes",
    "Comments",
    "Duration",
    "Published At",
    "URL",
  ];

  const rows = videos.map((v) => [
    sanitizeCsvCell(v.id),
    sanitizeCsvCell(v.title),
    sanitizeCsvCell(v.channelTitle),
    sanitizeCsvCell(v.format === "short" ? "Short" : "Long-form"),
    sanitizeCsvCell(`${v.outlierScore}x`),
    sanitizeCsvCell(`${v.viewsToSubs}x`),
    sanitizeCsvCell(v.views),
    sanitizeCsvCell(v.likes),
    sanitizeCsvCell(v.comments),
    sanitizeCsvCell(v.durationFormatted),
    sanitizeCsvCell(v.publishedAt),
    sanitizeCsvCell(`https://www.youtube.com/watch?v=${v.id}`),
  ]);

  return [headers.join(","), ...rows.map((r) => r.join(","))].join("\r\n");
}

// --- YouTube Data API v3 Zod Schemas & 3-Unit Pipeline ---

const channelsListSchema = z.object({
  items: z
    .array(
      z.object({
        id: z.string(),
        snippet: z.object({
          title: z.string(),
          customUrl: z.string().optional(),
          thumbnails: z
            .object({
              default: z.object({ url: z.string() }).optional(),
              medium: z.object({ url: z.string() }).optional(),
            })
            .optional(),
        }),
        contentDetails: z.object({
          relatedPlaylists: z.object({
            uploads: z.string(),
          }),
        }),
        statistics: z
          .object({
            subscriberCount: z.string().optional(),
          })
          .optional(),
      })
    )
    .default([]),
});

const playlistItemsSchema = z.object({
  items: z
    .array(
      z.object({
        contentDetails: z
          .object({
            videoId: z.string(),
          })
          .optional(),
      })
    )
    .default([]),
});

const videosListSchema = z.object({
  items: z
    .array(
      z.object({
        id: z.string(),
        snippet: z.object({
          title: z.string(),
          publishedAt: z.string(),
          channelTitle: z.string(),
          channelId: z.string(),
          thumbnails: z
            .object({
              maxres: z.object({ url: z.string() }).optional(),
              high: z.object({ url: z.string() }).optional(),
              medium: z.object({ url: z.string() }).optional(),
              default: z.object({ url: z.string() }).optional(),
            })
            .optional(),
        }),
        contentDetails: z.object({
          duration: z.string(),
        }),
        statistics: z
          .object({
            viewCount: z.string().optional(),
            likeCount: z.string().optional(),
            commentCount: z.string().optional(),
          })
          .optional(),
      })
    )
    .default([]),
});

async function fetchYouTubeJson<T>(
  url: URL,
  schema: z.ZodType<T, z.ZodTypeDef, unknown>
): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url.toString(), {
      signal: AbortSignal.timeout(8000),
      cache: "no-store",
    });
  } catch (err) {
    if (err instanceof Error && err.name === "TimeoutError") {
      throw new YouTubeApiError(
        "UPSTREAM_TIMEOUT",
        "YouTube took too long to respond. Please try again in a moment.",
        504
      );
    }
    throw new YouTubeApiError(
      "UPSTREAM_NETWORK_ERROR",
      "Could not reach YouTube Data API. Check your connection and retry.",
      502
    );
  }

  if (response.status === 403) {
    throw new YouTubeApiError(
      "YOUTUBE_QUOTA_OR_FORBIDDEN",
      "YouTube API quota limit reached or API key rejected (403). Try again later or inspect cached results.",
      403
    );
  }

  if (response.status === 429) {
    throw new YouTubeApiError(
      "YOUTUBE_RATE_LIMITED",
      "YouTube temporarily rate-limited requests (429). Wait a minute and retry.",
      429
    );
  }

  if (!response.ok) {
    throw new YouTubeApiError(
      "UPSTREAM_ERROR",
      `YouTube API returned an unexpected status (${response.status}).`,
      502
    );
  }

  let rawJson: unknown;
  try {
    rawJson = await response.json();
  } catch {
    throw new YouTubeApiError(
      "INVALID_UPSTREAM_PAYLOAD",
      "Received malformed JSON from YouTube Data API.",
      502
    );
  }
  const parsed = schema.safeParse(rawJson);
  if (!parsed.success) {
    throw new YouTubeApiError(
      "INVALID_UPSTREAM_PAYLOAD",
      "Received an unexpected response shape from YouTube API.",
      502
    );
  }
  return parsed.data;
}

export async function fetchChannelOutliers(
  lookup: ChannelLookup,
  apiKey: string
): Promise<OutlierChannelResult> {
  // Unit 1: channels.list (1 unit)
  const channelsUrl = new URL("https://www.googleapis.com/youtube/v3/channels");
  channelsUrl.searchParams.set("part", "snippet,contentDetails,statistics");
  channelsUrl.searchParams.set(
    lookup.kind === "handle" ? "forHandle" : "id",
    lookup.value
  );
  channelsUrl.searchParams.set("key", apiKey);

  const channelsData = await fetchYouTubeJson(channelsUrl, channelsListSchema);
  const channel = channelsData.items[0];
  if (!channel) {
    throw new YouTubeApiError(
      "CHANNEL_NOT_FOUND",
      `No YouTube channel found for "${lookup.value}".`,
      404
    );
  }

  const uploadsPlaylistId = channel.contentDetails.relatedPlaylists.uploads;
  const channelAvatarUrl =
    channel.snippet.thumbnails?.medium?.url ??
    channel.snippet.thumbnails?.default?.url ??
    null;

  // Unit 2: playlistItems.list max 50 (1 unit)
  const playlistUrl = new URL(
    "https://www.googleapis.com/youtube/v3/playlistItems"
  );
  playlistUrl.searchParams.set("part", "contentDetails");
  playlistUrl.searchParams.set("playlistId", uploadsPlaylistId);
  playlistUrl.searchParams.set("maxResults", "50");
  playlistUrl.searchParams.set("key", apiKey);

  const playlistData = await fetchYouTubeJson(playlistUrl, playlistItemsSchema);
  const videoIds = Array.from(
    new Set(
      playlistData.items
        .map((item) => item.contentDetails?.videoId)
        .filter((id): id is string => Boolean(id))
    )
  ).slice(0, 50);

  if (videoIds.length === 0) {
    return {
      channelId: channel.id,
      channelTitle: channel.snippet.title,
      channelHandle: channel.snippet.customUrl ?? null,
      channelAvatarUrl,
      subscriberCount: Number(channel.statistics?.subscriberCount ?? 0) || 0,
      longFormMedianViews: 0,
      shortsMedianViews: 0,
      videos: [],
      isDemo: false,
      cached: false,
      fetchedAt: new Date().toISOString(),
    };
  }

  // Unit 3: videos.list batched up to 50 IDs (1 unit)
  const videosUrl = new URL("https://www.googleapis.com/youtube/v3/videos");
  videosUrl.searchParams.set("part", "snippet,contentDetails,statistics");
  videosUrl.searchParams.set("id", videoIds.join(","));
  videosUrl.searchParams.set("key", apiKey);

  const videosData = await fetchYouTubeJson(videosUrl, videosListSchema);
  const rawVideos: RawYouTubeVideo[] = videosData.items.map((item) => {
    const durationSeconds = parseIsoDuration(item.contentDetails.duration);
    const views = Number(item.statistics?.viewCount ?? 0) || 0;
    const likes = Number(item.statistics?.likeCount ?? 0) || 0;
    const comments = Number(item.statistics?.commentCount ?? 0) || 0;
    const thumbnailUrl =
      item.snippet.thumbnails?.maxres?.url ??
      item.snippet.thumbnails?.high?.url ??
      item.snippet.thumbnails?.medium?.url ??
      item.snippet.thumbnails?.default?.url ??
      `https://i.ytimg.com/vi/${item.id}/hqdefault.jpg`;

    return {
      id: item.id,
      title: item.snippet.title,
      publishedAt: item.snippet.publishedAt,
      thumbnailUrl,
      durationSeconds,
      durationFormatted: formatDuration(durationSeconds),
      format: classifyFormat(durationSeconds),
      views,
      likes,
      comments,
      channelTitle: item.snippet.channelTitle,
      channelId: item.snippet.channelId,
      channelAvatarUrl,
    };
  });

  const subscriberCount = Number(channel.statistics?.subscriberCount ?? 0) || 0;
  const { longFormMedianViews, shortsMedianViews, scored } =
    scoreChannelVideos(rawVideos, subscriberCount);

  return {
    channelId: channel.id,
    channelTitle: channel.snippet.title,
    channelHandle: channel.snippet.customUrl ?? null,
    channelAvatarUrl,
    subscriberCount,
    longFormMedianViews,
    shortsMedianViews,
    videos: scored,
    isDemo: false,
    cached: false,
    fetchedAt: new Date().toISOString(),
  };
}

// --- Realistic Demo Mode Dataset (used when YOUTUBE_API_KEY is unset) ---

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function makeDemoThumb(bg: string, accent: string, label: string, metric: string): string {
  const safeLabel = escapeXml(label);
  const safeMetric = escapeXml(metric);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720">
    <rect width="1280" height="720" fill="${bg}" />
    <rect x="56" y="56" width="1168" height="608" rx="24" fill="none" stroke="${accent}" stroke-opacity="0.35" stroke-width="3" />
    <text x="104" y="300" font-family="system-ui, -apple-system, sans-serif" font-size="78" font-weight="900" fill="#FAFAFA">${safeLabel}</text>
    <text x="104" y="400" font-family="system-ui, -apple-system, sans-serif" font-size="44" font-weight="700" fill="${accent}">${safeMetric}</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export function getDemoOutliersResult(
  lookup: ChannelLookup
): OutlierChannelResult {
  const cleanLabel =
    lookup.kind === "handle"
      ? lookup.value
      : `@demo-${lookup.value.slice(-6).toLowerCase()}`;
  const channelTitle =
    lookup.kind === "handle"
      ? lookup.value.replace(/^@/, "")
      : `Channel ${lookup.value.slice(0, 8)}`;

  const now = Date.now();
  const dayMs = 24 * 60 * 60 * 1000;

  const rawSamples: Omit<RawYouTubeVideo, "durationFormatted" | "format" | "channelTitle" | "channelId" | "channelAvatarUrl">[] = [
    {
      id: "demo-vid-1",
      title: "Why 90% of Solo Creators Burn Out Before Month 6",
      publishedAt: new Date(now - 9 * dayMs).toISOString(),
      thumbnailUrl: makeDemoThumb("#141418", "#F43F5E", "MONTH 6", "11.4x Breakout"),
      durationSeconds: 862,
      views: 1140000,
      likes: 61200,
      comments: 3840,
    },
    {
      id: "demo-vid-2",
      title: "I Rebuilt My Entire Desk Setup For Under $300",
      publishedAt: new Date(now - 22 * dayMs).toISOString(),
      thumbnailUrl: makeDemoThumb("#10171D", "#38BDF8", "UNDER $300", "5.8x Outlier"),
      durationSeconds: 695,
      views: 580000,
      likes: 29400,
      comments: 1410,
    },
    {
      id: "demo-vid-3",
      title: "The 15-Second Hook Rule Top Channels Hide",
      publishedAt: new Date(now - 45 * dayMs).toISOString(),
      thumbnailUrl: makeDemoThumb("#181512", "#F59E0B", "15 SEC HOOK", "2.9x Outlier"),
      durationSeconds: 740,
      views: 290000,
      likes: 15200,
      comments: 820,
    },
    {
      id: "demo-vid-4",
      title: "Weekly Studio Q&A: Camera Settings & Audio Chain",
      publishedAt: new Date(now - 64 * dayMs).toISOString(),
      thumbnailUrl: makeDemoThumb("#151518", "#A1A1AA", "STUDIO Q&A", "1.0x Baseline"),
      durationSeconds: 910,
      views: 100000,
      likes: 4100,
      comments: 310,
    },
    {
      id: "demo-vid-5",
      title: "Honest Review of Budget Mic Arms After 1 Year",
      publishedAt: new Date(now - 110 * dayMs).toISOString(),
      thumbnailUrl: makeDemoThumb("#141715", "#34D399", "1 YEAR LATER", "0.85x Baseline"),
      durationSeconds: 540,
      views: 85000,
      likes: 3400,
      comments: 215,
    },
    {
      id: "demo-vid-6",
      title: "Color Grading Log Footage in 5 Minutes",
      publishedAt: new Date(now - 140 * dayMs).toISOString(),
      thumbnailUrl: makeDemoThumb("#15161A", "#A1A1AA", "COLOR GRADE", "0.95x Baseline"),
      durationSeconds: 485,
      views: 95000,
      likes: 3800,
      comments: 240,
    },
    {
      id: "demo-vid-7",
      title: "My Full Notion Video Production Checklist",
      publishedAt: new Date(now - 190 * dayMs).toISOString(),
      thumbnailUrl: makeDemoThumb("#161518", "#A1A1AA", "CHECKLIST", "0.90x Baseline"),
      durationSeconds: 615,
      views: 90000,
      likes: 3600,
      comments: 195,
    },
    {
      id: "demo-short-1",
      title: "Fix muddy voiceovers in 10 seconds #shorts",
      publishedAt: new Date(now - 6 * dayMs).toISOString(),
      thumbnailUrl: makeDemoThumb("#1A1118", "#FB7185", "10 SEC FIX", "6.2x Short"),
      durationSeconds: 42,
      views: 620000,
      likes: 41000,
      comments: 920,
    },
    {
      id: "demo-short-2",
      title: "This 1 lighting angle changes everything #shorts",
      publishedAt: new Date(now - 18 * dayMs).toISOString(),
      thumbnailUrl: makeDemoThumb("#11171A", "#22D3EE", "KEY ANGLE", "1.0x Short"),
      durationSeconds: 55,
      views: 100000,
      likes: 6200,
      comments: 145,
    },
    {
      id: "demo-short-3",
      title: "Stop using this font on mobile thumbnails #shorts",
      publishedAt: new Date(now - 38 * dayMs).toISOString(),
      thumbnailUrl: makeDemoThumb("#191711", "#FBBF24", "MOBILE FONT", "0.8x Short"),
      durationSeconds: 34,
      views: 80000,
      likes: 4800,
      comments: 110,
    },
  ];

  const rawVideos: RawYouTubeVideo[] = rawSamples.map((sample) => ({
    ...sample,
    durationFormatted: formatDuration(sample.durationSeconds),
    format: classifyFormat(sample.durationSeconds),
    channelTitle,
    channelId: lookup.kind === "id" ? lookup.value : `UC_DEMO_${channelTitle}`,
    channelAvatarUrl: null,
  }));

  const demoSubscriberCount = 284000;
  const { longFormMedianViews, shortsMedianViews, scored } =
    scoreChannelVideos(rawVideos, demoSubscriberCount);

  return {
    channelId: lookup.kind === "id" ? lookup.value : `UC_DEMO_${channelTitle}`,
    channelTitle,
    channelHandle: cleanLabel,
    channelAvatarUrl: null,
    subscriberCount: demoSubscriberCount,
    longFormMedianViews,
    shortsMedianViews,
    videos: scored,
    isDemo: true,
    cached: false,
    fetchedAt: new Date().toISOString(),
  };
}

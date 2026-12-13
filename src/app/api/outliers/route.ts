import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getProSecrets, PRO_COOKIE_NAME, verifyProToken } from "@/lib/pro-auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import {
  fetchChannelOutliers,
  getDemoOutliersResult,
  parseChannelInput,
  YouTubeApiError,
  type ChannelLookup,
  type OutlierChannelResult,
} from "@/lib/youtube";

export const dynamic = "force-dynamic";

const FREE_CHANNEL_LIMIT = 3;
const PRO_CHANNEL_LIMIT = 25;
const CACHE_TTL_MS = 6 * 60 * 60 * 1000; // 6 hours
const MAX_CACHE_ENTRIES = 250;

const channelCache = new Map<
  string,
  { data: OutlierChannelResult; expiresAt: number }
>();

function setChannelCache(
  key: string,
  data: OutlierChannelResult,
  now: number
): void {
  if (channelCache.size >= MAX_CACHE_ENTRIES) {
    for (const [k, entry] of channelCache) {
      if (entry.expiresAt <= now) {
        channelCache.delete(k);
      }
    }
    while (channelCache.size >= MAX_CACHE_ENTRIES) {
      const oldestKey = channelCache.keys().next().value;
      if (!oldestKey) break;
      channelCache.delete(oldestKey);
    }
  }
  channelCache.set(key, {
    data,
    expiresAt: now + CACHE_TTL_MS,
  });
}

const outliersRequestSchema = z
  .object({
    channels: z
      .array(z.string().trim().min(1, "Channel input cannot be empty.").max(200))
      .min(1, "Enter at least one channel.")
      .max(PRO_CHANNEL_LIMIT, `You can scan up to ${PRO_CHANNEL_LIMIT} channels at once.`),
  })
  .strict();

function apiError(code: string, message: string, status: number, headers?: HeadersInit) {
  return NextResponse.json(
    { error: { code, message } },
    { status, headers }
  );
}

async function isRequestPro(): Promise<boolean> {
  const { cookieSecret } = getProSecrets();
  if (!cookieSecret) return false;

  const cookieStore = await cookies();
  const token = cookieStore.get(PRO_COOKIE_NAME)?.value;
  if (!token) return false;

  return verifyProToken(token, cookieSecret).valid;
}

export async function POST(request: NextRequest) {
  const ip = getClientIp(request.headers);
  const rateLimit = checkRateLimit(`outliers:${ip}`, 20, 10 * 60 * 1000);
  if (!rateLimit.allowed) {
    return apiError(
      "RATE_LIMITED",
      `Too many scans right now. Please wait ${rateLimit.retryAfterSec}s and try again.`,
      429,
      { "Retry-After": String(rateLimit.retryAfterSec) }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiError("INVALID_JSON", "Invalid JSON request body.", 400);
  }

  const parsedBody = outliersRequestSchema.safeParse(body);
  if (!parsedBody.success) {
    return apiError(
      "VALIDATION_ERROR",
      parsedBody.error.issues[0]?.message ?? "Invalid channel request.",
      400
    );
  }

  const isPro = await isRequestPro();
  if (!isPro && parsedBody.data.channels.length > FREE_CHANNEL_LIMIT) {
    return apiError(
      "PRO_REQUIRED",
      `Free scans support up to ${FREE_CHANNEL_LIMIT} channels at once. Upgrade to Pro to scan up to ${PRO_CHANNEL_LIMIT} watchlist channels.`,
      403
    );
  }

  // Parse & deduplicate channels before touching cache or quota
  const uniqueLookups: ChannelLookup[] = [];
  const seenKeys = new Set<string>();

  for (const rawChannel of parsedBody.data.channels) {
    const parsedChannel = parseChannelInput(rawChannel);
    if (!parsedChannel.ok) {
      return apiError(parsedChannel.code, parsedChannel.message, 422);
    }
    if (!seenKeys.has(parsedChannel.lookup.cacheKey)) {
      seenKeys.add(parsedChannel.lookup.cacheKey);
      uniqueLookups.push(parsedChannel.lookup);
    }
  }

  const apiKey = process.env.YOUTUBE_API_KEY?.trim() || null;
  const isDemo = !apiKey;
  const now = Date.now();
  const results: OutlierChannelResult[] = [];

  try {
    for (const lookup of uniqueLookups) {
      const fullCacheKey = `${isDemo ? "demo" : "live"}:${lookup.cacheKey}`;
      const cached = channelCache.get(fullCacheKey);
      if (cached && cached.expiresAt > now) {
        results.push({ ...cached.data, cached: true });
        continue;
      }

      const fresh = isDemo
        ? getDemoOutliersResult(lookup)
        : await fetchChannelOutliers(lookup, apiKey);

      setChannelCache(fullCacheKey, fresh, now);
      results.push(fresh);
    }

    return NextResponse.json(
      {
        results,
        isDemo,
        channelsScanned: results.length,
      },
      {
        status: 200,
        headers: { "Cache-Control": "no-store" },
      }
    );
  } catch (err) {
    if (err instanceof YouTubeApiError) {
      return apiError(err.code, err.message, err.status);
    }
    return apiError(
      "INTERNAL_ERROR",
      "Something went wrong while fetching outlier data. Please try again.",
      500
    );
  }
}

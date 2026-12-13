import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { parseAllowedImageUrl } from "@/lib/image-proxy";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED_MIME_PREFIXES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
];

const querySchema = z.object({
  url: z.string().trim().min(1).max(2048),
});

export async function GET(request: NextRequest) {
  const ip = getClientIp(request.headers);
  const rateLimit = checkRateLimit(`imgproxy:${ip}`, 120, 60 * 1000);
  if (!rateLimit.allowed) {
    return NextResponse.json(
      { error: { code: "RATE_LIMITED", message: "Too many image requests." } },
      {
        status: 429,
        headers: { "Retry-After": String(rateLimit.retryAfterSec) },
      }
    );
  }

  const parsedQuery = querySchema.safeParse({
    url: request.nextUrl.searchParams.get("url") ?? "",
  });
  if (!parsedQuery.success) {
    return NextResponse.json(
      { error: { code: "INVALID_QUERY", message: "Missing or invalid url parameter." } },
      { status: 400 }
    );
  }

  const allowed = parseAllowedImageUrl(parsedQuery.data.url);
  if (!allowed.ok) {
    return NextResponse.json(
      { error: { code: "FORBIDDEN_IMAGE_URL", message: allowed.error } },
      { status: 400 }
    );
  }

  let upstream: Response;
  try {
    upstream = await fetch(allowed.url.toString(), {
      redirect: "error",
      signal: AbortSignal.timeout(6000),
    });
  } catch (err) {
    const isTimeout = err instanceof Error && err.name === "TimeoutError";
    return NextResponse.json(
      {
        error: {
          code: isTimeout ? "UPSTREAM_TIMEOUT" : "UPSTREAM_FETCH_FAILED",
          message: "Could not load YouTube thumbnail image.",
        },
      },
      { status: isTimeout ? 504 : 502 }
    );
  }

  if (!upstream.ok) {
    return NextResponse.json(
      {
        error: {
          code: "UPSTREAM_STATUS",
          message: `Thumbnail host returned ${upstream.status}.`,
        },
      },
      { status: upstream.status === 404 ? 404 : 502 }
    );
  }

  const rawContentType = upstream.headers.get("content-type")?.toLowerCase() ?? "";
  const contentType = rawContentType.split(";")[0]?.trim() ?? "";
  if (!ALLOWED_MIME_PREFIXES.includes(contentType)) {
    return NextResponse.json(
      {
        error: {
          code: "INVALID_CONTENT_TYPE",
          message: "Upstream response was not a supported image.",
        },
      },
      { status: 415 }
    );
  }

  const declaredLength = Number(upstream.headers.get("content-length") ?? 0);
  if (Number.isFinite(declaredLength) && declaredLength > MAX_IMAGE_BYTES) {
    return NextResponse.json(
      { error: { code: "IMAGE_TOO_LARGE", message: "Image exceeds 5 MB limit." } },
      { status: 413 }
    );
  }

  const bytes = await upstream.arrayBuffer();
  if (bytes.byteLength > MAX_IMAGE_BYTES) {
    return NextResponse.json(
      { error: { code: "IMAGE_TOO_LARGE", message: "Image exceeds 5 MB limit." } },
      { status: 413 }
    );
  }

  return new NextResponse(bytes, {
    status: 200,
    headers: {
      "Content-Type": contentType,
      "Cache-Control": "public, max-age=86400, s-maxage=86400",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; sandbox",
    },
  });
}

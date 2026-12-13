interface Bucket {
  count: number;
  resetAt: number;
}

const MAX_BUCKETS = 2000;
const buckets = new Map<string, Bucket>();

function pruneBuckets(nowMs: number): void {
  if (buckets.size < MAX_BUCKETS) return;
  for (const [k, bucket] of buckets) {
    if (bucket.resetAt <= nowMs) {
      buckets.delete(k);
    }
  }
  while (buckets.size >= MAX_BUCKETS) {
    const oldestKey = buckets.keys().next().value;
    if (!oldestKey) break;
    buckets.delete(oldestKey);
  }
}

export function checkRateLimit(
  key: string,
  maxRequests: number,
  windowMs: number,
  nowMs: number = Date.now()
): { allowed: true; remaining: number } | { allowed: false; retryAfterSec: number } {
  const existing = buckets.get(key);

  if (!existing || existing.resetAt <= nowMs) {
    if (!existing) {
      pruneBuckets(nowMs);
    }
    buckets.set(key, { count: 1, resetAt: nowMs + windowMs });
    return { allowed: true, remaining: Math.max(0, maxRequests - 1) };
  }

  if (existing.count >= maxRequests) {
    const retryAfterSec = Math.max(1, Math.ceil((existing.resetAt - nowMs) / 1000));
    return { allowed: false, retryAfterSec };
  }

  existing.count += 1;
  return { allowed: true, remaining: Math.max(0, maxRequests - existing.count) };
}

export function getClientIp(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = headers.get("x-real-ip")?.trim();
  return realIp || "unknown";
}

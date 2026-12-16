import { describe, expect, it } from "vitest";
import {
  filterAndSortOutliers,
  formatCompactNumber,
  formatOutlierMultiplier,
  formatRelativeDate,
  getOutlierTier,
  outlierToNeighborVideo,
  toProxiedImageUrl,
} from "../outliers-ui";
import type { OutlierVideo } from "../youtube";

function makeVideo(overrides: Partial<OutlierVideo>): OutlierVideo {
  return {
    id: "vid-1",
    title: "Sample Outlier Video",
    publishedAt: "2026-12-01T12:00:00.000Z",
    thumbnailUrl: "https://i.ytimg.com/vi/abc123/maxresdefault.jpg",
    durationSeconds: 620,
    durationFormatted: "10:20",
    format: "long",
    views: 500_000,
    likes: 20_000,
    comments: 1_000,
    channelTitle: "Creator Studio",
    channelId: "UC1234567890123456789012",
    channelAvatarUrl: "https://yt3.ggpht.com/ytc/avatar=s176",
    outlierScore: 5.0,
    viewsToSubs: 2.5,
    ...overrides,
  };
}

describe("outliers-ui formatting and tiers", () => {
  it("formats compact view counts and multipliers cleanly", () => {
    expect(formatCompactNumber(0)).toBe("0");
    expect(formatCompactNumber(-10)).toBe("0");
    expect(formatCompactNumber(950)).toBe("950");
    expect(formatCompactNumber(12_400)).toBe("12.4K");
    expect(formatCompactNumber(1_140_000)).toBe("1.1M");
    expect(formatOutlierMultiplier(11.42)).toBe("11.4x");
    expect(formatOutlierMultiplier(0)).toBe("0.0x");
    expect(formatOutlierMultiplier(124.8)).toBe("125x");
  });

  it("classifies outlier tiers consistently", () => {
    expect(getOutlierTier(1.9)).toBe("baseline");
    expect(getOutlierTier(2.0)).toBe("solid");
    expect(getOutlierTier(5.0)).toBe("strong");
    expect(getOutlierTier(10.0)).toBe("breakout");
  });

  it("formats relative dates cleanly", () => {
    const now = Date.parse("2026-12-13T12:00:00.000Z");
    expect(formatRelativeDate("2026-12-10T12:00:00.000Z", now)).toBe("3 days ago");
    expect(formatRelativeDate("2026-11-29T12:00:00.000Z", now)).toBe("2 weeks ago");
    expect(formatRelativeDate("bad-date", now)).toBe("Recently");
  });
});

describe("toProxiedImageUrl and Feed Tester bridge", () => {
  it("proxies allowlisted YouTube CDN URLs and passes through data URLs", () => {
    const ytThumb = "https://i.ytimg.com/vi/abc/hqdefault.jpg";
    expect(toProxiedImageUrl(ytThumb)).toBe(
      `/api/image-proxy?url=${encodeURIComponent(ytThumb)}`
    );

    const demoData = "data:image/svg+xml;charset=utf-8,%3Csvg%3E%3C/svg%3E";
    expect(toProxiedImageUrl(demoData)).toBe(demoData);

    // Rejects untrusted hosts
    expect(toProxiedImageUrl("https://evil.example.com/a.jpg")).toBeNull();
  });

  it("converts an OutlierVideo into a CORS-safe NeighborVideo", () => {
    const now = Date.parse("2026-12-13T12:00:00.000Z");
    const neighbor = outlierToNeighborVideo(makeVideo({ outlierScore: 11.4 }), now);
    expect(neighbor.isCompetitor).toBe(true);
    expect(neighbor.outlierScore).toBe(11.4);
    expect(neighbor.thumbnailUrl).toContain("/api/image-proxy?url=");
    expect(neighbor.avatarUrl).toContain("/api/image-proxy?url=");
    expect(neighbor.viewsText).toBe("500K views");
    expect(neighbor.publishedText).toBe("1 week ago");
  });
});

describe("filterAndSortOutliers", () => {
  it("filters by format, min outlier score, and timeframe then sorts properly", () => {
    const now = Date.parse("2026-12-13T12:00:00.000Z");
    const videos: OutlierVideo[] = [
      makeVideo({
        id: "old-long-12x",
        format: "long",
        outlierScore: 12,
        views: 900_000,
        publishedAt: "2025-01-01T00:00:00.000Z",
      }),
      makeVideo({
        id: "recent-long-6x",
        format: "long",
        outlierScore: 6,
        views: 600_000,
        publishedAt: "2026-12-01T00:00:00.000Z",
      }),
      makeVideo({
        id: "recent-short-9x",
        format: "short",
        outlierScore: 9,
        views: 1_200_000,
        publishedAt: "2026-12-10T00:00:00.000Z",
      }),
      makeVideo({
        id: "recent-long-1x",
        format: "long",
        outlierScore: 1.5,
        views: 120_000,
        publishedAt: "2026-12-11T00:00:00.000Z",
      }),
    ];

    const recentLong = filterAndSortOutliers(
      videos,
      { format: "long", minOutlier: 2, timeframe: "30d", sort: "score" },
      now
    );
    expect(recentLong.map((v) => v.id)).toEqual(["recent-long-6x"]);

    const allHighOutliersByViews = filterAndSortOutliers(
      videos,
      { format: "all", minOutlier: 5, timeframe: "all", sort: "views" },
      now
    );
    expect(allHighOutliersByViews.map((v) => v.id)).toEqual([
      "recent-short-9x",
      "old-long-12x",
      "recent-long-6x",
    ]);
  });

  it("sorts descending by viewsToSubs (Cold-Viral V/S ratio)", () => {
    const videos: OutlierVideo[] = [
      makeVideo({ id: "low-vs", outlierScore: 8, viewsToSubs: 1.4 }),
      makeVideo({ id: "top-vs", outlierScore: 5, viewsToSubs: 6.2 }),
      makeVideo({ id: "mid-vs", outlierScore: 10, viewsToSubs: 3.5 }),
    ];

    const sorted = filterAndSortOutliers(videos, {
      format: "all",
      minOutlier: 2,
      timeframe: "all",
      sort: "viewsToSubs",
    });

    expect(sorted.map((v) => v.id)).toEqual(["top-vs", "mid-vs", "low-vs"]);
  });
});

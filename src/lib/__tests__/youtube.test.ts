import { describe, expect, it } from "vitest";
import {
  buildOutliersCsv,
  buildTitleTemplate,
  classifyFormat,
  classifyTitleHook,
  computeMedian,
  computeViewsToSubs,
  extractTitleFormulas,
  formatDuration,
  getDemoOutliersResult,
  parseChannelInput,
  parseIsoDuration,
  sanitizeCsvCell,
  scoreChannelVideos,
  type OutlierVideo,
  type RawYouTubeVideo,
} from "@/lib/youtube";

describe("parseIsoDuration & formatDuration", () => {
  it("parses ISO-8601 YouTube durations accurately", () => {
    expect(parseIsoDuration("PT45S")).toBe(45);
    expect(parseIsoDuration("PT1M")).toBe(60);
    expect(parseIsoDuration("PT12M5S")).toBe(725);
    expect(parseIsoDuration("PT1H2M30S")).toBe(3750);
    expect(parseIsoDuration("P1DT2H0M5S")).toBe(93605);
  });

  it("returns 0 for malformed ISO duration strings", () => {
    expect(parseIsoDuration("")).toBe(0);
    expect(parseIsoDuration("PT")).toBe(0);
    expect(parseIsoDuration("invalid")).toBe(0);
  });

  it("formats durations cleanly with M:SS or H:MM:SS", () => {
    expect(formatDuration(45)).toBe("0:45");
    expect(formatDuration(725)).toBe("12:05");
    expect(formatDuration(3750)).toBe("1:02:30");
    expect(formatDuration(-5)).toBe("0:00");
  });
});

describe("classifyFormat", () => {
  it("classifies <= 60s as short and > 60s as long", () => {
    expect(classifyFormat(0)).toBe("short");
    expect(classifyFormat(59)).toBe("short");
    expect(classifyFormat(60)).toBe("short");
    expect(classifyFormat(61)).toBe("long");
    expect(classifyFormat(900)).toBe("long");
  });
});

describe("computeMedian & scoreChannelVideos", () => {
  it("computes exact odd/even medians and handles empty arrays", () => {
    expect(computeMedian([])).toBe(0);
    expect(computeMedian([100])).toBe(100);
    expect(computeMedian([300, 100, 200])).toBe(200);
    expect(computeMedian([100, 200, 300, 9000])).toBe(250);
  });

  it("scores Long-form and Shorts against separate format medians and guards 0", () => {
    const videos: RawYouTubeVideo[] = [
      {
        id: "l1",
        title: "Long 1",
        publishedAt: "2026-01-01T00:00:00Z",
        thumbnailUrl: "https://i.ytimg.com/vi/l1/hqdefault.jpg",
        durationSeconds: 600,
        durationFormatted: "10:00",
        format: "long",
        views: 1000,
        likes: 50,
        comments: 5,
        channelTitle: "Test",
        channelId: "UC1234567890123456789012",
        channelAvatarUrl: null,
      },
      {
        id: "l2",
        title: "Long 2",
        publishedAt: "2026-01-02T00:00:00Z",
        thumbnailUrl: "https://i.ytimg.com/vi/l2/hqdefault.jpg",
        durationSeconds: 700,
        durationFormatted: "11:40",
        format: "long",
        views: 5000,
        likes: 200,
        comments: 20,
        channelTitle: "Test",
        channelId: "UC1234567890123456789012",
        channelAvatarUrl: null,
      },
      {
        id: "l3",
        title: "Long 3",
        publishedAt: "2026-01-03T00:00:00Z",
        thumbnailUrl: "https://i.ytimg.com/vi/l3/hqdefault.jpg",
        durationSeconds: 800,
        durationFormatted: "13:20",
        format: "long",
        views: 1000,
        likes: 60,
        comments: 4,
        channelTitle: "Test",
        channelId: "UC1234567890123456789012",
        channelAvatarUrl: null,
      },
      {
        id: "s1",
        title: "Short 1",
        publishedAt: "2026-01-04T00:00:00Z",
        thumbnailUrl: "https://i.ytimg.com/vi/s1/hqdefault.jpg",
        durationSeconds: 40,
        durationFormatted: "0:40",
        format: "short",
        views: 50000,
        likes: 3000,
        comments: 100,
        channelTitle: "Test",
        channelId: "UC1234567890123456789012",
        channelAvatarUrl: null,
      },
      {
        id: "s2",
        title: "Short 2",
        publishedAt: "2026-01-05T00:00:00Z",
        thumbnailUrl: "https://i.ytimg.com/vi/s2/hqdefault.jpg",
        durationSeconds: 45,
        durationFormatted: "0:45",
        format: "short",
        views: 10000,
        likes: 500,
        comments: 20,
        channelTitle: "Test",
        channelId: "UC1234567890123456789012",
        channelAvatarUrl: null,
      },
      {
        id: "s3",
        title: "Short 3",
        publishedAt: "2026-01-06T00:00:00Z",
        thumbnailUrl: "https://i.ytimg.com/vi/s3/hqdefault.jpg",
        durationSeconds: 50,
        durationFormatted: "0:50",
        format: "short",
        views: 10000,
        likes: 400,
        comments: 15,
        channelTitle: "Test",
        channelId: "UC1234567890123456789012",
        channelAvatarUrl: null,
      },
    ];

    const result = scoreChannelVideos(videos, 2000);
    expect(result.longFormMedianViews).toBe(1000);
    expect(result.shortsMedianViews).toBe(10000);
    expect(result.scored.find((v) => v.id === "l2")?.outlierScore).toBe(5);
    expect(result.scored.find((v) => v.id === "l2")?.viewsToSubs).toBe(2.5);
    expect(result.scored.find((v) => v.id === "s1")?.outlierScore).toBe(5);
    expect(result.scored.find((v) => v.id === "s1")?.viewsToSubs).toBe(25);
    expect(computeViewsToSubs(5000, 0)).toBe(0);
    expect(computeViewsToSubs(5000, -100)).toBe(0);
  });

  it("guards against zero median views without returning NaN or Infinity", () => {
    const zeroVid: RawYouTubeVideo = {
      id: "z1",
      title: "Zero",
      publishedAt: "2026-01-01T00:00:00Z",
      thumbnailUrl: "https://i.ytimg.com/vi/z1/hqdefault.jpg",
      durationSeconds: 120,
      durationFormatted: "2:00",
      format: "long",
      views: 0,
      likes: 0,
      comments: 0,
      channelTitle: "Test",
      channelId: "UC1234567890123456789012",
      channelAvatarUrl: null,
    };
    const result = scoreChannelVideos([zeroVid]);
    expect(result.longFormMedianViews).toBe(0);
    expect(result.scored[0]?.outlierScore).toBe(0);
  });
});

describe("parseChannelInput", () => {
  it("parses @handles, UC... channel IDs, and youtube.com URLs", () => {
    const h = parseChannelInput("@MKBHD");
    expect(h.ok).toBe(true);
    if (h.ok) {
      expect(h.lookup).toEqual({
        kind: "handle",
        value: "@MKBHD",
        cacheKey: "handle:@mkbhd",
      });
    }

    const id = parseChannelInput("UCBJycsmduvYEL83R_U4JriQ");
    expect(id.ok).toBe(true);
    if (id.ok) {
      expect(id.lookup.kind).toBe("id");
    }

    const urlHandle = parseChannelInput("https://www.youtube.com/@veritasium/videos");
    expect(urlHandle.ok).toBe(true);
    if (urlHandle.ok) {
      expect(urlHandle.lookup.value).toBe("@veritasium");
    }

    const urlId = parseChannelInput("https://youtube.com/channel/UCBJycsmduvYEL83R_U4JriQ");
    expect(urlId.ok).toBe(true);
    if (urlId.ok) {
      expect(urlId.lookup.value).toBe("UCBJycsmduvYEL83R_U4JriQ");
    }
  });

  it("rejects legacy /c/ and /user/ URLs with a clear error", () => {
    const legacyC = parseChannelInput("https://www.youtube.com/c/linustechtips");
    expect(legacyC.ok).toBe(false);
    if (!legacyC.ok) {
      expect(legacyC.code).toBe("LEGACY_URL_UNSUPPORTED");
    }

    const legacyUser = parseChannelInput("https://youtube.com/user/marquesbrownlee");
    expect(legacyUser.ok).toBe(false);
    if (!legacyUser.ok) {
      expect(legacyUser.code).toBe("LEGACY_URL_UNSUPPORTED");
    }
  });
});

describe("sanitizeCsvCell & buildOutliersCsv", () => {
  it("neutralizes spreadsheet formula prefixes (=, +, -, @, tab, cr) including leading whitespace", () => {
    expect(sanitizeCsvCell("=CMD()")).toBe("'=CMD()");
    expect(sanitizeCsvCell("  =CMD()")).toBe("'  =CMD()");
    expect(sanitizeCsvCell("+123")).toBe("'+123");
    expect(sanitizeCsvCell("-SUM(A1)")).toBe("'-SUM(A1)");
    expect(sanitizeCsvCell("@handle")).toBe("'@handle");
    expect(sanitizeCsvCell("\t=1+1")).toBe("'\t=1+1");
  });

  it("escapes quotes and commas per RFC-4180", () => {
    const sample: OutlierVideo = {
      id: "abc",
      title: '=HYPERLINK("http://evil.com","Click, Here")',
      publishedAt: "2026-01-01T00:00:00Z",
      thumbnailUrl: "https://i.ytimg.com/vi/abc/hqdefault.jpg",
      durationSeconds: 300,
      durationFormatted: "5:00",
      format: "long",
      views: 50000,
      likes: 1000,
      comments: 50,
      outlierScore: 5.2,
      viewsToSubs: 3.1,
      channelTitle: "@Creator",
      channelId: "UC1234567890123456789012",
      channelAvatarUrl: null,
    };

    const csv = buildOutliersCsv([sample]);
    expect(csv).toContain("Cold-Viral (V/S)");
    expect(csv).toContain("3.1x");
    expect(csv).toContain("\"'=HYPERLINK(\"\"http://evil.com\"\",\"\"Click, Here\"\")\"");
    expect(csv).toContain("'@Creator");
  });
});

describe("classifyTitleHook & extractTitleFormulas", () => {
  it("classifies proven hook archetypes and builds remix templates", () => {
    expect(classifyTitleHook("$100 Camera vs $10,000 Cinema Rig")).toBe(
      "Versus/Comparison"
    );
    expect(classifyTitleHook("Stop Using This Font Before You Publish")).toBe(
      "Negative Warning"
    );
    expect(classifyTitleHook("I Tested 100 Thumbnails For 30 Days")).toBe(
      "First-Person Experiment"
    );
    expect(classifyTitleHook("7 Mistakes Killing Your Retention")).toBe(
      "Number/List"
    );
    expect(classifyTitleHook("How One Font Change Doubled Our CTR")).toBe(
      "Curiosity Gap"
    );

    const parsed = parseChannelInput("@CreatorLab");
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    const demo = getDemoOutliersResult(parsed.lookup);
    const formulas = extractTitleFormulas(demo.videos, 5);

    expect(formulas).toHaveLength(5);
    expect(formulas[0]!.outlierScore).toBeGreaterThanOrEqual(
      formulas[1]!.outlierScore
    );
    expect(formulas[0]!.template).toContain("[");

    const numberlessSamples = [
      "The Insane Real Engineering of the Nazi Enigma Machine",
      "Fiber Optics are so much cooler than I thought",
      "Inside TSMC's Secret Chip Factory",
    ];
    for (const rawTitle of numberlessSamples) {
      const templated = buildTitleTemplate(rawTitle, classifyTitleHook(rawTitle));
      expect(templated).not.toBe(rawTitle);
      expect(templated).toMatch(/\[[^\]]+\]/);
    }
  });
});

describe("getDemoOutliersResult", () => {
  it("returns realistic scored Long-form and Shorts demo videos", () => {
    const parsed = parseChannelInput("@CreatorLab");
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;

    const demo = getDemoOutliersResult(parsed.lookup);
    expect(demo.isDemo).toBe(true);
    expect(demo.longFormMedianViews).toBeGreaterThan(0);
    expect(demo.shortsMedianViews).toBeGreaterThan(0);
    expect(demo.videos.some((v) => v.viewsToSubs >= 3)).toBe(true);
    expect(demo.videos.some((v) => v.format === "long" && v.outlierScore >= 5)).toBe(true);
    expect(demo.videos.some((v) => v.format === "short" && v.outlierScore >= 5)).toBe(true);
  });
});

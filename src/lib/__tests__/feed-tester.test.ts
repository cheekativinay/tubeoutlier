import { describe, expect, it } from "vitest";
import {
  DEFAULT_NEIGHBOR_VIDEOS,
  evaluateTitleTruncation,
  getChannelInitials,
  validateImageFile,
} from "@/lib/feed-tester";

describe("evaluateTitleTruncation", () => {
  it("marks 0 chars as empty neutral state", () => {
    const res = evaluateTitleTruncation("   ");
    expect(res.length).toBe(0);
    expect(res.status).toBe("empty");
    expect(res.label).toBe("Enter a title");
  });

  it("marks 1-42 chars as safe", () => {
    const res = evaluateTitleTruncation("I Tested 100 Thumbnails — 3 Rules Matter");
    expect(res.length).toBe(40);
    expect(res.status).toBe("safe");
    expect(res.hint).toContain("Safe — Fits cleanly on Mobile, Desktop & Sidebar");
  });

  it("marks 43-60 chars as warning (tight)", () => {
    const title = "How I Grew My YouTube Channel From Zero To 100K Fast";
    expect(title.length).toBe(52);
    const res = evaluateTitleTruncation(title);
    expect(res.status).toBe("warning");
    expect(res.hint).toContain("Tight — Fits Mobile, may clip on Desktop/Sidebar");
  });

  it("marks > 60 chars as danger (truncated)", () => {
    const title =
      "This Is An Extra Long YouTube Title That Definitely Gets Cut Off On Mobile";
    expect(title.length).toBeGreaterThan(60);
    const res = evaluateTitleTruncation(title);
    expect(res.status).toBe("danger");
    expect(res.hint).toContain("Truncated — Will clip with ellipsis in most feeds");
  });

  it("handles emoji and non-English characters without crashing", () => {
    const res = evaluateTitleTruncation("🔥 100億円の挑戦 — 日本語タイトルテスト");
    expect(res.length).toBeGreaterThan(0);
    expect(res.status).toBe("safe");
  });

  it("provides at least 5 default neighbor cards to balance 6-card Desktop Grid", () => {
    expect(DEFAULT_NEIGHBOR_VIDEOS.length).toBeGreaterThanOrEqual(5);
  });
});

describe("getChannelInitials", () => {
  it("returns 2 uppercase initials for multi-word names", () => {
    expect(getChannelInitials("Creator Lab")).toBe("CL");
  });

  it("returns first 2 chars for single-word names and YT fallback for blank", () => {
    expect(getChannelInitials("MrBeast")).toBe("MR");
    expect(getChannelInitials("   ")).toBe("YT");
  });
});

describe("validateImageFile", () => {
  it("accepts valid PNG under 10 MB", () => {
    const file = new File([new Uint8Array(128)], "thumb.png", {
      type: "image/png",
    });
    expect(validateImageFile(file)).toEqual({ ok: true });
  });

  it("rejects unsupported MIME types", () => {
    const file = new File([new Uint8Array(64)], "script.svg", {
      type: "image/svg+xml",
    });
    const res = validateImageFile(file);
    expect(res.ok).toBe(false);
  });

  it("rejects files larger than 10 MB", () => {
    const big = new File([new Uint8Array(10 * 1024 * 1024 + 1)], "huge.png", {
      type: "image/png",
    });
    const res = validateImageFile(big);
    expect(res.ok).toBe(false);
  });
});

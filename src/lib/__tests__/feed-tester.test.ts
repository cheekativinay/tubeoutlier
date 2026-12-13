import { describe, expect, it } from "vitest";
import {
  evaluateTitleTruncation,
  getChannelInitials,
  validateImageFile,
} from "@/lib/feed-tester";

describe("evaluateTitleTruncation", () => {
  it("marks <= 55 chars as safe", () => {
    const res = evaluateTitleTruncation("I Tested 100 Thumbnails — Only 3 Rules Matter");
    expect(res.length).toBe(45);
    expect(res.status).toBe("safe");
  });

  it("marks 56-70 chars as warning (tight)", () => {
    const title = "How I Grew My YouTube Channel From Zero To 100K Subscribers Fast";
    expect(title.length).toBe(64);
    const res = evaluateTitleTruncation(title);
    expect(res.status).toBe("warning");
  });

  it("marks > 70 chars as danger (truncated)", () => {
    const title =
      "This Is An Extra Long YouTube Title That Definitely Gets Cut Off On Mobile Feeds";
    expect(title.length).toBeGreaterThan(70);
    const res = evaluateTitleTruncation(title);
    expect(res.status).toBe("danger");
  });

  it("handles emoji and non-English characters without crashing", () => {
    const res = evaluateTitleTruncation("🔥 100億円の挑戦 — 日本語タイトルテスト");
    expect(res.length).toBeGreaterThan(0);
    expect(res.status).toBe("safe");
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

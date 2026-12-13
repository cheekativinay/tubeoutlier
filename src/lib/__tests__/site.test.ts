import { afterEach, describe, expect, it, vi } from "vitest";
import { getSiteUrl, sanitizeExternalCheckoutUrl } from "@/lib/site";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("getSiteUrl", () => {
  it("falls back safely when NEXT_PUBLIC_SITE_URL is unset or empty", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "");
    vi.stubEnv("VERCEL_PROJECT_PRODUCTION_URL", "");
    expect(getSiteUrl()).toBe("https://tubeoutlier.vercel.app");
  });

  it("strips trailing slashes and paths cleanly to origin", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://tubeoutlier.com/");
    expect(getSiteUrl()).toBe("https://tubeoutlier.com");
  });

  it("rejects non-http(s) URLs and falls back to default", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "javascript:alert(1)");
    expect(getSiteUrl()).toBe("https://tubeoutlier.vercel.app");
  });
});

describe("sanitizeExternalCheckoutUrl", () => {
  it("allows valid https checkout URLs", () => {
    expect(sanitizeExternalCheckoutUrl(" https://rzp.io/l/tubeoutlier ")).toBe(
      "https://rzp.io/l/tubeoutlier"
    );
  });

  it("rejects empty, javascript:, or credentialed URLs", () => {
    expect(sanitizeExternalCheckoutUrl(undefined)).toBeNull();
    expect(sanitizeExternalCheckoutUrl("")).toBeNull();
    expect(sanitizeExternalCheckoutUrl("javascript:alert(1)")).toBeNull();
    expect(sanitizeExternalCheckoutUrl("https://user:pass@evil.com")).toBeNull();
  });
});

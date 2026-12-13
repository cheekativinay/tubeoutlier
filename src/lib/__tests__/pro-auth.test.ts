import { describe, expect, it } from "vitest";
import {
  signProToken,
  verifyAccessCode,
  verifyProToken,
} from "@/lib/pro-auth";
import { checkRateLimit } from "@/lib/rate-limit";

describe("verifyAccessCode", () => {
  it("matches valid trimmed code using constant-time digest comparison", () => {
    expect(verifyAccessCode("  TUBEOUTLIER-PRO  ", "TUBEOUTLIER-PRO")).toBe(true);
  });

  it("rejects wrong or empty codes", () => {
    expect(verifyAccessCode("WRONG-CODE", "TUBEOUTLIER-PRO")).toBe(false);
    expect(verifyAccessCode("", "TUBEOUTLIER-PRO")).toBe(false);
    expect(verifyAccessCode("TUBEOUTLIER-PRO", "")).toBe(false);
  });
});

describe("signProToken & verifyProToken", () => {
  const secret = "test-signing-secret-32-chars-min";

  it("verifies a validly signed token", () => {
    const now = 1_700_000_000_000;
    const token = signProToken("Pro Access", secret, now);
    expect(verifyProToken(token, secret, now + 1000)).toEqual({
      valid: true,
      planLabel: "Pro Access",
    });
  });

  it("rejects tampered tokens or wrong secrets", () => {
    const now = 1_700_000_000_000;
    const token = signProToken("Pro Access", secret, now);
    const tampered = `${token.slice(0, -4)}xxxx`;
    expect(verifyProToken(tampered, secret, now + 1000)).toEqual({
      valid: false,
    });
    expect(verifyProToken(token, "wrong-secret", now + 1000)).toEqual({
      valid: false,
    });
  });

  it("rejects expired tokens", () => {
    const now = 1_700_000_000_000;
    const token = signProToken("Pro Access", secret, now);
    const thirtyOneDaysLater = now + 31 * 24 * 60 * 60 * 1000;
    expect(verifyProToken(token, secret, thirtyOneDaysLater)).toEqual({
      valid: false,
    });
  });
});

describe("checkRateLimit", () => {
  it("allows up to maxRequests then blocks until window resets", () => {
    const t0 = 1_700_000_000_000;
    const key = "ip:test-bucket";
    expect(checkRateLimit(key, 2, 10_000, t0).allowed).toBe(true);
    expect(checkRateLimit(key, 2, 10_000, t0 + 100).allowed).toBe(true);
    const blocked = checkRateLimit(key, 2, 10_000, t0 + 200);
    expect(blocked.allowed).toBe(false);
    expect(checkRateLimit(key, 2, 10_000, t0 + 10_001).allowed).toBe(true);
  });
});

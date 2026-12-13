import { createHash, createHmac, timingSafeEqual } from "crypto";
import { z } from "zod";

export const PRO_COOKIE_NAME = "tubeoutlier_pro";
const TOKEN_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 days

export function getProSecrets(): {
  accessCode: string | null;
  cookieSecret: string | null;
} {
  const accessCode = process.env.PRO_ACCESS_CODE?.trim() || null;
  const configuredSecret = process.env.PRO_COOKIE_SECRET?.trim() || null;
  const cookieSecret =
    configuredSecret ??
    (accessCode
      ? createHmac("sha256", accessCode)
          .update("tubeoutlier-pro-cookie-key-v1")
          .digest("hex")
      : null);
  return { accessCode, cookieSecret };
}

const tokenPayloadSchema = z.object({
  planLabel: z.string().min(1).max(64),
  iat: z.number().int().positive(),
  exp: z.number().int().positive(),
});

function sha256Buffer(value: string): Buffer {
  return createHash("sha256").update(value, "utf8").digest();
}

export function verifyAccessCode(
  submittedCode: string,
  expectedCode: string
): boolean {
  const trimmedSubmitted = submittedCode.trim();
  const trimmedExpected = expectedCode.trim();
  if (!trimmedSubmitted || !trimmedExpected) return false;

  const submittedDigest = sha256Buffer(trimmedSubmitted);
  const expectedDigest = sha256Buffer(trimmedExpected);
  return timingSafeEqual(submittedDigest, expectedDigest);
}

export function signProToken(
  planLabel: string,
  secret: string,
  nowMs: number = Date.now()
): string {
  const payload = {
    planLabel,
    iat: nowMs,
    exp: nowMs + TOKEN_TTL_MS,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url"
  );
  const signature = createHmac("sha256", secret)
    .update(encodedPayload)
    .digest("base64url");
  return `${encodedPayload}.${signature}`;
}

export function verifyProToken(
  token: string,
  secret: string,
  nowMs: number = Date.now()
): { valid: true; planLabel: string } | { valid: false } {
  if (!token || !secret) return { valid: false };

  const parts = token.split(".");
  if (parts.length !== 2) return { valid: false };

  const [encodedPayload, providedSig] = parts;
  if (!encodedPayload || !providedSig) return { valid: false };

  const expectedSig = createHmac("sha256", secret)
    .update(encodedPayload)
    .digest("base64url");

  const providedBuf = Buffer.from(providedSig, "utf8");
  const expectedBuf = Buffer.from(expectedSig, "utf8");
  if (providedBuf.length !== expectedBuf.length) {
    return { valid: false };
  }
  if (!timingSafeEqual(providedBuf, expectedBuf)) {
    return { valid: false };
  }

  try {
    const rawJson: unknown = JSON.parse(
      Buffer.from(encodedPayload, "base64url").toString("utf8")
    );
    const parsed = tokenPayloadSchema.safeParse(rawJson);
    if (!parsed.success) return { valid: false };
    if (parsed.data.exp <= nowMs) return { valid: false };
    return { valid: true, planLabel: parsed.data.planLabel };
  } catch {
    return { valid: false };
  }
}

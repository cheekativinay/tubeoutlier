import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  getProSecrets,
  PRO_COOKIE_NAME,
  signProToken,
  verifyAccessCode,
  verifyProToken,
} from "@/lib/pro-auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const unlockRequestSchema = z
  .object({
    code: z.string().trim().min(1, "Enter your access code.").max(128),
  })
  .strict();

const NO_STORE_HEADERS = { "Cache-Control": "no-store" } as const;

export async function GET() {
  const { cookieSecret } = getProSecrets();
  if (!cookieSecret) {
    return NextResponse.json(
      { isPro: false, planLabel: null },
      { headers: NO_STORE_HEADERS }
    );
  }

  const cookieStore = await cookies();
  const token = cookieStore.get(PRO_COOKIE_NAME)?.value;
  if (!token) {
    return NextResponse.json(
      { isPro: false, planLabel: null },
      { headers: NO_STORE_HEADERS }
    );
  }

  const verified = verifyProToken(token, cookieSecret);
  if (!verified.valid) {
    return NextResponse.json(
      { isPro: false, planLabel: null },
      { headers: NO_STORE_HEADERS }
    );
  }

  return NextResponse.json(
    {
      isPro: true,
      planLabel: verified.planLabel,
    },
    { headers: NO_STORE_HEADERS }
  );
}

export async function POST(request: NextRequest) {
  const ip = getClientIp(request.headers);
  const limit = checkRateLimit(`unlock:${ip}`, 10, 15 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      {
        error: `Too many unlock attempts. Please wait ${limit.retryAfterSec}s and try again.`,
      },
      {
        status: 429,
        headers: {
          ...NO_STORE_HEADERS,
          "Retry-After": String(limit.retryAfterSec),
        },
      }
    );
  }

  const { accessCode, cookieSecret } = getProSecrets();
  if (!accessCode || !cookieSecret) {
    return NextResponse.json(
      {
        error:
          "Pro access codes are not configured yet on this server. Set PRO_ACCESS_CODE to enable unlocking.",
      },
      { status: 503, headers: NO_STORE_HEADERS }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const parsed = unlockRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Enter a valid access code." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  if (!verifyAccessCode(parsed.data.code, accessCode)) {
    return NextResponse.json(
      { error: "That access code didn't match. Double-check for typos." },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }

  const planLabel = "Pro Access";
  const token = signProToken(planLabel, cookieSecret);

  const response = NextResponse.json(
    {
      isPro: true,
      planLabel,
    },
    { headers: NO_STORE_HEADERS }
  );

  response.cookies.set({
    name: PRO_COOKIE_NAME,
    value: token,
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 30 * 24 * 60 * 60,
  });

  return response;
}

export async function DELETE() {
  const response = NextResponse.json(
    { isPro: false, planLabel: null },
    { headers: NO_STORE_HEADERS }
  );
  response.cookies.set({
    name: PRO_COOKIE_NAME,
    value: "",
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
  return response;
}

import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { COOKIE_ACCESS_EXPIRES_AT, COOKIE_ROLE, COOKIE_USER_ID } from "@/lib/auth-cookies";

export async function GET(req: NextRequest) {
  const userId = req.cookies.get(COOKIE_USER_ID)?.value;
  const role = req.cookies.get(COOKIE_ROLE)?.value;
  if (!userId || !role) {
    return NextResponse.json({ authenticated: false }, { status: 200 });
  }
  const expRaw = req.cookies.get(COOKIE_ACCESS_EXPIRES_AT)?.value;
  const expiresAtMs = expRaw ? Number(expRaw) : NaN;
  const now = Date.now();
  const secondsRemaining = Number.isFinite(expiresAtMs) ? Math.max(0, Math.floor((expiresAtMs - now) / 1000)) : null;
  return NextResponse.json({
    authenticated: true,
    expiresAt: Number.isFinite(expiresAtMs) ? new Date(expiresAtMs).toISOString() : undefined,
    secondsRemaining: secondsRemaining ?? undefined,
  });
}


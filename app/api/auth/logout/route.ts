import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { clearAuthCookies, COOKIE_REFRESH_TOKEN, COOKIE_USER_ID } from "@/lib/auth-cookies";
import { revokeRefreshToken, revokeAllRefreshTokens } from "@/lib/auth-refresh";

export async function POST(req: NextRequest) {
  const refreshToken = req.cookies.get(COOKIE_REFRESH_TOKEN)?.value;
  const userId = req.cookies.get(COOKIE_USER_ID)?.value;
  if (userId && refreshToken) {
    await revokeRefreshToken(userId, refreshToken);
  } else if (userId) {
    await revokeAllRefreshTokens(userId);
  }
  const res = NextResponse.json({ success: true });
  clearAuthCookies(res);
  return res;
}

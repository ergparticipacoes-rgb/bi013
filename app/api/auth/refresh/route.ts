import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import {
  COOKIE_REFRESH_TOKEN,
  COOKIE_ROLE,
  COOKIE_USER_ID,
  setAuthCookies,
} from "@/lib/auth-cookies";
import { createOpaqueRefreshToken, persistRefreshToken, revokeRefreshToken, validateRefreshToken } from "@/lib/auth-refresh";
import type { UserRole } from "@/types/user";

export async function POST(req: NextRequest) {
  const userId = req.cookies.get(COOKIE_USER_ID)?.value;
  const role = req.cookies.get(COOKIE_ROLE)?.value as UserRole | undefined;
  const refreshToken = req.cookies.get(COOKIE_REFRESH_TOKEN)?.value;

  if (!userId || !role || !refreshToken) {
    return NextResponse.json({ success: false, error: "Sessão ausente" }, { status: 401 });
  }

  const valid = await validateRefreshToken(userId, refreshToken);
  if (!valid) {
    const res = NextResponse.json({ success: false, error: "Refresh inválido" }, { status: 401 });
    return res;
  }

  const rotated = createOpaqueRefreshToken();
  await revokeRefreshToken(userId, refreshToken);
  await persistRefreshToken(userId, rotated);

  const res = NextResponse.json({ success: true });
  setAuthCookies(res, {
    userId,
    role,
    refreshToken: rotated,
    grantLegacyAdminAuth: role === "admin",
  });
  return res;
}


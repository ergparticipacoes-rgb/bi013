import { NextResponse } from "next/server";
import type { UserRole } from "@/types/user";

/** Cookie legado: painel admin (rotas /dashboard/leads etc.) */
export const COOKIE_AUTH_LEGACY = "auth";
/** Perfil do usuário logado via MongoDB */
export const COOKIE_ROLE = "bi013_role";
export const COOKIE_USER_ID = "bi013_uid";
/** Opaque refresh token (persistido como hash no banco). */
export const COOKIE_REFRESH_TOKEN = "bi013_refresh";
/** Epoch (ms) de expiração do access para avisos de sessão no frontend. */
export const COOKIE_ACCESS_EXPIRES_AT = "bi013_access_exp";

export const ACCESS_TOKEN_TTL_SECONDS = 30 * 60; // 30 min
export const REFRESH_TOKEN_TTL_SECONDS = 30 * 24 * 60 * 60; // 30 dias

const cookieBase = {
  path: "/",
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  httpOnly: true,
};

export function setAuthCookies(
  res: NextResponse,
  opts: {
    userId: string;
    role: UserRole;
    refreshToken?: string;
    /** Se true, também define `auth` para compat com middleware admin legado */
    grantLegacyAdminAuth?: boolean;
  }
) {
  const accessExpiresAt = Date.now() + ACCESS_TOKEN_TTL_SECONDS * 1000;
  res.cookies.set(COOKIE_USER_ID, opts.userId, { ...cookieBase, maxAge: ACCESS_TOKEN_TTL_SECONDS });
  res.cookies.set(COOKIE_ROLE, opts.role, { ...cookieBase, maxAge: ACCESS_TOKEN_TTL_SECONDS });
  res.cookies.set(COOKIE_ACCESS_EXPIRES_AT, String(accessExpiresAt), {
    ...cookieBase,
    maxAge: ACCESS_TOKEN_TTL_SECONDS,
  });
  if (opts.refreshToken) {
    res.cookies.set(COOKIE_REFRESH_TOKEN, opts.refreshToken, {
      ...cookieBase,
      maxAge: REFRESH_TOKEN_TTL_SECONDS,
    });
  }
  if (opts.grantLegacyAdminAuth || opts.role === "admin") {
    res.cookies.set(COOKIE_AUTH_LEGACY, "true", { ...cookieBase, maxAge: ACCESS_TOKEN_TTL_SECONDS });
  }
}

export function clearAuthCookies(res: NextResponse) {
  res.cookies.set(COOKIE_AUTH_LEGACY, "", { ...cookieBase, maxAge: 0 });
  res.cookies.set(COOKIE_ROLE, "", { ...cookieBase, maxAge: 0 });
  res.cookies.set(COOKIE_USER_ID, "", { ...cookieBase, maxAge: 0 });
  res.cookies.set(COOKIE_REFRESH_TOKEN, "", { ...cookieBase, maxAge: 0 });
  res.cookies.set(COOKIE_ACCESS_EXPIRES_AT, "", { ...cookieBase, maxAge: 0 });
}

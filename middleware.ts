import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { COOKIE_AUTH_LEGACY, COOKIE_ROLE } from "@/lib/auth-cookies";

/** Rotas do painel administrativo (Mongo + legado env). */
function isAdminDashboardPath(pathname: string): boolean {
  if (pathname === "/dashboard") return true;
  if (pathname === "/dashboard/admin" || pathname.startsWith("/dashboard/admin/")) return true;
  const adminPrefixes = ["/dashboard/leads", "/dashboard/neural", "/dashboard/imoveis"];
  return adminPrefixes.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

function isAdminSession(req: NextRequest): boolean {
  const role = req.cookies.get(COOKIE_ROLE)?.value;
  const legacyAuth = req.cookies.get(COOKIE_AUTH_LEGACY)?.value === "true";
  if (role === "admin") return true;
  if (legacyAuth && !role) return true;
  return legacyAuth && role === "admin";
}

export function middleware(req: NextRequest) {
  const pathname = req.nextUrl.pathname;
  if (pathname === "/dashboard/pro" || pathname.startsWith("/dashboard/pro/")) {
    const role = req.cookies.get(COOKIE_ROLE)?.value;
    if (role !== "profissional") {
      const login = new URL("/auth/login", req.url);
      login.searchParams.set("redirect", pathname);
      return NextResponse.redirect(login);
    }
  }

  if (!isAdminDashboardPath(req.nextUrl.pathname)) {
    return NextResponse.next();
  }

  if (!isAdminSession(req)) {
    const login = new URL("/auth/login", req.url);
    login.searchParams.set("redirect", req.nextUrl.pathname);
    return NextResponse.redirect(login);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard", "/dashboard/:path*"],
};

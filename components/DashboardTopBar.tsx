"use client";

import { usePathname, useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import type { DashboardVariant } from "@/components/dashboard-nav";
import { clearBi013ClientCache } from "@/lib/clearBi013ClientCache";
import { useMeOptional } from "@/contexts/MeContext";
import { apiFetch } from "@/lib/api-client";

type Props = {
  variant: DashboardVariant;
  title: string;
  subtitle?: string;
  logoutRedirect?: string;
};

export default function DashboardTopBar({
  variant,
  title,
  subtitle,
  logoutRedirect = "/auth/login",
}: Props) {
  const pathname = usePathname();
  const router = useRouter();
  const me = useMeOptional();

  const handleLogout = async () => {
    try {
      await apiFetch("/api/auth/logout", { method: "POST", retryOn401: false });
    } catch {
      /* ignore */
    }
    clearBi013ClientCache();
    router.push(logoutRedirect);
  };

  const logoutBtnClass =
    "inline-flex shrink-0 items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-300";

  const logoutBtn = (
    <button type="button" onClick={handleLogout} className={logoutBtnClass}>
      <LogOut
        className="h-4 w-4 shrink-0 text-slate-600"
        strokeWidth={2}
        aria-hidden
      />
      <span>Sair</span>
    </button>
  );

  const isProPanel = variant === "pro" && pathname.startsWith("/dashboard/pro");
  if (isProPanel) {
    const displayName = me?.user?.nome?.trim() || "Usuário Profissional";
    return (
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="flex h-16 items-center justify-between gap-3 px-4 md:px-6">
          <div className="min-w-0" />
          <div className="flex min-w-0 items-center gap-2 md:gap-4">
            <span className="max-w-[42vw] truncate text-xs font-medium text-slate-700 sm:text-sm md:max-w-none">
              {displayName}
            </span>
            {logoutBtn}
          </div>
        </div>
      </header>
    );
  }

  /** Home particular: barra só com nome + sair; título “Bem-vindo…” fica no card da página. */
  const isParticularHome = variant === "particular" && pathname === "/dashboard/particular";
  if (isParticularHome) {
    const displayName = me?.user?.nome?.trim() || "Usuário";
    return (
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="flex h-16 items-center justify-between gap-3 px-4 md:px-6">
          <div className="min-w-0" aria-hidden />
          <div className="flex min-w-0 items-center gap-3">
            <span className="max-w-[55vw] truncate text-sm font-medium text-slate-700 sm:max-w-none">
              {displayName}
            </span>
            {logoutBtn}
          </div>
        </div>
      </header>
    );
  }

  return (
    <header className="sticky top-0 z-20 border-b border-gray-200/80 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/80">
      <div className="flex min-h-14 items-center justify-between gap-3 px-4 py-3 md:px-8">
        <div className="min-w-0">
          <h1 className="text-lg font-semibold text-gray-900 md:text-xl">{title}</h1>
          {subtitle ? (
            <p className="text-sm text-gray-600 md:text-gray-700">{subtitle}</p>
          ) : null}
        </div>
        {logoutBtn}
      </div>
    </header>
  );
}

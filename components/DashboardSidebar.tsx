"use client";

import { useState, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { LogOut, Menu, X } from "lucide-react";
import {
  BRAND_BY_VARIANT,
  NAV_BY_VARIANT,
  type DashboardVariant,
} from "@/components/dashboard-nav";
import { clearBi013ClientCache } from "@/lib/clearBi013ClientCache";
import { apiFetch } from "@/lib/api-client";

const BASE_PATH: Record<DashboardVariant, string> = {
  particular: "/dashboard/particular",
  pro: "/dashboard/pro",
  admin: "/dashboard/admin",
  operador: "/dashboard/operador",
};

export type DashboardSidebarProps = {
  variant?: DashboardVariant;
  /** Após sair (padrão: login) */
  logoutRedirect?: string;
};

export default function DashboardSidebar({
  variant = "particular",
  logoutRedirect = "/auth/login",
}: DashboardSidebarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  useEffect(() => {
    setIsMobileOpen(false);
  }, [pathname]);

  const menuItems = NAV_BY_VARIANT[variant];
  const brand = BRAND_BY_VARIANT[variant];
  const base = BASE_PATH[variant];

  const handleLogout = async () => {
    try {
      await apiFetch("/api/auth/logout", { method: "POST", retryOn401: false });
    } catch {
      /* ignore */
    }
    clearBi013ClientCache();
    router.push(logoutRedirect);
  };

  const handleNavigation = (href: string) => {
    router.push(href);
    setIsMobileOpen(false);
  };

  const isActive = (href: string, id: string) => {
    const hrefPath = href.split("?")[0];
    if (id === "dashboard") {
      return pathname === base;
    }
    return pathname === hrefPath || (pathname?.startsWith(hrefPath + "/") ?? false);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setIsMobileOpen(!isMobileOpen)}
        className="fixed left-4 top-4 z-50 rounded-lg bg-primary-950 p-2 text-white shadow-lg transition-colors hover:bg-primary-900 lg:hidden"
        aria-label="Abrir menu"
      >
        {isMobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </button>

      <aside
        id="dashboard-sidebar"
        className={`fixed left-0 top-0 z-40 h-screen w-48 bg-primary-950 text-white shadow-lg transition-transform duration-300 ease-out lg:sticky lg:top-0 lg:z-auto lg:h-screen lg:translate-x-0 lg:shadow-none lg:self-start ${
          isMobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="flex h-screen flex-col justify-between p-3">
          <div>
            <div className="mb-5 border-b border-white/10 pb-2 pt-2 text-center">
              <h2 className="font-playfair text-base font-bold leading-tight text-white">
                {brand.title}
              </h2>
              <p className="mt-0.5 text-xs font-medium text-white">{brand.subtitle}</p>
            </div>

            <nav className="mt-1 space-y-1">
              {menuItems.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href, item.id);

                return (
                  <motion.button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavigation(item.href)}
                    whileHover={{ x: 2 }}
                    className={`group relative flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2.5 text-sm font-semibold transition-all duration-300 ${
                      active
                        ? "bg-accent-500/30 text-white"
                        : "text-white hover:bg-accent-500/10 hover:text-white"
                    }`}
                  >
                    {active && (
                      <motion.div
                        layoutId={`active-${variant}`}
                        className="absolute left-0 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full bg-accent-500 shadow-sm shadow-accent-500/50"
                        transition={{ type: "spring", stiffness: 300, damping: 30 }}
                      />
                    )}
                    <Icon
                      className="h-5 w-5 shrink-0 transition-all duration-300 group-hover:scale-110"
                      strokeWidth={2.5}
                      color={active ? "#D8B77F" : "#FFFFFF"}
                      style={{
                        color: active ? "#D8B77F" : "#FFFFFF",
                        stroke: active ? "#D8B77F" : "#FFFFFF",
                        fill: "none",
                      }}
                    />
                    <span className="flex-1 text-left leading-tight text-white">{item.label}</span>
                    {!active && (
                      <motion.div
                        className="absolute inset-0 rounded-lg bg-accent-500/0 transition-colors duration-300 group-hover:bg-accent-500/10"
                        initial={false}
                      />
                    )}
                  </motion.button>
                );
              })}
            </nav>
          </div>

          <div className="mt-1 border-t border-white/10 pt-2">
            <motion.button
              type="button"
              onClick={handleLogout}
              whileHover={{ x: 2 }}
              aria-label="Sair da conta"
              className="group relative flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2.5 text-left text-sm font-semibold text-white transition-all duration-300 hover:bg-accent-500/10 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-white/25"
            >
              <LogOut
                className="h-5 w-5 shrink-0 transition-all duration-300 group-hover:scale-110"
                strokeWidth={2.5}
                color="#FFFFFF"
                style={{
                  color: "#FFFFFF",
                  stroke: "#FFFFFF",
                  fill: "none",
                }}
                aria-hidden
              />
              <span className="flex-1 text-left leading-tight text-white">Sair</span>
              <motion.div
                className="pointer-events-none absolute inset-0 rounded-lg bg-accent-500/0 transition-colors duration-300 group-hover:bg-accent-500/10"
                initial={false}
              />
            </motion.button>
          </div>
        </div>
      </aside>

      {isMobileOpen ? (
        <button
          type="button"
          className="fixed inset-0 z-30 bg-black/50 lg:hidden"
          aria-label="Fechar menu"
          onClick={() => setIsMobileOpen(false)}
        />
      ) : null}
    </>
  );
}

"use client";

import { motion } from "framer-motion";
import { LogOut, User } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { clearBi013ClientCache } from "@/lib/clearBi013ClientCache";
import { apiFetch } from "@/lib/api-client";
import type { MeResponse } from "@/types/me";

export default function DashboardHeader() {
  const router = useRouter();
  const [userName, setUserName] = useState("Usuário");
  const [userPlan, setUserPlan] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const res = await apiFetch("/api/me", { cache: "no-store" });
        if (!res.ok || cancelled) return;
        const me = (await res.json()) as MeResponse;
        if ("nome" in me && me.nome) setUserName(me.nome);
        if ("plano" in me) setUserPlan(me.plano);
      } catch {
        /* ignore */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleLogout = async () => {
    try {
      await apiFetch("/api/auth/logout", { method: "POST", retryOn401: false });
    } catch {
      /* ignore */
    }
    clearBi013ClientCache();
    router.push("/auth/login");
  };

  const getPlanBadge = () => {
    if (!userPlan) return null;
    
    const planStyles = {
      free: "bg-slate-100 text-slate-700 border-slate-300",
      start: "bg-gray-100 text-gray-700 border-gray-300",
      pro: "bg-accent-100 text-accent-700 border-accent-300",
      plus: "bg-amber-50 text-amber-900 border-amber-300",
      elite: "bg-gradient-to-r from-accent-400 to-accent-500 text-white border-accent-400",
    };

    const planLabels = {
      free: "Free região 013",
      start: "Start região 013",
      pro: "Pro região 013",
      plus: "Plus região 013",
      elite: "🏆 Elite região 013",
    };

    return (
      <span
        className={`px-3 py-1 rounded-full text-xs font-semibold border ${planStyles[userPlan as keyof typeof planStyles] || planStyles.start}`}
      >
        {planLabels[userPlan as keyof typeof planLabels] || userPlan}
      </span>
    );
  };

  return (
    <motion.header
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0, 0, 0.58, 1] }}
      className="bg-white border-b border-gray-200 shadow-sm"
    >
      <div className="max-w-7xl mx-auto px-6 md:px-10 lg:px-20 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center">
              <User className="w-5 h-5 text-primary-600" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-semibold text-gray-900">
                  Olá, {userName.split(" ")[0]}
                </h1>
                {getPlanBadge()}
              </div>
              <p className="text-sm text-gray-500">Área do usuário</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center gap-2 rounded-lg border border-accent-300/50 bg-accent-50/90 px-4 py-2 text-sm font-bold text-accent-800 shadow-sm transition-colors duration-200 hover:border-accent-500/60 hover:bg-accent-500/15 hover:text-accent-950 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500/40"
          >
            <LogOut className="h-4 w-4 shrink-0 text-accent-700" strokeWidth={2.5} aria-hidden />
            <span className="hidden sm:inline">Sair</span>
          </button>
        </div>
      </div>
    </motion.header>
  );
}


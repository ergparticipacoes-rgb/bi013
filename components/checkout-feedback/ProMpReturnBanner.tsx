"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, Loader2, Sparkles } from "lucide-react";
import { SYSTEM_MESSAGES } from "@/lib/system-messages";
import { apiFetch } from "@/lib/api-client";
import type { MeResponse } from "@/types/me";

type Phase = "confirming" | "ready";

export default function ProMpReturnBanner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const mp = searchParams.get("mp");
  const [phase, setPhase] = useState<Phase>("confirming");
  const [polls, setPolls] = useState(0);

  const clearQuery = useCallback(() => {
    router.replace("/dashboard/pro", { scroll: false });
  }, [router]);

  const fetchMe = useCallback(async (): Promise<MeResponse | null> => {
    const res = await apiFetch("/api/me");
    if (!res.ok) return null;
    return (await res.json()) as MeResponse;
  }, []);

  useEffect(() => {
    if (mp !== "success") return;
    setPhase("confirming");
    let cancelled = false;
    let attempts = 0;
    const maxAttempts = 45;

    const tick = async () => {
      if (cancelled) return;
      attempts += 1;
      setPolls(attempts);
      const me = await fetchMe();
      if (me?.plano) {
        setPhase("ready");
        return;
      }
      if (attempts >= maxAttempts) {
        setPhase("confirming");
        return;
      }
      setTimeout(tick, 2000);
    };
    void tick();
    return () => {
      cancelled = true;
    };
  }, [mp, fetchMe]);

  if (mp !== "success") return null;

  return (
    <div className="border-b border-emerald-200 bg-gradient-to-r from-emerald-50 to-white px-4 py-4 md:px-8">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 md:flex-row md:items-center md:justify-between">
        {phase === "ready" ? (
          <>
            <div className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-600" aria-hidden />
              <div>
                <p className="font-semibold text-emerald-950">{SYSTEM_MESSAGES.mpPlanoPronto}</p>
                <p className="text-sm text-emerald-900/90">{SYSTEM_MESSAGES.planoAtivado}</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => clearQuery()}
                className="inline-flex items-center justify-center rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
              >
                Ir para meu painel
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="flex items-start gap-3">
              {polls > 0 && polls < 46 ? (
                <Loader2 className="mt-0.5 h-6 w-6 shrink-0 animate-spin text-emerald-600" aria-hidden />
              ) : (
                <Sparkles className="mt-0.5 h-6 w-6 shrink-0 text-emerald-600" aria-hidden />
              )}
              <div>
                <p className="font-semibold text-emerald-950">{SYSTEM_MESSAGES.mpConfirmandoPlano}</p>
                <p className="text-sm text-emerald-900/90">
                  {polls >= 45
                    ? "A confirmação pode levar alguns minutos. Atualize a página ou aguarde o e-mail do Mercado Pago."
                    : "Aguarde enquanto sincronizamos seu plano."}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="inline-flex rounded-lg border border-emerald-300 bg-white px-4 py-2 text-sm font-semibold text-emerald-900 hover:bg-emerald-50"
              >
                Atualizar página
              </button>
              <Link
                href="/dashboard/pro/plano"
                className="inline-flex rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
              >
                Ver meu plano
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

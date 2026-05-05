"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AlertTriangle, Clock } from "lucide-react";
import { SYSTEM_MESSAGES } from "@/lib/system-messages";

/** Banners superiores: retorno MP + convite pós-login sem plano. */
export default function PlanosCheckoutBanners() {
  const searchParams = useSearchParams();
  const needPlan = searchParams.get("needPlan") === "1";
  const mp = searchParams.get("mp");

  return (
    <>
      {needPlan && (
        <div className="border-b border-amber-200 bg-amber-50 px-4 py-4 text-center md:px-8">
          <p className="mx-auto max-w-2xl text-sm font-semibold text-amber-950 md:text-base">
            {SYSTEM_MESSAGES.proPrecisaPlano}
          </p>
          <Link
            href="#precos-planos"
            className="mt-3 inline-flex min-h-[44px] items-center justify-center rounded-lg bg-amber-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-amber-700"
          >
            Ativar meu plano agora
          </Link>
        </div>
      )}

      {mp === "failure" && (
        <div className="border-b border-red-200 bg-red-50 px-4 py-4 md:px-8">
          <div className="mx-auto flex max-w-4xl flex-col items-center gap-3 text-center md:flex-row md:justify-between md:text-left">
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 h-6 w-6 shrink-0 text-red-600" aria-hidden />
              <div>
                <p className="font-semibold text-red-950">{SYSTEM_MESSAGES.pagamentoFalhou}</p>
                <p className="text-sm text-red-900/90">
                  Revise os dados ou tente outro cartão ou meio de pagamento.
                </p>
              </div>
            </div>
            <Link
              href="#precos-planos"
              className="inline-flex shrink-0 rounded-lg bg-red-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-800"
            >
              Tentar novamente
            </Link>
          </div>
        </div>
      )}

      {mp === "pending" && (
        <div className="border-b border-amber-200 bg-amber-50 px-4 py-4 md:px-8">
          <div className="mx-auto flex max-w-4xl flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="flex items-start gap-3">
              <Clock className="mt-0.5 h-6 w-6 shrink-0 text-amber-700" aria-hidden />
              <div>
                <p className="font-semibold text-amber-950">Seu pagamento está em análise.</p>
                <p className="text-sm text-amber-900/90">{SYSTEM_MESSAGES.pagamentoPendente}</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="inline-flex rounded-lg border border-amber-400 bg-white px-4 py-2 text-sm font-semibold text-amber-950 hover:bg-amber-100"
              >
                Atualizar status
              </button>
              <Link
                href="/planos"
                className="inline-flex rounded-lg bg-amber-700 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-800"
              >
                Voltar aos planos
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

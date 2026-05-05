"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Loader2, Sparkles, Gift } from "lucide-react";
import { getHighlightPrice, HIGHLIGHT_DURATION_DAYS, type HighlightDurationDays } from "@/lib/highlight-pricing";
import { apiFetch } from "@/lib/api-client";
import { useEnsureAuthenticated } from "@/hooks/useEnsureAuthenticated";
import { emitUiFeedback } from "@/lib/ui-feedback";

type Props = {
  propertyId: string;
  propertyTitle: string;
  includedRemaining: number;
  onClose: () => void;
  loginRedirect?: string;
  /** Após sucesso (incluso ou redirect MP). */
  onFinish?: () => void;
};

type DestaqueOptionRow = {
  id: "7d" | "15d" | "30d";
  titulo: string;
  duracao: string;
  preco: number;
  descricao: string;
  destaque?: boolean;
  durationDays: HighlightDurationDays;
};

export default function ProDestaqueModal({
  propertyId,
  propertyTitle,
  includedRemaining,
  onClose,
  loginRedirect = "/dashboard/pro/imoveis",
  onFinish,
}: Props) {
  const [loadingIncluded, setLoadingIncluded] = useState(false);
  const [loadingDays, setLoadingDays] = useState<HighlightDurationDays | null>(null);
  const ensureAuthenticated = useEnsureAuthenticated();
  /** `Array.prototype.filter` alarga literais; `satisfies` + asserção preservam o contrato (igual HighlightPurchaseModal). */
  const destaqueOptions: DestaqueOptionRow[] = (
    [
      {
        id: "7d",
        titulo: "Impulso rápido",
        duracao: "7 dias em destaque",
        preco: getHighlightPrice(7),
        descricao: "Ideal para dar visibilidade imediata ao anúncio",
        durationDays: 7,
      },
      {
        id: "15d",
        titulo: "Mais escolhido",
        duracao: "15 dias em destaque",
        preco: getHighlightPrice(15),
        descricao: "Mais exposição e maior chance de receber contatos",
        destaque: true,
        durationDays: 15,
      },
      {
        id: "30d",
        titulo: "Máxima visibilidade",
        duracao: "30 dias em destaque",
        preco: getHighlightPrice(30),
        descricao: "Presença contínua na vitrine com maior alcance",
        durationDays: 30,
      },
    ] satisfies DestaqueOptionRow[]
  ).filter((opt) => HIGHLIGHT_DURATION_DAYS.includes(opt.durationDays)) as DestaqueOptionRow[];

  const handleUseIncluded = async () => {
    let blocked = false;
    ensureAuthenticated(
      () => {
        blocked = false;
      },
      {
        loginRedirect,
        onBlocked: () => {
          blocked = true;
          emitUiFeedback("Sessão expirada. Faça login para continuar.", "error");
        },
      }
    );
    if (blocked) return;
    setLoadingIncluded(true);
    try {
      const res = await apiFetch("/api/pro/highlight/apply-included", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ propertyId }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        emitUiFeedback(
          typeof data.error === "string" ? data.error : "Não foi possível aplicar o destaque.",
          "error"
        );
        return;
      }
      emitUiFeedback("Destaque aplicado com sucesso.", "success");
      onFinish?.();
      onClose();
    } catch {
      emitUiFeedback("Erro de conexão. Tente novamente.", "error");
    } finally {
      setLoadingIncluded(false);
    }
  };

  const handleBuy = async (durationDays: HighlightDurationDays) => {
    let blocked = false;
    ensureAuthenticated(
      () => {
        blocked = false;
      },
      {
        loginRedirect,
        onBlocked: () => {
          blocked = true;
          emitUiFeedback("Sessão expirada. Faça login para continuar.", "error");
        },
      }
    );
    if (blocked) return;
    setLoadingDays(durationDays);
    try {
      const res = await apiFetch("/api/payment/create-highlight", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ propertyId, durationDays }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 403) {
        emitUiFeedback(typeof data.error === "string" ? data.error : "Sem permissão.", "error");
        return;
      }
      if (!res.ok || !data.success) {
        emitUiFeedback(
          typeof data.error === "string" ? data.error : "Não foi possível iniciar o pagamento."
          ,
          "error"
        );
        return;
      }
      const url = typeof data.init_point === "string" ? data.init_point : "";
      if (!url) {
        emitUiFeedback("Resposta sem URL de checkout.", "error");
        return;
      }
      window.location.href = url;
    } catch {
      emitUiFeedback("Erro de conexão. Tente novamente.", "error");
    } finally {
      setLoadingDays(null);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.96 }}
          className="relative w-full max-w-md rounded-2xl border border-gray-200 bg-white p-6 shadow-xl max-h-[90vh] overflow-y-auto"
        >
          <button
            type="button"
            onClick={onClose}
            className="absolute right-4 top-4 rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
            aria-label="Fechar"
          >
            <X className="h-5 w-5" />
          </button>
          <div className="mb-4 flex items-center gap-2 text-accent-600">
            <Sparkles className="h-6 w-6" aria-hidden />
            <h2 className="text-lg font-semibold text-gray-900">Destacar imóvel</h2>
          </div>
          <p className="text-sm text-gray-600 mb-1 line-clamp-2">{propertyTitle}</p>
          <p className="text-xs text-gray-500 mb-6 leading-relaxed">
            Destaque seu imóvel e aumente suas chances de receber contatos.
            <br />
            Imóveis em destaque aparecem primeiro e recebem mais visibilidade na plataforma.
          </p>

          {includedRemaining > 0 && (
            <div className="mb-6 rounded-xl border border-emerald-200 bg-emerald-50/80 p-4">
              <div className="flex items-start gap-2">
                <Gift className="h-5 w-5 shrink-0 text-emerald-700 mt-0.5" aria-hidden />
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-emerald-900">Saldo do plano</p>
                  <p className="text-xs text-emerald-800 mt-0.5">
                    Saldo neste ciclo: {includedRemaining}{" "}
                    {includedRemaining === 1 ? "destaque incluído" : "destaques incluídos"}.
                  </p>
                  <button
                    type="button"
                    disabled={loadingIncluded || loadingDays !== null}
                    onClick={() => void handleUseIncluded()}
                    className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
                  >
                    {loadingIncluded ? (
                      <Loader2 className="h-5 w-5 animate-spin" aria-hidden />
                    ) : null}
                    Usar destaque do plano (30 dias, sem custo)
                  </button>
                </div>
              </div>
            </div>
          )}

          <p className="text-xs font-medium text-gray-500 mb-2">
            {includedRemaining > 0 ? "Ou compre à parte" : "Comprar destaque avulso"}
          </p>
          <div className="space-y-3">
            {destaqueOptions.map((opt) => (
              <button
                key={opt.id}
                type="button"
                disabled={loadingDays !== null || loadingIncluded}
                onClick={() => void handleBuy(opt.durationDays)}
                className={`relative w-full rounded-xl bg-gray-50/80 px-4 py-3.5 text-left transition disabled:opacity-60 min-h-[52px] ${
                  opt.destaque
                    ? "border-2 border-[#E8C96A] shadow-[0_8px_20px_rgba(0,0,0,0.08)] scale-[1.02] hover:bg-[#FFFAF2]"
                    : "border border-gray-200 hover:border-accent-300 hover:bg-accent-50/50"
                }`}
              >
                {opt.destaque && (
                  <span className="absolute -top-2 right-3 rounded-full bg-[#E8C96A] px-2 py-0.5 text-[10px] font-bold text-[#1B3D4B]">
                    Mais escolhido
                  </span>
                )}
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-gray-900">{opt.titulo}</p>
                    <p className="mt-0.5 text-xs text-gray-600">{opt.descricao}</p>
                    <p className="mt-2 text-xs font-medium text-gray-500">{opt.duracao}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-lg font-bold text-accent-700">
                      R$ {opt.preco.toFixed(2).replace(".", ",")}
                    </span>
                    {loadingDays === opt.durationDays && (
                      <Loader2 className="h-5 w-5 animate-spin text-accent-600" />
                    )}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

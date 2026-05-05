"use client";

import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useState, useEffect } from "react";
import PaymentModal from "./PaymentModal";
import { useMe } from "@/contexts/MeContext";
import { getNextPlan, getProgressivePlanUpgradeNudge } from "@/lib/plans";
import { getPlanUnitPrice, type PlanCheckoutId } from "@/lib/plan-pricing";
import { apiFetch } from "@/lib/api-client";
import { emitUiFeedback } from "@/lib/ui-feedback";

interface UpsellOffer {
  id: string;
  title: string;
  description: string;
  price: number;
  ctaText: string;
  emoji: string;
  variant: "primary" | "accent" | "elite";
  planId: string;
}

export default function ConditionalUpsell() {
  const { user } = useMe();
  const [upsellOffer, setUpsellOffer] = useState<UpsellOffer | null>(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [imoveisCount, setImoveisCount] = useState(0);
  const [firstImovelCreatedAt, setFirstImovelCreatedAt] = useState<string | null>(null);
  const [daysInactive, setDaysInactive] = useState(0);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const res = await apiFetch("/api/imoveis?mine=1");
        if (!res.ok || cancelled) return;
        const data = (await res.json()) as {
          success?: boolean;
          raw?: { createdAt?: string; updatedAt?: string }[];
        };
        if (!data.success || !Array.isArray(data.raw)) return;
        const raw = data.raw;
        setImoveisCount(raw.length);
        if (raw.length === 1 && raw[0].createdAt) {
          setFirstImovelCreatedAt(new Date(raw[0].createdAt).toISOString());
        } else {
          setFirstImovelCreatedAt(null);
        }
        let latest = 0;
        for (const d of raw) {
          const u = d.updatedAt ? new Date(d.updatedAt).getTime() : 0;
          const c = d.createdAt ? new Date(d.createdAt).getTime() : 0;
          latest = Math.max(latest, u, c);
        }
        if (latest) {
          setDaysInactive(Math.floor((Date.now() - latest) / (1000 * 60 * 60 * 24)));
        }
      } catch {
        /* ignore */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    // Lógica condicional de upsells
    if (typeof window !== "undefined") {
      let offer: UpsellOffer | null = null;
      
      // Se inativo há 10+ dias: reativação
      if (daysInactive >= 10) {
        offer = {
          id: "reativacao",
          title: "Seus imóveis estão esperando por você!",
          description: "Reative seus anúncios e ganhe 1 destaque premium grátis por 7 dias.",
          price: 0,
          ctaText: "Reativar agora",
          emoji: "🔄",
          variant: "accent",
          planId: "free",
        };
      }
      // Se 1º imóvel recém-publicado (últimos 3 dias): Impulso de Divulgação
      else if (imoveisCount === 1 && firstImovelCreatedAt) {
        const daysSince = Math.floor(
          (Date.now() - new Date(firstImovelCreatedAt).getTime()) / (1000 * 60 * 60 * 24)
        );
        if (daysSince <= 3) {
          offer = {
            id: "impulso",
            title: "Impulso de Divulgação",
            description: "Seu anúncio será promovido com tráfego pago segmentado (Google + Meta) até 10 km de distância do imóvel, por 7 dias.",
            price: 79.9,
            ctaText: "📣 Divulgar agora",
            emoji: "📢",
            variant: "accent",
            planId: "impulso",
          };
        }
      }
      // Se 1 imóvel ativo: Destaque Premium
      else if (imoveisCount === 1) {
        offer = {
          id: "destaque",
          title: "Destaque seu imóvel e apareça nas primeiras posições",
          description: "Ganhe visibilidade premium por 7 dias. Apareça no topo dos resultados e receba mais contatos.",
          price: 39.9,
          ctaText: "💎 Destacar agora",
          emoji: "💎",
          variant: "accent",
          planId: "avulso",
        };
      }
      // Se 2+ imóveis: próximo plano na escada (profissional) ou Start (entrada comercial)
      else if (imoveisCount >= 2) {
        const role = user?.role;
        const plano = user?.plano;
        if (role === "profissional" && plano) {
          const next = getNextPlan(plano);
          if (next && next !== "free") {
            const nudge = getProgressivePlanUpgradeNudge(plano);
            const pid = next as PlanCheckoutId;
            offer = {
              id: next,
              title: nudge?.title ?? `Plano ${next}`,
              description:
                nudge?.description ??
                "Veja na página de planos os benefícios do próximo nível para a sua operação.",
              price: getPlanUnitPrice(pid, "monthly"),
              ctaText: nudge ? `${nudge.ctaText} →` : "Ver planos →",
              emoji: "🚀",
              variant: nudge?.bannerVariant ?? "accent",
              planId: next,
            };
          }
        } else {
          offer = {
            id: "start",
            title: "Evolua com o plano Start",
            description:
              "Desbloqueie mais imóveis e comece a gerar leads com mais vagas na região 013.",
            price: getPlanUnitPrice("start", "monthly"),
            ctaText: "Ver plano Start →",
            emoji: "🚀",
            variant: "primary",
            planId: "start",
          };
        }
      }

      setUpsellOffer(offer);
    }
  }, [imoveisCount, firstImovelCreatedAt, daysInactive, user?.role, user?.plano]);

  const handleUpsellClick = () => {
    if (upsellOffer) {
      if (upsellOffer.price === 0) {
        emitUiFeedback("Anúncios reativados! Você ganhou 1 destaque premium grátis por 7 dias.", "success");
      } else {
        setShowPaymentModal(true);
      }
    }
  };

  if (!upsellOffer) return null;

  const variantStyles = {
    primary: "bg-gradient-to-r from-primary-50 to-primary-100 border-primary-200",
    accent: "bg-gradient-to-r from-accent-50 to-accent-100 border-accent-200",
    elite: "bg-gradient-to-r from-accent-400/10 via-accent-500/10 to-accent-600/10 border-accent-300/50",
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0, 0, 0.58, 1] }}
        viewport={{ once: true }}
        className={`rounded-2xl border-2 p-6 md:p-8 ${variantStyles[upsellOffer.variant]} shadow-lg`}
      >
        <div className="flex flex-col md:flex-row items-start md:items-center gap-4 md:gap-6">
          <div className="flex-shrink-0 text-4xl">{upsellOffer.emoji}</div>
          <div className="flex-1">
            <h3 className="text-xl md:text-2xl font-playfair font-semibold text-gray-900 mb-2">
              {upsellOffer.title}
            </h3>
            <p className="text-gray-700 leading-relaxed mb-4">
              {upsellOffer.description}
            </p>
            {upsellOffer.id === "impulso" && (
              <div className="mb-4 p-3 bg-white/60 rounded-lg border border-accent-200">
                <p className="text-sm text-gray-700">
                  <strong>Resultados esperados:</strong> 4x mais cliques, 2.7x mais contatos
                </p>
              </div>
            )}
            <div className="flex items-center gap-4">
              {upsellOffer.price > 0 && (
                <span className="text-2xl font-bold text-gray-900">
                  R$ {upsellOffer.price.toFixed(2).replace(".", ",")}
                </span>
              )}
              <button
                onClick={handleUpsellClick}
                className="inline-flex items-center gap-2 px-6 py-3 bg-accent-500 text-white font-semibold rounded-lg hover:bg-accent-600 transition-all duration-300 shadow-md hover:shadow-xl hover:scale-105 focus:outline-none focus:ring-4 focus:ring-accent-500/50"
              >
                <span>{upsellOffer.ctaText}</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </motion.div>

      {showPaymentModal && upsellOffer && (
        <PaymentModal
          plan={{
            id: upsellOffer.planId,
            name: upsellOffer.title,
            price: { monthly: upsellOffer.price },
          }}
          billingCycle="monthly"
          onClose={() => setShowPaymentModal(false)}
        />
      )}
    </>
  );
}


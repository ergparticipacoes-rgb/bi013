"use client";

import { motion } from "framer-motion";
import {
  Check,
  X,
  Loader2,
  User,
  Briefcase,
  Crown,
  Trophy,
  Gift,
  Layers,
  ShieldCheck,
  RefreshCw,
  CreditCard,
} from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { OFFICIAL_PLAN_SUMMARY, type OfficialProPlanId } from "@/lib/pro-plans-catalog";
import { apiFetch } from "@/lib/api-client";
import LeadCaptureModal from "@/components/plans/LeadCaptureModal";
import { emitUiFeedback } from "@/lib/ui-feedback";

type PaidPlanId = "start" | "pro" | "plus" | "elite";

interface Plan {
  id: OfficialProPlanId;
  name: string;
  price?: {
    monthly: number;
    semiannual?: number;
    annual?: number;
  };
  paid: boolean;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  /** Bullets exibidos no card (2–3 linhas). */
  cardBullets: string[];
  /** Uma linha curta na tabela “Ideal para”. */
  tableBlurb: string;
  popular?: boolean;
  color: "gray" | "accent" | "primary";
}

/** Linhas do comparativo em tabela (estático; sem vínculo ao seletor de imóveis). */
const COMPARE_IMOVEIS: Record<OfficialProPlanId, string> = {
  free: "Até 3",
  start: "Até 10",
  pro: "Até 20",
  plus: "Até 50",
  elite: "Ilimitado",
};

const COMPARE_INDICADO: Record<OfficialProPlanId, string> = {
  free: "Testar a plataforma",
  start: "Primeiros anúncios",
  pro: "Equilíbrio de recursos",
  plus: "Ideal para imobiliárias com maior volume",
  elite: "Alto volume e máxima visibilidade",
};

const INVENTORY_CHOICES: { id: string; label: string; planId: OfficialProPlanId }[] = [
  { id: "up_to_3", label: "Até 3", planId: "free" },
  { id: "up_to_10", label: "Até 10", planId: "start" },
  { id: "up_to_20", label: "Até 20", planId: "pro" },
  { id: "up_to_50", label: "Até 50", planId: "plus" },
  { id: "over_50", label: "Mais de 50", planId: "elite" },
];

const plans: Plan[] = [
  {
    id: "free",
    name: OFFICIAL_PLAN_SUMMARY.free.titulo,
    paid: false,
    icon: Gift,
    cardBullets: ["Até 3 imóveis", "Visibilidade padrão", "Sem destaques incluídos"],
    tableBlurb: "Validar demanda",
    color: "gray",
  },
  {
    id: "start",
    name: OFFICIAL_PLAN_SUMMARY.start.titulo,
    price: { monthly: 49.9, semiannual: 254.49, annual: 479.04 },
    paid: true,
    icon: User,
    cardBullets: ["Até 10 imóveis", "Ideal para começar", "Upgrade quando precisar"],
    tableBlurb: "Primeiros anúncios",
    color: "gray",
  },
  {
    id: "pro",
    name: OFFICIAL_PLAN_SUMMARY.pro.titulo,
    price: { monthly: 89.9, semiannual: 458.49, annual: 863.04 },
    paid: true,
    icon: Briefcase,
    cardBullets: ["Até 20 imóveis", "3 destaques por ciclo", "Equilíbrio ideal — cresça com segurança"],
    tableBlurb: "Equilíbrio e escala",
    popular: true,
    color: "accent",
  },
  {
    id: "plus",
    name: OFFICIAL_PLAN_SUMMARY.plus.titulo,
    price: { monthly: 119.9, semiannual: 611.49, annual: 1151.04 },
    paid: true,
    icon: Layers,
    cardBullets: ["Até 50 imóveis", "5 destaques por ciclo", "Ideal para imobiliárias com maior volume"],
    tableBlurb: "Imobiliárias — maior volume",
    color: "gray",
  },
  {
    id: "elite",
    name: OFFICIAL_PLAN_SUMMARY.elite.titulo,
    price: { monthly: 199.9, semiannual: 1019.49, annual: 1919.04 },
    paid: true,
    icon: Crown,
    cardBullets: ["Imóveis ilimitados", "5 destaques por ciclo", "Premium — máxima visibilidade e alto volume"],
    tableBlurb: "Premium — máxima visibilidade",
    color: "primary",
  },
];

interface PlansSectionProps {
  billingCycle: "monthly" | "semiannual" | "annual";
  setBillingCycle: (cycle: "monthly" | "semiannual" | "annual") => void;
  initialPlanId?: string | null;
}

function initialInventoryFromPlan(planId: string | null | undefined): string {
  if (planId && plans.some((p) => p.id === planId)) {
    const inv = INVENTORY_CHOICES.find((c) => c.planId === planId);
    if (inv) return inv.id;
  }
  /** Sem `?plan=`, começar no Start por padrão. */
  return "up_to_10";
}

export default function PlansSection({
  billingCycle,
  setBillingCycle,
  initialPlanId = null,
}: PlansSectionProps) {
  const [loadingPlanId, setLoadingPlanId] = useState<string | null>(null);
  const [selectedPlanForModal, setSelectedPlanForModal] = useState<PaidPlanId | null>(null);
  const [inventoryChoice, setInventoryChoice] = useState<string | null>(() =>
    initialInventoryFromPlan(initialPlanId)
  );
  /** Após interação no seletor: reforço visual “plano escolhido” (borda petróleo). */
  const [inventoryTouchedByUser, setInventoryTouchedByUser] = useState(false);
  /** Pulse suave no card Pro (só desktop) até hover ou interação no seletor / toque na área dos cards. */
  const [pulseDismissed, setPulseDismissed] = useState(false);
  /** Scroll suave até os cards só após clique manual no seletor (não no carregamento inicial). */
  const plansGridRef = useRef<HTMLDivElement | null>(null);

  const handleOpenPlanModal = (planId: PaidPlanId) => setSelectedPlanForModal(planId);

  const handleInventoryOptionClick = (optId: string) => {
    setPulseDismissed(true);
    setInventoryTouchedByUser(true);
    const alreadySelected = inventoryChoice === optId;
    if (alreadySelected) {
      setInventoryChoice(null);
      return;
    }
    setInventoryChoice(optId);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        plansGridRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });
  };

  const recommendedPlanId = useMemo(() => {
    if (!inventoryChoice) return null;
    return INVENTORY_CHOICES.find((c) => c.id === inventoryChoice)?.planId ?? null;
  }, [inventoryChoice]);

  const recommendedPlanName = useMemo(() => {
    if (!recommendedPlanId) return null;
    return plans.find((p) => p.id === recommendedPlanId)?.name ?? null;
  }, [recommendedPlanId]);

  const handleAssinar = async (
    planId: PaidPlanId,
    options?: { leadId?: string; email?: string }
  ) => {
    setLoadingPlanId(planId);
    try {
      const res = await apiFetch("/api/payment/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          planId,
          billingCycle,
          leadId: options?.leadId,
          email: options?.email,
        }),
      });
      const data = await res.json().catch(() => ({}));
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
        emitUiFeedback("Resposta do pagamento sem URL de checkout.", "error");
        return;
      }
      if (typeof window !== "undefined") {
        try {
          localStorage.setItem("bi013_cache_lastPlan", planId);
          localStorage.setItem("bi013_cache_billingCycle", billingCycle);
        } catch {
          /* cache opcional */
        }
      }
      window.location.href = url;
    } catch {
      emitUiFeedback("Erro de conexão. Tente novamente.", "error");
    } finally {
      setLoadingPlanId(null);
    }
  };

  const handleLeadCaptureSubmit = async (payload: {
    nome: string;
    email: string;
    whatsapp: string;
  }) => {
    if (!selectedPlanForModal) return;
    const plano = selectedPlanForModal;

    const leadRes = await apiFetch("/api/leads/plano", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nome: payload.nome,
        email: payload.email,
        whatsapp: payload.whatsapp,
        plano,
      }),
    });
    const leadData = await leadRes.json().catch(() => ({}));
    if (!leadRes.ok || !leadData.success || typeof leadData.leadId !== "string") {
      throw new Error(
        typeof leadData.error === "string" ? leadData.error : "Não foi possível salvar seu lead."
      );
    }

    setSelectedPlanForModal(null);
    await handleAssinar(plano, { leadId: leadData.leadId, email: payload.email });
  };

  const handleFree = async () => {
    setLoadingPlanId("free");
    try {
      const res = await apiFetch("/api/user/select-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planId: "free" }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 403) {
        emitUiFeedback(
          typeof data.error === "string"
            ? data.error
            : "Complete seu cadastro em Configurações antes de ativar o plano gratuito."
          ,
          "error"
        );
        return;
      }
      if (!res.ok || !data.success) {
        emitUiFeedback(
          typeof data.error === "string" ? data.error : "Não foi possível ativar o plano Free.",
          "error"
        );
        return;
      }
      window.location.href = "/dashboard/pro";
    } catch {
      emitUiFeedback("Erro de conexão. Tente novamente.", "error");
    } finally {
      setLoadingPlanId(null);
    }
  };

  const getPrice = (plan: Plan) => {
    if (!plan.paid || !plan.price) return "R$ 0,00";
    const price = plan.price[billingCycle] || plan.price.monthly;
    return `R$ ${price.toFixed(2).replace(".", ",")}`;
  };

  const getSavings = (plan: Plan) => {
    if (!plan.paid || !plan.price?.annual) return null;

    if (billingCycle === "semiannual") {
      const savings = plan.price.monthly * 6 - plan.price.semiannual!;
      return `Economize R$ ${savings.toFixed(2).replace(".", ",")} (15% OFF)`;
    }

    if (billingCycle === "annual") {
      const savings = plan.price.monthly * 12 - plan.price.annual!;
      return `Economize R$ ${savings.toFixed(2).replace(".", ",")} (20% OFF)`;
    }

    return null;
  };

  const getPeriodLabel = () => {
    switch (billingCycle) {
      case "semiannual":
        return "/semestre";
      case "annual":
        return "/ano";
      default:
        return "/mês";
    }
  };

  const ctaLabel = (plan: Plan) => {
    if (loadingPlanId === plan.id) return plan.paid ? "Redirecionando…" : "Ativando…";
    if (!plan.paid) return "Começar grátis";
    return plan.popular ? "Assinar agora" : "Selecionar plano";
  };

  /** Coluna Pro: mais evidente, ainda elegante (âncora visual). */
  const planColCell = (planId: OfficialProPlanId) =>
    planId === "pro"
      ? "border-x border-[#E8C96A]/85 bg-[#FFFAF2] shadow-sm [box-shadow:inset_0_1px_0_0_rgba(255,255,255,0.65)]"
      : "border-x border-transparent bg-inherit";

  const planHeadCell = (planId: OfficialProPlanId) =>
    planId === "pro"
      ? "border-x border-[#E8C96A]/85 bg-gradient-to-b from-[#FFF6E8] to-[#FFFAF2] shadow-sm"
      : "border-x border-transparent bg-slate-50/95";

  return (
    <>
      <LeadCaptureModal
        isOpen={selectedPlanForModal !== null}
        planName={selectedPlanForModal ? OFFICIAL_PLAN_SUMMARY[selectedPlanForModal].titulo : ""}
        onClose={() => setSelectedPlanForModal(null)}
        onSubmit={handleLeadCaptureSubmit}
      />
      <section id="precos-planos" className="bg-[#F7F9FB] py-12 md:py-20 relative overflow-hidden scroll-mt-20 md:scroll-mt-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-5 relative z-10">
          <motion.div
            id="planos-inventory"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            viewport={{ once: true }}
            className="mb-10 md:mb-14"
          >
            <div className="mx-auto max-w-4xl rounded-2xl border-2 border-[#0D1B2A] bg-[#0D1B2A] p-5 shadow-2xl ring-1 ring-[#D4AF37]/35 md:p-8">
              <p
                id="inventory-selector-label"
                className="text-center text-lg font-bold text-white md:text-xl tracking-tight"
              >
                Quantos imóveis você pretende anunciar?
              </p>
              <p className="mt-2 text-center text-sm text-white/85 md:text-base max-w-2xl mx-auto leading-snug">
                Equilíbrio ideal para quem quer crescer sem limitar sua operação.
              </p>
              <div
                role="radiogroup"
                aria-labelledby="inventory-selector-label"
                className="mt-6 flex gap-2.5 overflow-x-auto pb-2 pt-1 snap-x snap-mandatory md:flex-wrap md:justify-center md:overflow-visible md:snap-none [-webkit-overflow-scrolling:touch] px-0.5"
              >
                {INVENTORY_CHOICES.map((opt) => {
                  const selected = inventoryChoice === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => handleInventoryOptionClick(opt.id)}
                      className={`min-h-[52px] min-w-[88px] shrink-0 snap-center rounded-xl border-2 px-5 py-3 text-sm sm:text-base font-bold outline-none transition-all duration-200 md:min-w-[100px] focus-visible:ring-2 focus-visible:ring-[#F2D46B]/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0D1B2A] ${
                        selected
                          ? "scale-[1.02] border-[#F2D46B] bg-gradient-to-br from-[#D4AF37] to-[#F2D46B] text-[#0D1B2A] shadow-lg"
                          : "scale-100 border-white/20 bg-white/10 text-white hover:bg-white/15 hover:border-white/35"
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
              {recommendedPlanName && (
                <p className="mt-5 text-center text-base md:text-lg font-bold text-[#F2D46B] tracking-tight">
                  Plano recomendado: {recommendedPlanName}
                </p>
              )}
              {inventoryChoice && (
                <p className="mt-2 text-center text-xs text-white/50">
                  Toque de novo na opção para limpar a recomendação.
                </p>
              )}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            viewport={{ once: true }}
            className="flex flex-col items-center mb-8 md:mb-12"
          >
            <p className="text-xs sm:text-sm font-semibold text-[#5C7080] mb-3 text-center uppercase tracking-wide">
              Período de faturamento (planos pagos)
            </p>
            <div className="inline-flex flex-wrap justify-center items-center gap-1.5 sm:gap-2 bg-white rounded-xl p-1.5 shadow-md border border-[#E2E8F0] max-w-full">
              <button
                type="button"
                onClick={() => setBillingCycle("monthly")}
                className={`min-h-[44px] px-4 sm:px-5 py-2.5 rounded-lg text-sm sm:text-base font-bold transition-all duration-300 ${
                  billingCycle === "monthly"
                    ? "bg-gradient-to-r from-[#D4AF37] to-[#F2D46B] text-[#0D1B2A] shadow-md"
                    : "text-[#5C7080] hover:text-[#0D1B2A] hover:bg-[#F6F8FB]"
                }`}
              >
                Mensal
              </button>
              <button
                type="button"
                onClick={() => setBillingCycle("semiannual")}
                className={`min-h-[44px] px-4 sm:px-5 py-2.5 rounded-lg text-sm sm:text-base font-bold transition-all duration-300 ${
                  billingCycle === "semiannual"
                    ? "bg-gradient-to-r from-[#D4AF37] to-[#F2D46B] text-[#0D1B2A] shadow-md"
                    : "text-[#5C7080] hover:text-[#0D1B2A] hover:bg-[#F6F8FB]"
                }`}
              >
                Semestral
              </button>
              <button
                type="button"
                onClick={() => setBillingCycle("annual")}
                className={`min-h-[44px] px-4 sm:px-5 py-2.5 rounded-lg text-sm sm:text-base font-bold transition-all duration-300 ${
                  billingCycle === "annual"
                    ? "bg-gradient-to-r from-[#D4AF37] to-[#F2D46B] text-[#0D1B2A] shadow-md"
                    : "text-[#5C7080] hover:text-[#0D1B2A] hover:bg-[#F6F8FB]"
                }`}
              >
                Anual
              </button>
            </div>

            {(billingCycle === "semiannual" || billingCycle === "annual") && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25 }}
                className="mt-4 text-center px-2"
              >
                <div className="inline-flex flex-wrap items-center justify-center gap-2 rounded-lg border border-[#D4AF37]/35 bg-white px-3 py-2 shadow-sm">
                  <span className="text-sm font-bold text-[#B45309]">
                    {billingCycle === "semiannual" ? "~15%" : "~20%"} OFF
                  </span>
                  <span className="text-xs text-[#64748B] font-medium">
                    {billingCycle === "semiannual" ? "6 meses antecipados" : "12 meses antecipados"}
                  </span>
                </div>
              </motion.div>
            )}
          </motion.div>

          <div
            ref={plansGridRef}
            onTouchStart={() => setPulseDismissed(true)}
            className="grid scroll-mt-20 grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4 md:gap-5 text-center pt-1 items-stretch md:scroll-mt-24"
          >
            {plans.map((plan, index) => {
              const savings = getSavings(plan);
              const IconComponent = plan.icon;
              const isRecommended = recommendedPlanId === plan.id;
              /** Só destaca URL quando não há faixa de imóveis (evita Elite + Free ao mesmo tempo). */
              const fromUrlActive = inventoryChoice == null && initialPlanId === plan.id;
              const cardHighlight =
                fromUrlActive ||
                isRecommended ||
                (!inventoryChoice && !initialPlanId && plan.popular && plan.id === "pro");
              const dimmed = Boolean(
                inventoryChoice ? !isRecommended : initialPlanId != null && !fromUrlActive
              );
              const selectionEmphasis = Boolean(
                inventoryChoice && inventoryTouchedByUser && isRecommended
              );
              /** Pulse só no Pro recomendado antes de qualquer clique no seletor; desktop apenas (CSS). */
              const showProPulse =
                plan.id === "pro" && isRecommended && !pulseDismissed && !inventoryTouchedByUser;
              const recommendedBadgeClass =
                "absolute -top-3 left-1/2 z-30 -translate-x-1/2 whitespace-nowrap rounded-full border border-white/20 bg-[#1B3D4B] px-3 py-1 text-xs font-semibold text-white shadow-[0_4px_12px_rgba(11,31,42,0.24)]";

              const cardShell =
                selectionEmphasis
                  ? "z-20 -translate-y-1 border-2 border-[#1C7C64] bg-white shadow-[0_10px_25px_rgba(0,0,0,0.08)] hover:-translate-y-[3px] hover:shadow-[0_12px_28px_rgba(0,0,0,0.1)]"
                  : cardHighlight
                    ? "bg-gradient-to-b from-[#FFF9E6] to-[#FFFCF5] border-2 border-[#D4AF37]/40 shadow-xl z-10 ring-1 ring-[#D4AF37]/25 hover:-translate-y-[3px] hover:shadow-[0_12px_28px_rgba(0,0,0,0.08)]"
                    : "border border-[#E2E8F0] bg-white shadow-md hover:-translate-y-[3px] hover:border-[#D4AF37]/30 hover:shadow-[0_8px_20px_rgba(0,0,0,0.06)]";

              return (
                <motion.div
                  key={plan.id}
                  id={`plan-card-${plan.id}`}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05, duration: 0.45, ease: [0, 0, 0.58, 1] }}
                  viewport={{ once: true }}
                  onMouseEnter={() => {
                    if (plan.id === "pro") setPulseDismissed(true);
                  }}
                  className={`group relative flex flex-col items-stretch overflow-visible rounded-2xl text-left transition-all duration-[250ms] ease-out motion-reduce:transition-none motion-reduce:hover:transform-none ${
                    dimmed && !selectionEmphasis ? "opacity-[0.82]" : ""
                  } ${cardShell} ${
                    showProPulse
                      ? "motion-reduce:animate-none max-md:[animation:none] md:animate-pulse-soft md:hover:[animation:none]"
                      : ""
                  }`}
                >
                  {fromUrlActive && (
                    <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 bg-[#0D1B2A] text-[#F2D46B] px-3 py-0.5 rounded-full text-[11px] font-bold shadow-md z-20 whitespace-nowrap">
                      Plano selecionado
                    </div>
                  )}
                  {!fromUrlActive && isRecommended && (
                    <div className={recommendedBadgeClass}>
                      Recomendado para você
                    </div>
                  )}
                  {!fromUrlActive && !isRecommended && plan.popular && !inventoryChoice && (
                    <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 bg-[#0D1B2A] text-[#F2D46B] px-3 py-0.5 rounded-full text-[11px] font-bold shadow-md z-20 whitespace-nowrap">
                      Mais escolhido
                    </div>
                  )}

                  <div className={`p-5 sm:p-6 flex flex-col flex-1 ${cardHighlight ? "pt-8" : "pt-7"}`}>
                    <div className="flex items-center gap-2.5 mb-3">
                      {plan.id === "pro" ? (
                        <Trophy className="w-8 h-8 text-[#D4AF37] shrink-0" strokeWidth={2} aria-hidden />
                      ) : (
                        <IconComponent className="w-8 h-8 text-[#D4AF37] shrink-0" strokeWidth={2} aria-hidden />
                      )}
                      <h3 className="text-xl font-playfair font-bold text-[#0D1B2A] leading-tight">{plan.name}</h3>
                    </div>

                    <div className="mb-4 pb-4 border-b border-[#E2E8F0]/90">
                      <p
                        className={`text-3xl sm:text-[1.85rem] font-extrabold tracking-tight tabular-nums ${
                          cardHighlight ? "text-[#B68B2C]" : "text-[#0D1B2A]"
                        }`}
                      >
                        {plan.paid ? (
                          <>
                            {getPrice(plan).split(",")[0]}
                            <span className="text-lg font-semibold text-[#64748B]">
                              ,{getPrice(plan).split(",")[1]}
                            </span>
                          </>
                        ) : (
                          <span className="text-[#0D1B2A]">R$ 0</span>
                        )}
                      </p>
                      <p className="text-xs font-semibold text-[#64748B] mt-0.5">
                        {plan.paid ? getPeriodLabel() : "sempre grátis"}
                      </p>
                      {savings && <p className="text-[11px] font-semibold text-[#B45309] mt-1.5">{savings}</p>}
                    </div>

                    <ul className="space-y-2 mb-5 flex-grow text-left">
                      {plan.cardBullets.map((line, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <Check className="w-4 h-4 flex-shrink-0 mt-0.5 text-[#D4AF37]" strokeWidth={2.5} />
                          <span className="text-sm font-medium leading-snug text-[#475569]">{line}</span>
                        </li>
                      ))}
                    </ul>

                    <button
                      type="button"
                      disabled={loadingPlanId !== null}
                      onClick={(event) =>
                        plan.paid
                          ? handleOpenPlanModal(plan.id as PaidPlanId)
                          : void handleFree()
                      }
                      className={
                        selectionEmphasis
                          ? "relative mt-auto flex w-full min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[#1C7C64] bg-[#1C7C64] px-4 py-3 text-sm font-semibold text-white shadow-sm transition-all duration-200 ease-out hover:bg-[#186355] hover:shadow-md active:scale-[0.97] disabled:pointer-events-none disabled:opacity-60 sm:text-base"
                          : plan.id === "pro"
                            ? "relative mt-auto flex w-full min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#E8C96A] px-4 py-3 text-sm font-bold text-[#0D1B2A] shadow-md transition-all duration-200 ease-out hover:shadow-lg hover:brightness-[1.03] active:scale-[0.97] disabled:pointer-events-none disabled:opacity-60 sm:text-base"
                            : "relative mt-auto flex w-full min-h-[48px] items-center justify-center gap-2 rounded-xl border-[1.5px] border-[#d1d5db] bg-white px-4 py-3 text-sm font-medium text-[#1B3D4B] shadow-sm transition-all duration-200 ease-out hover:-translate-y-px hover:border-[#1C7C64] hover:bg-[#f9fafb] hover:text-[#1C7C64] active:translate-y-0 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-60 sm:text-base"
                      }
                      aria-label={`${ctaLabel(plan)} — plano ${plan.name}`}
                    >
                      {loadingPlanId === plan.id && (
                        <Loader2 className="relative z-10 h-5 w-5 shrink-0 animate-spin text-current" aria-hidden />
                      )}
                      <span className={`relative z-10 ${plan.id === "pro" ? "font-bold" : "font-medium"} text-inherit`}>
                        {ctaLabel(plan)}
                      </span>
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>

          <motion.div
            id="compare-planos"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            viewport={{ once: true }}
            className="mt-12 md:mt-16"
          >
            <div className="mx-auto max-w-5xl text-center mb-8 md:mb-10 px-1">
              <h3 className="font-sans text-2xl md:text-3xl font-extrabold tracking-tight text-[#0D1B2A]">
                Comparativo dos planos
              </h3>
              <p className="mt-3 text-sm md:text-base text-slate-700 font-medium leading-relaxed max-w-2xl mx-auto">
                Compare rapidamente e escolha o plano ideal para o seu volume de anúncios.
              </p>
            </div>

            <div className="mx-auto max-w-5xl rounded-2xl border border-slate-200/90 bg-white shadow-md overflow-hidden">
              <div className="overflow-x-auto overscroll-x-contain [-webkit-overflow-scrolling:touch]">
                <table className="w-full min-w-[720px] border-separate border-spacing-0 text-[15px] md:text-base leading-snug">
                  <caption className="sr-only">
                    Comparativo de planos: Recurso, Free, Start, Pro, Plus e Elite
                  </caption>
                  <thead>
                    <tr className="border-b border-slate-200">
                      <th
                        scope="col"
                        className="sticky left-0 z-20 min-w-[152px] bg-white px-4 py-5 md:px-5 md:py-6 text-left text-xs font-medium uppercase tracking-wider text-slate-600 shadow-[1px_0_0_0_rgb(226_232_240)]"
                      >
                        Recurso
                      </th>
                      {plans.map((p) => (
                        <th
                          key={p.id}
                          scope="col"
                          className={`min-h-[6.85rem] min-w-[108px] px-3 py-4 text-center align-bottom md:min-h-[7.1rem] md:min-w-[118px] md:px-4 md:py-5 ${planHeadCell(p.id)}`}
                        >
                          <div className="mx-auto flex min-h-[5.35rem] max-w-[9.5rem] flex-col items-center justify-end gap-0 md:min-h-[5.5rem] md:max-w-none">
                            {p.id === "pro" && (
                              <span className="mb-4 w-full max-w-[11.5rem] shrink-0 truncate rounded-full bg-[#E8C96A] px-3 py-1 text-center text-[11px] font-semibold leading-tight text-[#1B3D4B] shadow-md sm:mb-5 sm:text-xs">
                                Mais escolhido
                              </span>
                            )}
                            <span className="font-sans text-lg font-extrabold leading-none tracking-tight text-[#0D1B2A] md:text-xl">
                              {p.name}
                            </span>
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="text-[#1B3D4B]">
                    <tr className="border-b border-slate-100 bg-white">
                      <th
                        scope="row"
                        className="sticky left-0 z-10 min-w-[152px] bg-white px-4 py-5 md:px-5 md:py-6 text-left text-sm font-medium text-[#1B3D4B] shadow-[1px_0_0_0_rgb(226_232_240)]"
                      >
                        Quantidade de imóveis
                      </th>
                      {plans.map((p) => (
                        <td
                          key={p.id}
                          className={`px-3 py-5 text-center font-semibold tabular-nums text-[#1B3D4B] md:px-4 md:py-6 ${planColCell(p.id)}`}
                        >
                          {COMPARE_IMOVEIS[p.id]}
                        </td>
                      ))}
                    </tr>
                    <tr className="border-b border-slate-100 bg-slate-50/[0.42]">
                      <th
                        scope="row"
                        className="sticky left-0 z-10 min-w-[152px] bg-slate-50/98 px-4 py-5 text-left text-sm font-medium text-[#1B3D4B] shadow-[1px_0_0_0_rgb(226_232_240)] backdrop-blur-[2px] md:px-5 md:py-6"
                      >
                        Destaques premium
                      </th>
                      {plans.map((p) => (
                        <td
                          key={p.id}
                          className={`px-3 py-5 text-center font-semibold md:px-4 md:py-6 ${planColCell(p.id)}`}
                        >
                          {p.id === "free" || p.id === "start" ? (
                            <span className="inline-flex justify-center" title="Não inclui">
                              <X className="mx-auto h-5 w-5 text-slate-600" strokeWidth={2.35} aria-hidden />
                              <span className="sr-only">Não inclui</span>
                            </span>
                          ) : (
                            <span className="tabular-nums font-semibold text-[#1B3D4B]">
                              {p.id === "pro" ? "3/mês" : "5/mês"}
                            </span>
                          )}
                        </td>
                      ))}
                    </tr>
                    <tr className="border-b border-slate-100 bg-white">
                      <th
                        scope="row"
                        className="sticky left-0 z-10 min-w-[152px] bg-white px-4 py-5 text-left text-sm font-medium text-[#1B3D4B] shadow-[1px_0_0_0_rgb(226_232_240)] md:px-5 md:py-6"
                      >
                        Prioridade na vitrine
                      </th>
                      {plans.map((p) => (
                        <td
                          key={p.id}
                          className={`px-3 py-5 text-center md:px-4 md:py-6 ${planColCell(p.id)}`}
                        >
                          {p.id === "elite" ? (
                            <span className="inline-flex justify-center text-emerald-700" title="Sim">
                              <Check className="h-5 w-5" strokeWidth={2.6} aria-hidden />
                              <span className="sr-only">Sim</span>
                            </span>
                          ) : (
                            <span className="inline-flex justify-center text-slate-600" title="Não">
                              <X className="h-5 w-5" strokeWidth={2.35} aria-hidden />
                              <span className="sr-only">Não</span>
                            </span>
                          )}
                        </td>
                      ))}
                    </tr>
                    <tr className="border-b border-slate-100 bg-slate-50/[0.42]">
                      <th
                        scope="row"
                        className="sticky left-0 z-10 min-w-[152px] bg-slate-50/98 px-4 py-5 text-left text-sm font-medium text-[#1B3D4B] shadow-[1px_0_0_0_rgb(226_232_240)] backdrop-blur-[2px] md:px-5 md:py-6"
                      >
                        Indicado para
                      </th>
                      {plans.map((p) => (
                        <td
                          key={p.id}
                          className={`px-3 py-5 text-center text-sm font-medium leading-relaxed text-[#1B3D4B] md:px-4 md:py-6 ${planColCell(
                            p.id
                          )}`}
                        >
                          {COMPARE_INDICADO[p.id]}
                        </td>
                      ))}
                    </tr>
                    <tr className="bg-white">
                      <th
                        scope="row"
                        className="sticky left-0 z-10 min-w-[152px] bg-white px-4 py-5 text-left text-sm font-medium text-[#1B3D4B] shadow-[1px_0_0_0_rgb(226_232_240)] md:px-5 md:py-6"
                      >
                        Preço
                      </th>
                      {plans.map((p) => (
                        <td
                          key={p.id}
                          className={`px-3 py-5 text-center align-middle md:px-4 md:py-6 ${planColCell(p.id)}`}
                        >
                          {p.paid && p.price ? (
                            <div className="mt-2 flex flex-col items-center gap-1">
                              <span className="text-lg font-bold tabular-nums text-[#0D1B2A] md:text-xl">
                                {getPrice(p)}
                              </span>
                              <span className="text-xs font-semibold text-slate-600">
                                {getPeriodLabel().replace("/", "")}
                              </span>
                            </div>
                          ) : (
                            <div className="mt-2 flex flex-col items-center gap-1">
                              <span className="text-lg font-bold tabular-nums text-[#0D1B2A] md:text-xl">R$ 0</span>
                              <span className="text-xs font-semibold text-slate-600">grátis</span>
                            </div>
                          )}
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            viewport={{ once: true }}
            className="mt-10 md:mt-12 max-w-3xl mx-auto"
          >
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5 text-center">
              <div className="flex flex-col items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-4 shadow-sm">
                <ShieldCheck className="h-7 w-7 shrink-0 text-[#0D1B2A]" strokeWidth={2} aria-hidden />
                <p className="text-sm font-bold text-slate-900">Pagamento seguro</p>
                <p className="max-w-[220px] text-xs font-medium leading-relaxed text-slate-600">
                  Mercado Pago nos planos pagos
                </p>
              </div>
              <div className="flex flex-col items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-4 shadow-sm">
                <RefreshCw className="h-7 w-7 shrink-0 text-[#0D1B2A]" strokeWidth={2} aria-hidden />
                <p className="text-sm font-bold text-slate-900">Ativação rápida</p>
                <p className="max-w-[220px] text-xs font-medium leading-relaxed text-slate-600">
                  Após confirmação do pagamento
                </p>
              </div>
              <div className="flex flex-col items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-4 shadow-sm">
                <CreditCard className="h-7 w-7 shrink-0 text-[#0D1B2A]" strokeWidth={2} aria-hidden />
                <p className="text-sm font-bold text-slate-900">Upgrade simples</p>
                <p className="max-w-[220px] text-xs font-medium leading-relaxed text-slate-600">
                  Mude de plano quando precisar
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </>
  );
}

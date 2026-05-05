import { buildPlanosReturnPath } from "@/lib/planos-return-url";
import {
  OFFICIAL_PLAN_SUMMARY,
  isOfficialProPlan,
  type OfficialProPlanId,
} from "@/lib/pro-plans-catalog";

/** Ordem crescente da escada comercial (upsell = sempre o próximo). */
export const PLAN_ORDER = ["free", "start", "pro", "plus", "elite"] as const;

export type PlanOrderId = (typeof PLAN_ORDER)[number];

export function normalizePlanOrderId(plan: string | null | undefined): string {
  return (plan ?? "").trim().toLowerCase();
}

/** Particular / legado: trata vazio ou `gratuito` como `free` na escada. */
export function commercialPlanIdForEscada(plano: string | null | undefined): string {
  const p = normalizePlanOrderId(plano);
  if (!p || p === "gratuito") return "free";
  return p;
}

/**
 * Próximo plano na escada (`free`→`start`→…→`elite`).
 * Plano desconhecido ou já em `elite` → `null` (sem upsell de plano).
 */
export function getNextPlan(currentPlan: string | null | undefined): OfficialProPlanId | null {
  const id = normalizePlanOrderId(currentPlan);
  const index = (PLAN_ORDER as readonly string[]).indexOf(id);
  if (index === -1 || index === PLAN_ORDER.length - 1) return null;
  const next = PLAN_ORDER[index + 1];
  return isOfficialProPlan(next) ? next : null;
}

/** `/planos?plan=<próximo>` para destacar o card certo (sem open redirect). */
export function buildPlanosNextUpgradeHref(
  currentPlan: string | null | undefined,
  billingCycle?: "monthly" | "semiannual" | "annual"
): string {
  const next = getNextPlan(currentPlan);
  if (!next) return "/planos";
  return buildPlanosReturnPath(next, billingCycle);
}

export type ProgressivePlanUpgradeNudge = {
  nextPlanId: OfficialProPlanId;
  title: string;
  description: string;
  ctaText: string;
  bannerVariant: "primary" | "accent" | "elite";
};

/**
 * Copy para banners de upgrade progressivo (sem pular degraus).
 */
export function getProgressivePlanUpgradeNudge(
  currentPlan: string | null | undefined,
  options?: { usesHighlight?: boolean }
): ProgressivePlanUpgradeNudge | null {
  const cur = normalizePlanOrderId(currentPlan);
  const next = getNextPlan(cur);
  if (!next) return null;

  const nextTitle = OFFICIAL_PLAN_SUMMARY[next].titulo;
  const highlightNote =
    options?.usesHighlight && (cur === "free" || cur === "start")
      ? " Você já usa destaque nos anúncios; o próximo plano amplia vagas e benefícios incluídos."
      : options?.usesHighlight
        ? " Você já impulsiona com destaque; evoluir o plano libera mais capacidade e recursos."
        : "";

  const blocks: Partial<Record<PlanOrderId, { title: string; description: string }>> = {
    free: {
      title: "Evolua com o plano Start",
      description:
        "Desbloqueie mais imóveis e comece a gerar leads com mais vagas na região 013." + highlightNote,
    },
    start: {
      title: "Próximo passo: plano Pro",
      description:
        "Ganhe mais visibilidade com destaques premium incluídos e até 20 imóveis ativos." + highlightNote,
    },
    pro: {
      title: "Escale com o plano Plus",
      description: "Escale sua operação com mais volume — até 50 imóveis e 5 destaques por ciclo.",
    },
    plus: {
      title: "Máxima performance: Elite",
      description: "Máxima visibilidade e prioridade na vitrine, carteira ilimitada e benefícios premium.",
    },
  };

  const block =
    cur in blocks && blocks[cur as PlanOrderId]
      ? blocks[cur as PlanOrderId]!
      : {
          title: `Conheça o plano ${nextTitle}`,
          description: `Compare benefícios do plano ${nextTitle} na página de planos.`,
        };

  const bannerVariant: ProgressivePlanUpgradeNudge["bannerVariant"] =
    next === "elite" ? "elite" : next === "plus" || next === "pro" ? "accent" : "primary";

  return {
    nextPlanId: next,
    title: block.title,
    description: block.description,
    ctaText: `Ver plano ${nextTitle}`,
    bannerVariant,
  };
}

/** Primeiro plano pago da escada (ex.: particular migrando para profissional). */
export function buildPlanosFirstPaidCommercialHref(): string {
  return buildPlanosReturnPath("start", undefined);
}

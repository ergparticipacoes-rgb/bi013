/**
 * Planos comercializados oficiais — Busca Imóveis 013 (profissional).
 * Fonte única para limites, cotas de destaque e benefícios de vitrine.
 * Ciclo comercial de referência: 30 dias (alinhado à cobrança / comunicação).
 */

export const OFFICIAL_PRO_PLAN_IDS = ["free", "start", "pro", "plus", "elite"] as const;
export type OfficialProPlanId = (typeof OFFICIAL_PRO_PLAN_IDS)[number];

export function isOfficialProPlan(plano: string | null | undefined): plano is OfficialProPlanId {
  return plano != null && OFFICIAL_PRO_PLAN_IDS.includes(plano as OfficialProPlanId);
}

/** Limite de imóveis publicados simultaneamente (por plano). */
export function officialProLimiteImoveis(plano: string | null): number {
  switch (plano) {
    case "free":
      return 3;
    case "start":
      return 10;
    case "pro":
      return 20;
    case "plus":
      return 50;
    case "elite":
      return 999999;
    default:
      return 0;
  }
}

/**
 * Destaques premium incluídos no plano (simultâneos na vitrine), por ciclo de 30 dias.
 * Free / Start: 0 (apenas compra avulsa / upgrade).
 */
export function officialHighlightSlotsIncludedPerCycle(plano: string | null): number {
  switch (plano) {
    case "free":
    case "start":
      return 0;
    case "pro":
      return 3;
    case "plus":
    case "elite":
      return 5;
    default:
      return 0;
  }
}

/** Elite: prioridade adicional na ordenação da vitrine (após destaque pago ativo). */
export function officialEliteVitrinePriority(plano: string | null | undefined): boolean {
  return plano === "elite";
}

export const OFFICIAL_PLAN_SUMMARY: Record<
  OfficialProPlanId,
  { titulo: string; imoveis: string; destaques: string; vitrine: string }
> = {
  free: {
    titulo: "Free",
    imoveis: "Até 3 imóveis ativos",
    destaques: "Sem destaques premium incluídos — destaque via compra avulsa ou upgrade",
    vitrine: "Ordenação padrão da vitrine",
  },
  start: {
    titulo: "Start",
    imoveis: "Até 10 imóveis ativos",
    destaques: "Sem destaques premium incluídos — destaque via compra avulsa ou upgrade",
    vitrine: "Ordenação padrão da vitrine",
  },
  pro: {
    titulo: "Pro",
    imoveis: "Até 20 imóveis ativos",
    destaques: "3 destaques premium incluídos por ciclo de 30 dias (simultâneos na vitrine)",
    vitrine: "Ordenação padrão da vitrine",
  },
  plus: {
    titulo: "Plus",
    imoveis: "Até 50 imóveis ativos",
    destaques: "5 destaques premium incluídos por ciclo de 30 dias (simultâneos na vitrine)",
    vitrine: "Ordenação padrão da vitrine",
  },
  elite: {
    titulo: "Elite",
    imoveis: "Imóveis ilimitados",
    destaques: "5 destaques premium incluídos por ciclo de 30 dias (simultâneos na vitrine)",
    vitrine: "Prioridade na vitrine entre anúncios sem destaque pago ativo",
  },
};

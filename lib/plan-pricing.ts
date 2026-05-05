/** Preços dos planos profissionais (checkout Mercado Pago) — benefícios oficiais em `lib/pro-plans-catalog.ts`. */

export type PlanCheckoutId = "start" | "pro" | "plus" | "elite";
export type BillingCycle = "monthly" | "semiannual" | "annual";

/** Mensal = tabela oficial; semestral ≈ 15% OFF (×6×0,85); anual ≈ 20% OFF (×12×0,8). */
const PRICES: Record<PlanCheckoutId, Record<BillingCycle, number>> = {
  start: {
    monthly: 49.9,
    semiannual: 254.49,
    annual: 479.04,
  },
  pro: {
    monthly: 89.9,
    semiannual: 458.49,
    annual: 863.04,
  },
  plus: {
    monthly: 119.9,
    semiannual: 611.49,
    annual: 1151.04,
  },
  elite: {
    monthly: 199.9,
    semiannual: 1019.49,
    annual: 1919.04,
  },
};

const TITLES: Record<PlanCheckoutId, string> = {
  start: "Plano Start (até 10 imóveis) — Busca Imóveis 013",
  pro: "Plano Pro (20 imóveis + 3 destaques/ciclo 30d) — Busca Imóveis 013",
  plus: "Plano Plus (50 imóveis + 5 destaques/ciclo 30d) — Busca Imóveis 013",
  elite: "Plano Elite (ilimitado + 5 destaques/ciclo 30d + vitrine) — Busca Imóveis 013",
};

export function getPlanUnitPrice(planId: PlanCheckoutId, cycle: BillingCycle): number {
  const row = PRICES[planId];
  if (!row) return 0;
  return Number((row[cycle] ?? row.monthly).toFixed(2));
}

export function getPlanCheckoutTitle(planId: PlanCheckoutId): string {
  return TITLES[planId] ?? `Plano ${planId}`;
}

export function periodLabel(cycle: BillingCycle): string {
  switch (cycle) {
    case "semiannual":
      return "semestre";
    case "annual":
      return "ano";
    default:
      return "mês";
  }
}

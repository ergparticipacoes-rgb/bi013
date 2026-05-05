/** Slugs de plano permitidos na query pública (?plan=). */
export const PUBLIC_PLAN_SLUGS = new Set(["free", "start", "pro", "plus", "elite"]);

const BILLING = new Set(["monthly", "semiannual", "annual"]);

/**
 * Monta path interno /planos?... com plano e período (para pós-login/cadastro).
 */
export function buildPlanosReturnPath(
  planId: string | null | undefined,
  billingCycle: string | undefined
): string {
  const p = new URLSearchParams();
  if (planId && PUBLIC_PLAN_SLUGS.has(planId)) p.set("plan", planId);
  if (billingCycle && billingCycle !== "monthly" && BILLING.has(billingCycle)) {
    p.set("billing", billingCycle);
  }
  const qs = p.toString();
  return qs ? `/planos?${qs}` : "/planos";
}

/**
 * Evita open redirect: só paths que começam com /planos (sem protocolo).
 */
export function sanitizePlanosReturnPath(raw: string | null | undefined): string | null {
  if (typeof raw !== "string") return null;
  const s = raw.trim();
  if (!s.startsWith("/planos")) return null;
  if (s.startsWith("//") || s.includes("://") || s.includes("..")) return null;
  return s.length > 512 ? s.slice(0, 512) : s;
}

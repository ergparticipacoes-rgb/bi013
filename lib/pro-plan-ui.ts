/** Metadados de plano comercial profissional — seguro para import em Client Components (sem Mongo). */

export type ProPlanoComercialId = "" | "free" | "start" | "pro" | "plus" | "elite";

export const PRO_PLANOS_ADMIN_OPTIONS: { id: ProPlanoComercialId; label: string; hint: string }[] = [
  { id: "", label: "Nenhum", hint: "Sem plano comercial definido" },
  {
    id: "free",
    label: "Free",
    hint: "Até 3 imóveis — sem destaque premium incluído (ciclo 30d); avulso/upgrade",
  },
  {
    id: "start",
    label: "Start",
    hint: "Até 10 imóveis — sem destaque premium incluído (ciclo 30d); avulso/upgrade",
  },
  {
    id: "pro",
    label: "Pro",
    hint: "Até 20 imóveis — 3 destaques premium incluídos / ciclo 30d",
  },
  {
    id: "plus",
    label: "Plus",
    hint: "Até 50 imóveis — 5 destaques premium incluídos / ciclo 30d",
  },
  {
    id: "elite",
    label: "Elite",
    hint: "Imóveis ilimitados — 5 destaques / ciclo 30d + prioridade na vitrine",
  },
];

export function normalizeProPlanoForAdminSelect(plano: string | null | undefined): ProPlanoComercialId {
  const p = (plano ?? "").trim().toLowerCase();
  if (p === "free" || p === "start" || p === "pro" || p === "plus" || p === "elite") return p;
  return "";
}

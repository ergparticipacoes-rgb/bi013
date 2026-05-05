/**
 * Fonte única de status de leads (CRM) — alinhar UI, filtros, PATCH e validação API.
 */
export const LEAD_STATUS = {
  novo: {
    label: "Novo",
    className: "bg-blue-100 text-blue-700 border-blue-200",
  },
  em_espera: {
    label: "Em espera",
    className: "bg-gray-100 text-gray-700 border-gray-200",
  },
  em_atendimento: {
    label: "Em atendimento",
    className: "bg-yellow-100 text-yellow-700 border-yellow-200",
  },
  atendido: {
    label: "Atendido",
    className: "bg-green-100 text-green-700 border-green-200",
  },
  arquivado: {
    label: "Arquivado",
    className: "bg-zinc-200 text-zinc-700 border-zinc-300",
  },
} as const;

export type LeadStatusKey = keyof typeof LEAD_STATUS;

export const LEAD_STATUS_KEYS: LeadStatusKey[] = [
  "novo",
  "em_espera",
  "em_atendimento",
  "atendido",
  "arquivado",
];

export const ALLOWED_LEAD_STATUS_SET = new Set<string>(LEAD_STATUS_KEYS);

/** Valores aceitos pelo PATCH /api/leads/[id] (espelho da lista oficial). */
export const ALLOWED_LEAD_STATUS_ARRAY = [...LEAD_STATUS_KEYS] as const;

export function isLeadStatusKey(value: string): value is LeadStatusKey {
  return ALLOWED_LEAD_STATUS_SET.has(value);
}

/** Mapeia status legados do banco para o domínio oficial. */
export function normalizeLeadStatus(status: string | undefined | null): LeadStatusKey {
  const s = (status ?? "").trim();
  if (isLeadStatusKey(s)) return s;
  if (s === "contatado" || s === "em_análise") return "em_espera";
  if (s === "negociando" || s === "quente") return "em_atendimento";
  if (s === "fechado" || s === "convertido") return "atendido";
  if (s === "descartado") return "arquivado";
  return "novo";
}

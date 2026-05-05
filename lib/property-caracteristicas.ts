export const CARACTERISTICAS_OPCOES = [
  { label: "Perto da praia", value: "perto_da_praia" },
  { label: "Frente para o mar", value: "frente_mar" },
  { label: "Alto padrão", value: "alto_padrao" },
  { label: "Novo", value: "novo" },
  { label: "Reformado", value: "reformado" },
  { label: "Mobiliado", value: "mobiliado" },
  { label: "Aceita pet", value: "aceita_pet" },
  { label: "Aceita financiamento", value: "aceita_financiamento" },
  { label: "Condomínio fechado", value: "condominio_fechado" },
  { label: "Portaria 24h", value: "portaria_24h" },
  { label: "Lazer completo", value: "lazer_completo" },
  { label: "Oportunidade", value: "oportunidade" },
  { label: "Próximo a mercado/comércio", value: "proximo_comercio" },
] as const;

export type CaracteristicaValue = (typeof CARACTERISTICAS_OPCOES)[number]["value"];

const CARACTERISTICAS_VALUES = new Set<string>(CARACTERISTICAS_OPCOES.map((item) => item.value));

export const CARACTERISTICAS_LABEL_BY_VALUE: Record<string, string> = Object.fromEntries(
  CARACTERISTICAS_OPCOES.map((item) => [item.value, item.label])
);

export function sanitizeCaracteristicas(values: unknown): CaracteristicaValue[] {
  if (!Array.isArray(values)) return [];
  const out = values
    .map((v) => (typeof v === "string" ? v.trim() : ""))
    .filter((v): v is CaracteristicaValue => Boolean(v) && CARACTERISTICAS_VALUES.has(v));
  return Array.from(new Set(out));
}

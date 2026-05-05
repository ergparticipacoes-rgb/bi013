/**
 * Regras de limite de imóveis por plano (alinhado ao painel e ao POST /api/imoveis).
 * Contam anúncios que ocupam vaga: publicados, pendentes de aprovação ou pausados — não rascunho/rejeitado.
 */

/** Status persistidos no MongoDB que ocupam vaga. */
export const DB_STATUS_COUNTING_TOWARD_LIMIT = ["pendente", "publicado", "pausado"] as const;

/**
 * Contagem no front a partir do objeto já mapeado para UI
 * (ex.: "publicado" ou "ativo" quando o mapper normaliza assim).
 */
export function uiStatusCountsTowardLimit(status: string): boolean {
  return ["ativo", "publicado", "pendente", "pausado"].includes(status);
}

export type PropertyLimitState = {
  ilimitado: boolean;
  limiteMax: number;
  /** Quantidade de imóveis que ocupam vaga do plano */
  ativosCount: number;
  cadastroBloqueado: boolean;
  /** ≥ 80% do limite e ainda não bloqueado */
  nearLimit: boolean;
  ratio: number;
};

export function computePropertyLimitState(
  limiteImoveis: number,
  imoveis: { status: string }[]
): PropertyLimitState {
  const ilimitado = limiteImoveis >= 999999;
  const limiteMax = ilimitado ? 999999 : Math.max(0, limiteImoveis);
  const ativosCount = imoveis.filter((i) => uiStatusCountsTowardLimit(i.status)).length;
  const cadastroBloqueado = !ilimitado && (limiteMax === 0 || ativosCount >= limiteMax);
  const ratio = ilimitado || limiteMax === 0 ? 0 : ativosCount / limiteMax;
  const nearLimit = !ilimitado && limiteMax > 0 && ratio >= 0.8 && !cadastroBloqueado;
  return {
    ilimitado,
    limiteMax,
    ativosCount,
    cadastroBloqueado,
    nearLimit,
    ratio,
  };
}

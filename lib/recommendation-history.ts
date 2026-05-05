/**
 * Histórico local (Fase 1) para recomendação contextual — sem login.
 * Chave única versionada; limites leves para não crescer o localStorage.
 *
 * Localização por IP: não implementada; intenção explícita (busca/filtro/visualização) prevalece sobre geo futura.
 */

import type { Imovel } from "@/data/imoveis-demo-expanded";

export const RECOMMENDATION_HISTORY_KEY = "bi013_recommendation_history_v1";
const LEGACY_VIEWED_KEY = "viewedImoveis";

const MAX_VIEWED = 10;
const MAX_SEARCHES = 5;

export type ViewedPropertyEntry = {
  id: string | number;
  cidade: string;
  bairro?: string;
  tipo: string;
  finalidade: Imovel["tipo_negocio"];
  quartos: number;
  /** Valor numérico aproximado (parse do preço exibido), quando possível */
  valorRef?: number;
  isDemo?: boolean;
  at: number;
};

export type RecentSearchEntry = {
  query?: string;
  cidade?: string;
  bairro?: string;
  tipo?: string;
  finalidade?: string;
  valorMin?: number;
  valorMax?: number;
  at: number;
};

export type RecommendationHistoryState = {
  v: 1;
  viewed: ViewedPropertyEntry[];
  searches: RecentSearchEntry[];
};

function emptyState(): RecommendationHistoryState {
  return { v: 1, viewed: [], searches: [] };
}

type LegacyViewed = {
  id: string | number;
  cidade: string;
  tipo: string;
  timestamp: number;
};

function migrateLegacyViewed(): ViewedPropertyEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(LEGACY_VIEWED_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as LegacyViewed[];
    if (!Array.isArray(parsed)) return [];
    return parsed.slice(0, MAX_VIEWED).map((x) => ({
      id: x.id,
      cidade: x.cidade,
      tipo: x.tipo,
      finalidade: "venda",
      quartos: 0,
      at: x.timestamp || Date.now(),
    }));
  } catch {
    return [];
  }
}

export function loadRecommendationHistory(): RecommendationHistoryState {
  if (typeof window === "undefined") return emptyState();
  try {
    const raw = localStorage.getItem(RECOMMENDATION_HISTORY_KEY);
    if (!raw) {
      const migrated = migrateLegacyViewed();
      if (migrated.length === 0) return emptyState();
      const state: RecommendationHistoryState = { v: 1, viewed: migrated, searches: [] };
      saveRecommendationHistory(state);
      return state;
    }
    const parsed = JSON.parse(raw) as RecommendationHistoryState;
    if (!parsed || parsed.v !== 1 || !Array.isArray(parsed.viewed) || !Array.isArray(parsed.searches)) {
      return emptyState();
    }
    return {
      v: 1,
      viewed: parsed.viewed.slice(0, MAX_VIEWED),
      searches: parsed.searches.slice(0, MAX_SEARCHES),
    };
  } catch {
    return emptyState();
  }
}

export function saveRecommendationHistory(state: RecommendationHistoryState): void {
  if (typeof window === "undefined") return;
  try {
    const trimmed: RecommendationHistoryState = {
      v: 1,
      viewed: state.viewed.slice(0, MAX_VIEWED),
      searches: state.searches.slice(0, MAX_SEARCHES),
    };
    localStorage.setItem(RECOMMENDATION_HISTORY_KEY, JSON.stringify(trimmed));
  } catch (e) {
    console.error("recommendation-history: save failed", e);
  }
}

/** Registra visualização completa de um imóvel (vitrine). */
export function recordPropertyView(imovel: Imovel, valorRef?: number | null): void {
  const state = loadRecommendationHistory();
  const entry: ViewedPropertyEntry = {
    id: imovel.id,
    cidade: imovel.cidade,
    bairro: imovel.bairro,
    tipo: imovel.tipo,
    finalidade: imovel.tipo_negocio,
    quartos: imovel.dormitorios ?? 0,
    valorRef: valorRef ?? undefined,
    isDemo: imovel.isDemo,
    at: Date.now(),
  };

  const without = state.viewed.filter((v) => String(v.id) !== String(imovel.id));
  const nextViewed = [entry, ...without]
    .sort((a, b) => b.at - a.at)
    .slice(0, MAX_VIEWED);

  saveRecommendationHistory({ ...state, viewed: nextViewed });
}

/** Registro mínimo (compatível com chamadas antigas). */
export function recordPropertyViewMinimal(
  id: string | number,
  cidade: string,
  tipo: string,
  finalidade: Imovel["tipo_negocio"] = "venda"
): void {
  recordPropertyView({
    id,
    cidade,
    tipo,
    tipo_negocio: finalidade,
    titulo: "",
    preco: "",
    area: 0,
    dormitorios: 0,
    banheiros: 0,
    vagas: 0,
    capa: "",
    imagens: [],
    descricao: "",
    endereco: "",
  });
}

export function recordSearchContext(entry: Omit<RecentSearchEntry, "at">): void {
  const state = loadRecommendationHistory();
  const row: RecentSearchEntry = { ...entry, at: Date.now() };
  const next = [row, ...state.searches.filter((s) => JSON.stringify({ ...s, at: undefined }) !== JSON.stringify({ ...row, at: undefined }))].slice(
    0,
    MAX_SEARCHES
  );
  saveRecommendationHistory({ ...state, searches: next });
}

function isMeaningfulSearchEntry(x: RecentSearchEntry): boolean {
  const cidadeOk = x.cidade && x.cidade !== "todas";
  const tipoOk = x.tipo && x.tipo !== "todos";
  const finOk = x.finalidade && x.finalidade !== "todos";
  const qOk = Boolean(x.query && x.query.trim().length >= 2);
  const bairroOk = Boolean(x.bairro && x.bairro.trim().length >= 2);
  return cidadeOk || tipoOk || finOk || qOk || bairroOk;
}

/**
 * Intenção real para exibir recomendação em contexto (ex.: listagem), não na home.
 * Gatilhos: busca/filtros na sessão; ou ≥2 imóveis vistos; ou ≥1 imóvel visto; ou cidade na listagem
 * com histórico de busca significativo (ex.: após debounce do recordSearchContext).
 */
export function hasRecommendationIntentForListing(
  session: { cidade: string; tipo: string; negocio: string; query: string },
  state?: RecommendationHistoryState
): boolean {
  const s = state ?? loadRecommendationHistory();

  const sessionNarrow =
    (session.query && session.query.trim().length >= 2) ||
    session.tipo !== "todos" ||
    session.negocio !== "todos";

  if (sessionNarrow) return true;
  if (s.viewed.length >= 2) return true;
  if (s.viewed.length >= 1) return true;

  if (session.cidade !== "todas") {
    return s.searches.some(isMeaningfulSearchEntry);
  }

  return false;
}

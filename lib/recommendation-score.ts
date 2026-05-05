/**
 * Motor de score simples (Fase 1) — similaridade contextual.
 * Pesos alinhados ao produto: cidade, bairro, finalidade, tipo, preço, quartos, destaque.
 *
 * Fase 2: localização aproximada por IP como fallback — não implementada aqui.
 */

import type { Imovel } from "@/data/imoveis-demo-expanded";
import type { RecommendationHistoryState } from "@/lib/recommendation-history";

const W_CIDADE = 40;
const W_BAIRRO = 25;
const W_FINALIDADE = 20;
const W_TIPO = 15;
const W_PRECO = 15;
const W_QUARTOS = 10;
const W_DESTAQUE = 5;

export type ScoreContext = {
  cidade?: string;
  bairro?: string;
  finalidade?: string;
  tipo?: string;
  valorRef?: number;
  quartosRef?: number;
};

/** Parse heurístico de strings tipo "R$ 1.234.567" ou "R$ 1.234/mês". */
export function parsePrecoBRL(preco: string): number | null {
  if (!preco || typeof preco !== "string") return null;
  const digits = preco.replace(/\D/g, "");
  if (!digits) return null;
  const n = Number(digits);
  return Number.isFinite(n) && n > 0 ? n : null;
}

function normTipo(t: string | undefined): string {
  return (t || "").trim().toLowerCase();
}

function normCidade(c: string | undefined): string {
  return (c || "").trim().toLowerCase();
}

function normBairro(b: string | undefined): string {
  return (b || "").trim().toLowerCase();
}

function priceProximityScore(candidateVal: number | null, ref: number | undefined): number {
  if (candidateVal == null || ref == null || ref <= 0) return 0;
  const lo = ref * 0.65;
  const hi = ref * 1.45;
  if (candidateVal < lo || candidateVal > hi) return 0;
  const ratio = candidateVal / ref;
  const dist = Math.abs(Math.log(Math.max(ratio, 0.01)));
  const tight = Math.max(0, 1 - dist / 0.35);
  return W_PRECO * tight;
}

function quartosScore(q: number, ref: number | undefined): number {
  if (ref == null || ref < 0) return 0;
  const d = Math.abs((q ?? 0) - ref);
  if (d === 0) return W_QUARTOS;
  if (d === 1) return W_QUARTOS * 0.65;
  if (d === 2) return W_QUARTOS * 0.35;
  return 0;
}

export function scoreImovelAgainstContext(imovel: Imovel, ctx: ScoreContext): number {
  let score = 0;
  const cCid = normCidade(ctx.cidade);
  const iCid = normCidade(imovel.cidade);
  if (cCid && iCid && cCid === iCid) score += W_CIDADE;

  const cBai = normBairro(ctx.bairro);
  const iBai = normBairro(imovel.bairro);
  if (cBai && iBai && cBai === iBai) score += W_BAIRRO;

  if (ctx.finalidade && imovel.tipo_negocio === ctx.finalidade) score += W_FINALIDADE;

  const ct = normTipo(ctx.tipo);
  const it = normTipo(imovel.tipo);
  if (ct && it && ct === it) score += W_TIPO;

  score += priceProximityScore(parsePrecoBRL(imovel.preco), ctx.valorRef);
  score += quartosScore(imovel.dormitorios ?? 0, ctx.quartosRef);

  if (imovel.destaque) score += W_DESTAQUE;

  return score;
}

function median(nums: number[]): number | undefined {
  if (!nums.length) return undefined;
  const s = [...nums].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

export function buildContextFromHistory(history: RecommendationHistoryState): ScoreContext {
  const lastView = history.viewed[0];
  const ctx: ScoreContext = {};

  if (lastView) {
    ctx.cidade = lastView.cidade;
    ctx.bairro = lastView.bairro;
    ctx.finalidade = lastView.finalidade;
    ctx.tipo = lastView.tipo;
    ctx.valorRef = lastView.valorRef;
    ctx.quartosRef = lastView.quartos;
  }

  const search = history.searches[0];
  if (search) {
    if (!ctx.cidade && search.cidade && search.cidade !== "todas") ctx.cidade = search.cidade;
    if (!ctx.tipo && search.tipo && search.tipo !== "todos") ctx.tipo = search.tipo;
    if (!ctx.finalidade && search.finalidade && search.finalidade !== "todos") ctx.finalidade = search.finalidade;
    if (!ctx.bairro && search.bairro) ctx.bairro = search.bairro;
    if (search.valorMin != null && search.valorMax != null) {
      ctx.valorRef = ctx.valorRef ?? (search.valorMin + search.valorMax) / 2;
    }
  }

  const vals = history.viewed.map((v) => v.valorRef).filter((n): n is number => typeof n === "number" && n > 0);
  if (vals.length >= 2) ctx.valorRef = ctx.valorRef ?? median(vals);

  return ctx;
}

export function imovelToContext(imovel: Imovel): ScoreContext {
  return {
    cidade: imovel.cidade,
    bairro: imovel.bairro,
    finalidade: imovel.tipo_negocio,
    tipo: imovel.tipo,
    valorRef: parsePrecoBRL(imovel.preco) ?? undefined,
    quartosRef: imovel.dormitorios,
  };
}

/** Mescla contexto de histórico com o imóvel atual (detalhe): o atual prevalece nos campos preenchidos. */
export function mergeContexts(base: ScoreContext, override: ScoreContext): ScoreContext {
  return {
    cidade: override.cidade || base.cidade,
    bairro: override.bairro || base.bairro,
    finalidade: override.finalidade || base.finalidade,
    tipo: override.tipo || base.tipo,
    valorRef: override.valorRef ?? base.valorRef,
    quartosRef: override.quartosRef ?? base.quartosRef,
  };
}

export type RankedImovel = { imovel: Imovel; score: number };

export function rankImoveisByContext(
  imoveis: Imovel[],
  ctx: ScoreContext,
  options: { excludeIds?: Set<string | number>; limit: number; minScore?: number }
): RankedImovel[] {
  const exclude = options.excludeIds ?? new Set();
  const minScore = options.minScore ?? 0;

  const ranked: RankedImovel[] = imoveis
    .filter((i) => !exclude.has(i.id) && !exclude.has(String(i.id)))
    .map((imovel) => ({
      imovel,
      score: scoreImovelAgainstContext(imovel, ctx),
    }))
    .filter((x) => x.score >= minScore)
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      const da = a.imovel.isDemo ? 1 : 0;
      const db = b.imovel.isDemo ? 1 : 0;
      if (da !== db) return da - db;
      const fa = a.imovel.destaque ? 1 : 0;
      const fb = b.imovel.destaque ? 1 : 0;
      return fb - fa;
    });

  return ranked.slice(0, options.limit);
}

/** Complementa ranking até `limit` com imóveis da mesma cidade (score 0), ainda respeitando exclude e demo depois. */
export function ensureMinimumRecommendations(
  imoveis: Imovel[],
  ranked: RankedImovel[],
  ctx: ScoreContext,
  options: { excludeIds: Set<string | number>; limit: number }
): Imovel[] {
  const out = ranked.map((r) => r.imovel);
  const seen = new Set(out.map((i) => String(i.id)));
  const exclude = options.excludeIds;

  const sameCity = normCidade(ctx.cidade);
  const filler = imoveis
    .filter((i) => {
      if (exclude.has(i.id) || exclude.has(String(i.id))) return false;
      if (seen.has(String(i.id))) return false;
      if (!sameCity) return true;
      return normCidade(i.cidade) === sameCity;
    })
    .sort((a, b) => {
      const da = a.isDemo ? 1 : 0;
      const db = b.isDemo ? 1 : 0;
      if (da !== db) return da - db;
      return (b.destaque ? 1 : 0) - (a.destaque ? 1 : 0);
    });

  for (const im of filler) {
    if (out.length >= options.limit) break;
    out.push(im);
    seen.add(String(im.id));
  }

  if (out.length < options.limit) {
    for (const im of imoveis) {
      if (out.length >= options.limit) break;
      if (exclude.has(im.id) || exclude.has(String(im.id))) continue;
      if (seen.has(String(im.id))) continue;
      out.push(im);
      seen.add(String(im.id));
    }
  }

  return out.slice(0, options.limit);
}

export function rankForPropertyDetail(all: Imovel[], atual: Imovel, history: RecommendationHistoryState, limit = 6): Imovel[] {
  const histCtx = buildContextFromHistory(history);
  const curCtx = imovelToContext(atual);
  const ctx = mergeContexts(histCtx, curCtx);
  const exclude = new Set<string | number>([atual.id, String(atual.id)]);

  const strict = rankImoveisByContext(all, ctx, { excludeIds: exclude, limit: limit * 2, minScore: 1 });
  const pool = strict.length >= 2 ? strict : rankImoveisByContext(all, ctx, { excludeIds: exclude, limit: limit * 2, minScore: 0 });
  return ensureMinimumRecommendations(all, pool, ctx, { excludeIds: exclude, limit }).slice(0, limit);
}

/** Reservado (ex. vitrine futura). Nesta fase a home não exibe bloco de recomendação (UX). */
export function rankForHome(all: Imovel[], history: RecommendationHistoryState, limit = 8): Imovel[] {
  const ctx = buildContextFromHistory(history);
  const exclude = new Set(history.viewed.map((v) => String(v.id)));
  const ranked = rankImoveisByContext(all, ctx, { excludeIds: exclude, limit: limit * 2, minScore: 15 });
  const topScore = ranked[0]?.score ?? 0;
  if (topScore < 15 || ranked.length === 0) return [];
  return ensureMinimumRecommendations(all, ranked, ctx, { excludeIds: exclude, limit }).slice(0, limit);
}

export function rankForListingRegion(
  all: Imovel[],
  history: RecommendationHistoryState,
  filters: { cidade: string; tipo: string; negocio: string },
  limit = 6
): Imovel[] {
  const hist = buildContextFromHistory(history);
  const ctx: ScoreContext = { ...hist };
  if (filters.cidade && filters.cidade !== "todas") ctx.cidade = filters.cidade;
  if (filters.tipo && filters.tipo !== "todos") ctx.tipo = filters.tipo;
  if (filters.negocio && filters.negocio !== "todos") ctx.finalidade = filters.negocio;

  const exclude = new Set(history.viewed.map((v) => String(v.id)));
  const ranked = rankImoveisByContext(all, ctx, { excludeIds: exclude, limit: limit * 2, minScore: 20 });
  if (ranked.length === 0) {
    const soft = rankImoveisByContext(all, ctx, { excludeIds: exclude, limit: limit * 2, minScore: 0 });
    return ensureMinimumRecommendations(all, soft, ctx, { excludeIds: exclude, limit }).slice(0, limit);
  }
  return ensureMinimumRecommendations(all, ranked, ctx, { excludeIds: exclude, limit }).slice(0, limit);
}

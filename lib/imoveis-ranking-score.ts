import { isDestaqueAtivo } from "@/lib/property-destaque";

/** Desligar para voltar à ordem apenas do aggregate (`vitrineSortStages`). */
export const ENABLE_SMART_RANKING = true;

type MongoLikeDoc = Record<string, unknown>;

function imagensCount(doc: MongoLikeDoc): number {
  const imgs = doc.imagens;
  return Array.isArray(imgs) ? imgs.length : 0;
}

function caracteristicasCount(doc: MongoLikeDoc): number {
  const c = doc.caracteristicas;
  if (!Array.isArray(c)) return 0;
  return c.filter((x) => typeof x === "string" && x.trim()).length;
}

function destaqueFimMs(doc: MongoLikeDoc): number {
  const raw = doc.destaqueFim;
  if (raw == null) return 0;
  const d = raw instanceof Date ? raw : new Date(String(raw));
  const t = d.getTime();
  return Number.isFinite(t) ? t : 0;
}

/**
 * Score secundário (após separar destaque ativo) — qualidade do anúncio.
 * Usa documento Mongo cru (antes de `mongoPropertyToImovel`).
 */
export function calculateMongoDocScore(doc: MongoLikeDoc): number {
  let score = 0;

  if (isDestaqueAtivo(doc as { destaque?: boolean; destaqueFim?: Date | string | null })) {
    score += 100;
  }

  if (doc.destaqueFim != null && isDestaqueAtivo(doc as { destaque?: boolean; destaqueFim?: Date | string | null })) {
    score += 20;
  }

  const nCar = caracteristicasCount(doc);
  if (nCar) score += nCar * 2;

  const nImg = imagensCount(doc);
  if (nImg) score += Math.min(nImg, 20);

  return score;
}

function destaqueAtivoFlag(doc: MongoLikeDoc): boolean {
  return isDestaqueAtivo(doc as { destaque?: boolean; destaqueFim?: Date | string | null });
}

function createdAtMs(doc: MongoLikeDoc): number {
  const raw = doc.createdAt;
  if (raw instanceof Date) return raw.getTime();
  if (typeof raw === "string" || typeof raw === "number") {
    const d = new Date(raw);
    return Number.isFinite(d.getTime()) ? d.getTime() : 0;
  }
  return 0;
}

/**
 * Ordena cópia dos documentos: destaque ativo primeiro; depois score; depois `destaqueFim` mais distante; por fim mais recente.
 */
export function sortPublishedDocsBySmartRanking<T extends MongoLikeDoc>(docs: T[], enabled = ENABLE_SMART_RANKING): T[] {
  if (!enabled || docs.length <= 1) return [...docs];

  const scored = docs.map((d) => ({
    d,
    featured: destaqueAtivoFlag(d) ? 1 : 0,
    score: calculateMongoDocScore(d),
    fim: destaqueFimMs(d),
    created: createdAtMs(d),
  }));

  scored.sort((a, b) => {
    if (a.featured !== b.featured) return b.featured - a.featured;
    if (a.score !== b.score) return b.score - a.score;
    if (a.fim !== b.fim) return b.fim - a.fim;
    return b.created - a.created;
  });

  return scored.map((x) => x.d);
}

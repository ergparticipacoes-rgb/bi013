/**
 * Rótulos de movimento da plataforma com base apenas em timestamps reais (Mongo).
 * Não usa contagens de visualizações ou “interessados”.
 */

export type PropertyRecencyKind = "novo" | "adicionado_recente" | "atualizado_recente";

const DAY_MS = 86_400_000;

export function parseIsoDate(iso: string | undefined | null): Date | null {
  if (iso == null || typeof iso !== "string" || !iso.trim()) return null;
  const d = new Date(iso.trim());
  return Number.isNaN(d.getTime()) ? null : d;
}

/**
 * Uma etiqueta por card, por prioridade:
 * 1. Novo — criado há no máximo 7 dias
 * 2. Atualizado recentemente — `updatedAt` há no máximo 15 dias, com alteração real ≥ 1 dia após a criação,
 *    e anúncio com mais de 7 dias (não compete com “Novo”)
 * 3. Adicionado recentemente — criado há mais de 7 e no máximo 30 dias, sem rótulo de atualização acima
 */
export function getPropertyRecencyKind(
  createdAt: Date | null,
  updatedAt: Date | null,
  now = new Date()
): PropertyRecencyKind | null {
  if (!createdAt) return null;
  const daysSinceCreate = (now.getTime() - createdAt.getTime()) / DAY_MS;
  if (daysSinceCreate < 0 || !Number.isFinite(daysSinceCreate)) return null;

  if (daysSinceCreate <= 7) return "novo";

  if (updatedAt && !Number.isNaN(updatedAt.getTime())) {
    const daysSinceUpdate = (now.getTime() - updatedAt.getTime()) / DAY_MS;
    const materiallyUpdated = updatedAt.getTime() - createdAt.getTime() >= DAY_MS;
    if (materiallyUpdated && daysSinceUpdate <= 15 && daysSinceUpdate >= 0) {
      return "atualizado_recente";
    }
  }

  if (daysSinceCreate <= 30) return "adicionado_recente";

  return null;
}

export const PROPERTY_RECENCY_LABEL_PT: Record<PropertyRecencyKind, string> = {
  novo: "Novo",
  adicionado_recente: "Adicionado recentemente",
  atualizado_recente: "Atualizado recentemente",
};

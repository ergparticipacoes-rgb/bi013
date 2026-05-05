import { ObjectId } from "mongodb";
import Property from "@/lib/models/Property";
import { officialHighlightSlotsIncludedPerCycle } from "@/lib/pro-plans-catalog";
import { ensureProfessionalHighlightCycle } from "@/lib/highlight-cycle";

/** Destaque consumindo cota do ciclo do plano (não confundir com compra avulsa MP). */
export const DESTAQUE_ORIGEM_INCLUSO = "incluso_ciclo" as const;
/** Destaque pago à parte (Mercado Pago). */
export const DESTAQUE_ORIGEM_AVULSO = "compra_avulsa" as const;
/** Destaque operacional aplicado pelo admin (não conta na cota do plano). */
export const DESTAQUE_ORIGEM_ADMIN_MANUAL = "admin_manual" as const;

export type DestaqueOrigem =
  | typeof DESTAQUE_ORIGEM_INCLUSO
  | typeof DESTAQUE_ORIGEM_AVULSO
  | typeof DESTAQUE_ORIGEM_ADMIN_MANUAL;

export function getIncludedHighlightSlotsForPlan(plano: string | null): number {
  return officialHighlightSlotsIncludedPerCycle(plano);
}

export type HighlightUsageSummary = {
  /** Cota do ciclo atual (persistida em `user.highlights_included`). */
  includedSlots: number;
  /** Imóveis com destaque ativo (qualquer origem). */
  activeHighlights: number;
  /** Vagas de destaque incluso ainda disponíveis neste ciclo (simultâneas). */
  remainingSlots: number;
  /** Destaques ativos contabilizados na cota do ciclo (origem incluso + mesma `highlight_cycle_key`). */
  activeIncludedInCycle: number;
  highlight_cycle_start: Date | null;
  highlight_cycle_end: Date | null;
  highlight_cycle_key: number;
};

export async function countActiveHighlightsAnyOrigin(userId: string): Promise<number> {
  const now = new Date();
  return Property.countDocuments({
    $or: [{ userId }, { "contato.userId": userId }],
    destaque: true,
    destaqueFim: { $gt: now },
  });
}

export async function countActiveIncludedInUserCycle(userId: string, cycleKey: number): Promise<number> {
  if (!cycleKey) return 0;
  const now = new Date();
  return Property.countDocuments({
    $or: [{ userId }, { "contato.userId": userId }],
    destaque: true,
    destaqueFim: { $gt: now },
    destaqueOrigem: DESTAQUE_ORIGEM_INCLUSO,
    destaqueCicloKey: cycleKey,
  });
}

/**
 * Destaques premium: cotas incluídas por ciclo de 30 dias corridos no usuário.
 * Destaque avulso (MP) não consome `remainingSlots` do plano.
 */
export async function computeHighlightUsageForProfessional(userId: string): Promise<HighlightUsageSummary> {
  const user = await ensureProfessionalHighlightCycle(userId);
  if (!user) {
    return {
      includedSlots: 0,
      activeHighlights: 0,
      remainingSlots: 0,
      activeIncludedInCycle: 0,
      highlight_cycle_start: null,
      highlight_cycle_end: null,
      highlight_cycle_key: 0,
    };
  }

  const plano = user.plano ?? null;
  const includedFromPlan = officialHighlightSlotsIncludedPerCycle(plano);
  const included =
    typeof user.highlights_included === "number" ? user.highlights_included : includedFromPlan;

  const cycleKey = typeof user.highlight_cycle_key === "number" ? user.highlight_cycle_key : 0;

  const [activeHighlights, activeIncludedInCycle] = await Promise.all([
    countActiveHighlightsAnyOrigin(userId),
    countActiveIncludedInUserCycle(userId, cycleKey),
  ]);

  const remainingSlots = Math.max(0, included - activeIncludedInCycle);

  return {
    includedSlots: included,
    activeHighlights,
    remainingSlots,
    activeIncludedInCycle,
    highlight_cycle_start: user.highlight_cycle_start ?? null,
    highlight_cycle_end: user.highlight_cycle_end ?? null,
    highlight_cycle_key: cycleKey,
  };
}

/** Uso apenas para validar dono (mesma regra do webhook). */
export async function userOwnsProperty(propertyId: string, userId: string): Promise<boolean> {
  if (!ObjectId.isValid(propertyId) || !ObjectId.isValid(userId)) return false;
  const doc = await Property.findById(propertyId).lean();
  if (!doc) return false;
  const uid = (doc as { userId?: string }).userId;
  const cuid = (doc as { contato?: { userId?: string } }).contato?.userId;
  return cuid === userId || uid === userId;
}

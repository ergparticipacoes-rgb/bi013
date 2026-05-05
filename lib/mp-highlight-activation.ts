import { ObjectId } from "mongodb";
import Property from "@/lib/models/Property";
import { getHighlightPrice, isAllowedHighlightDuration } from "@/lib/highlight-pricing";
import { DESTAQUE_ORIGEM_AVULSO } from "@/lib/plan-highlight-quota";
export function parseHighlightExternalReference(ref: string | undefined): {
  userId: string;
  propertyId: string;
  durationDays: number;
} | null {
  if (!ref?.startsWith("bi013-highlight|")) return null;
  const parts = ref.split("|");
  if (parts.length !== 4) return null;
  const [, userId, propertyId, durStr] = parts;
  if (!ObjectId.isValid(userId) || !ObjectId.isValid(propertyId)) return null;
  const durationDays = parseInt(durStr, 10);
  if (!isAllowedHighlightDuration(durationDays)) return null;
  return { userId, propertyId, durationDays };
}

export function parseHighlightMetadata(meta: unknown): {
  userId: string;
  propertyId: string;
  durationDays: number;
} | null {
  if (!meta || typeof meta !== "object") return null;
  const m = meta as Record<string, unknown>;
  if (m.bi013_kind !== "highlight") return null;
  const uid = m.bi013_user_id;
  const pid = m.bi013_property_id;
  const d = m.bi013_duration_days;
  if (typeof uid !== "string" || typeof pid !== "string") return null;
  if (!ObjectId.isValid(uid) || !ObjectId.isValid(pid)) return null;
  const durationDays = typeof d === "string" ? parseInt(d, 10) : typeof d === "number" ? d : NaN;
  if (!isAllowedHighlightDuration(durationDays)) return null;
  return { userId: uid, propertyId: pid, durationDays };
}

/**
 * Após pagamento aprovado: marca destaque no imóvel (dono validado).
 */
export async function activatePropertyHighlightFromPayment(
  userId: string,
  propertyId: string,
  durationDays: number
): Promise<boolean> {
  if (!isAllowedHighlightDuration(durationDays)) return false;

  const ownerOk = await verifyPropertyOwnedByUser(propertyId, userId);
  if (!ownerOk) return false;

  const now = new Date();
  const fim = new Date(now);
  fim.setDate(fim.getDate() + durationDays);

  const r = await Property.updateOne(
    { _id: new ObjectId(propertyId) },
    {
      $set: {
        destaque: true,
        destaqueInicio: now,
        destaqueFim: fim,
        destaqueOrigem: DESTAQUE_ORIGEM_AVULSO,
        updatedAt: now,
      },
      $unset: { destaqueCicloKey: "" },
    }
  );

  return r.matchedCount > 0;
}

async function verifyPropertyOwnedByUser(propertyId: string, userId: string): Promise<boolean> {
  const doc = await Property.findById(propertyId).lean();
  if (!doc) return false;
  const uid = (doc as { userId?: string }).userId;
  const cuid = (doc as { contato?: { userId?: string } }).contato?.userId;
  return cuid === userId || uid === userId;
}

/** Valida valor pago x preço esperado (centavos). */
export function highlightAmountMatchesDuration(
  transactionAmount: number | undefined,
  durationDays: number
): boolean {
  if (transactionAmount == null || !isAllowedHighlightDuration(durationDays)) return false;
  const expected = getHighlightPrice(durationDays);
  return Math.abs(transactionAmount - expected) < 0.02;
}

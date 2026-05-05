import { ObjectId } from "mongodb";
import { defaultLimiteImoveis, getUsersCollection } from "@/lib/users";
import type { PlanCheckoutId } from "@/lib/plan-pricing";
import { getPlanUnitPrice } from "@/lib/plan-pricing";
import { initializeHighlightCycleOnPlanActivation } from "@/lib/highlight-cycle";
import { connectMongo } from "@/lib/db";
import Subscription from "@/lib/models/Subscription";
import { getNextExpirationDate } from "@/lib/payments";
import type { BillingCycle } from "@/lib/plan-pricing";
/** Limites e cotas oficiais: `lib/pro-plans-catalog.ts` + `defaultLimiteImoveis`. */

const ALLOWED = new Set<string>(["start", "pro", "plus", "elite"]);

export function parseExternalReference(ref: string | undefined): {
  userId: string;
  planId: PlanCheckoutId;
} | null {
  if (!ref?.startsWith("bi013|")) return null;
  const parts = ref.split("|");
  if (parts.length !== 4) return null;
  const [, userId, planId] = parts;
  if (!ObjectId.isValid(userId)) return null;
  if (!ALLOWED.has(planId)) return null;
  return { userId, planId: planId as PlanCheckoutId };
}

export function parsePaymentMetadata(meta: unknown): {
  userId: string;
  planId: PlanCheckoutId;
} | null {
  if (!meta || typeof meta !== "object") return null;
  const m = meta as Record<string, unknown>;
  const uid = m.bi013_user_id;
  const pid = m.bi013_plan_id;
  if (typeof uid !== "string" || typeof pid !== "string") return null;
  if (!ObjectId.isValid(uid) || !ALLOWED.has(pid)) return null;
  return { userId: uid, planId: pid as PlanCheckoutId };
}

/**
 * Ativa plano no Mongo após pagamento aprovado (somente usuário profissional).
 */
export async function activateProfessionalPlanFromPayment(
  userId: string,
  planId: PlanCheckoutId,
  billingCycle?: BillingCycle | null
) {
  const users = await getUsersCollection();
  const limite = defaultLimiteImoveis("profissional", planId);
  const now = new Date();
  const resolvedCycle = billingCycle ?? "monthly";
  const expiresAt = getNextExpirationDate(now, resolvedCycle);
  const r = await users.updateOne(
    { _id: new ObjectId(userId), role: "profissional" },
    { $set: { plano: planId, limite_imoveis: limite, status: "ativo", updatedAt: now } }
  );
  if (r.matchedCount > 0) {
    await initializeHighlightCycleOnPlanActivation(userId, planId);
    await connectMongo();
    await Subscription.findOneAndUpdate(
      { userId },
      {
        $set: {
          userId,
          planId,
          valorMensal: getPlanUnitPrice(planId, resolvedCycle),
          expiresAt,
          status: "active",
          updatedAt: now,
        },
      },
      { upsert: true }
    );
  }
  return r.matchedCount > 0;
}

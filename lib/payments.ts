import type { Collection } from "mongodb";
import { ObjectId } from "mongodb";
import clientPromise from "@/lib/mongodb";
import type {
  PaymentDocument,
  PaymentStatus,
  PendingExtraListingPaymentInput,
  PendingHighlightPaymentInput,
  PendingPlanPaymentInput,
} from "@/types/payment";
import { parseExternalReference, parsePaymentMetadata } from "@/lib/mp-plan-activation";
import {
  parseHighlightExternalReference,
  parseHighlightMetadata,
} from "@/lib/mp-highlight-activation";
import type { BillingCycle, PlanCheckoutId } from "@/lib/plan-pricing";
import { getPlanUnitPrice } from "@/lib/plan-pricing";
import { getHighlightPrice, type HighlightDurationDays } from "@/lib/highlight-pricing";

export const PAYMENTS_COLLECTION = "payments";

export async function getPaymentsCollection(): Promise<Collection<PaymentDocument>> {
  const client = await clientPromise;
  return client.db("bi013").collection<PaymentDocument>(PAYMENTS_COLLECTION);
}

const ALLOWED_CYCLES: BillingCycle[] = ["monthly", "semiannual", "annual"];

export function getNextExpirationDate(currentDate: Date, billingCycle?: BillingCycle | null): Date {
  const safeCycle: BillingCycle = billingCycle ?? "monthly";
  const next = new Date(currentDate);
  if (safeCycle === "semiannual") {
    next.setMonth(next.getMonth() + 6);
    return next;
  }
  if (safeCycle === "annual") {
    next.setMonth(next.getMonth() + 12);
    return next;
  }
  next.setDate(next.getDate() + 30);
  return next;
}

function parsePlanRefWithCycle(ref: string): {
  userId: string;
  planId: PlanCheckoutId;
  billingCycle: BillingCycle;
} | null {
  const base = parseExternalReference(ref);
  if (!base) return null;
  const parts = ref.split("|");
  const cycle = parts[3] as BillingCycle;
  if (!ALLOWED_CYCLES.includes(cycle)) return null;
  return { userId: base.userId, planId: base.planId, billingCycle: cycle };
}

/** Mapeia status do Mercado Pago para o domínio BI013. */
export function mapMercadoPagoStatus(mpStatus: string | undefined): PaymentStatus {
  const s = (mpStatus ?? "").toLowerCase();
  if (s === "approved" || s === "authorized") return "approved";
  if (s === "cancelled") return "cancelled";
  if (s === "refunded" || s === "charged_back" || s === "chargedback") {
    return "refunded";
  }
  if (s === "rejected") {
    return "rejected";
  }
  return "pending";
}

type MpPaymentShape = {
  id?: number | string;
  status?: string;
  external_reference?: string | null;
  transaction_amount?: number;
  metadata?: unknown;
  date_approved?: string | null;
  date_last_updated?: string | null;
};

function buildPaymentFromWebhook(payment: MpPaymentShape): PaymentDocument | null {
  const ref = (payment.external_reference ?? "").trim();
  const providerPaymentId = payment.id != null ? String(payment.id) : null;
  const rawStatus = payment.status ?? "";
  const mapped = mapMercadoPagoStatus(rawStatus);
  const now = new Date();
  const amount =
    typeof payment.transaction_amount === "number" && Number.isFinite(payment.transaction_amount)
      ? payment.transaction_amount
      : 0;

  const approvedAt =
    mapped === "approved"
      ? payment.date_approved
        ? new Date(payment.date_approved)
        : now
      : null;

  if (ref.startsWith("bi013-highlight|")) {
    const hp = parseHighlightExternalReference(ref) || parseHighlightMetadata(payment.metadata);
    if (!hp) return null;
    const expected = getHighlightPrice(hp.durationDays as HighlightDurationDays);
    const meta = payment.metadata as Record<string, unknown> | undefined;
    const roleFromMeta = meta?.bi013_user_role;
    const role =
      roleFromMeta === "profissional"
        ? "profissional"
        : roleFromMeta === "particular"
          ? "particular"
          : "particular";
    return {
      userId: hp.userId,
      role,
      kind: "highlight",
      planId: null,
      propertyId: hp.propertyId,
      durationDays: hp.durationDays,
      billingCycle: null,
      amount: amount || expected,
      currency: "BRL",
      provider: "mercadopago",
      providerPaymentId,
      providerPreferenceId: null,
      externalReference: ref,
      status: mapped,
      approvedAt,
      rawStatus: rawStatus || null,
      fulfillmentApplied: false,
      createdAt: now,
      updatedAt: now,
    };
  }

  if (ref.startsWith("bi013-extra-listing|")) {
    const parts = ref.split("|");
    const userId = parts[1]?.trim() || "";
    if (!userId) return null;
    return {
      userId,
      role: "particular",
      kind: "extra_listing",
      planId: "extra_listing",
      propertyId: null,
      durationDays: null,
      billingCycle: null,
      amount: amount || 0,
      currency: "BRL",
      provider: "mercadopago",
      providerPaymentId,
      providerPreferenceId: null,
      externalReference: ref,
      status: mapped,
      approvedAt,
      rawStatus: rawStatus || null,
      fulfillmentApplied: false,
      createdAt: now,
      updatedAt: now,
    };
  }

  if (ref.startsWith("bi013-reactivation|")) {
    const parts = ref.split("|");
    const userId = parts[1]?.trim() || "";
    const propertyId = parts[2]?.trim() || "";
    if (!userId || !propertyId) return null;
    return {
      userId,
      role: "particular",
      kind: "reactivation",
      planId: "reativacao-imovel-30d",
      propertyId,
      durationDays: 30,
      billingCycle: null,
      amount: amount || 19.9,
      currency: "BRL",
      provider: "mercadopago",
      providerPaymentId,
      providerPreferenceId: null,
      externalReference: ref,
      status: mapped,
      approvedAt,
      rawStatus: rawStatus || null,
      fulfillmentApplied: false,
      createdAt: now,
      updatedAt: now,
    };
  }

  const planFromRef = parsePlanRefWithCycle(ref);
  const fromMeta = parsePaymentMetadata(payment.metadata);
  const resolved = planFromRef
    ? { userId: planFromRef.userId, planId: planFromRef.planId, billingCycle: planFromRef.billingCycle }
    : fromMeta
      ? { userId: fromMeta.userId, planId: fromMeta.planId, billingCycle: null as BillingCycle | null }
      : null;
  if (!resolved) return null;

  const billingCycle =
    resolved.billingCycle ??
    (() => {
      const m = payment.metadata as Record<string, unknown> | undefined;
      const c = m?.bi013_billing_cycle;
      return typeof c === "string" && ALLOWED_CYCLES.includes(c as BillingCycle)
        ? (c as BillingCycle)
        : null;
    })();

  const expectedAmount =
    billingCycle != null ? getPlanUnitPrice(resolved.planId, billingCycle) : amount || 0;

  return {
    userId: resolved.userId,
    role: "profissional",
    kind: "plan",
    planId: resolved.planId,
    propertyId: null,
    durationDays: null,
    billingCycle,
    amount: amount || expectedAmount,
    currency: "BRL",
    provider: "mercadopago",
    providerPaymentId,
    providerPreferenceId: null,
    externalReference: ref,
    status: mapped,
    approvedAt,
    rawStatus: rawStatus || null,
    fulfillmentApplied: false,
    createdAt: now,
    updatedAt: now,
  };
}

/**
 * Localiza documento existente: primeiro por ID do pagamento MP, depois por referência pendente/recente.
 */
async function findPaymentDocForWebhook(
  col: Collection<PaymentDocument>,
  providerPaymentId: string,
  externalReference: string
): Promise<PaymentDocument | null> {
  if (providerPaymentId) {
    const byPid = await col.findOne({ providerPaymentId });
    if (byPid) return byPid;
  }
  if (externalReference) {
    const pending = await col.findOne(
      { externalReference, status: "pending" },
      { sort: { createdAt: -1 } }
    );
    if (pending) return pending;
    return col.findOne({ externalReference }, { sort: { createdAt: -1 } });
  }
  return null;
}

/**
 * Atualiza ou cria registro financeiro a partir da resposta da API de pagamentos do MP.
 * Idempotente: reprocessar o mesmo pagamento apenas atualiza campos.
 */
export async function syncPaymentFromMercadoPago(
  payment: MpPaymentShape
): Promise<PaymentDocument | null> {
  const col = await getPaymentsCollection();
  const providerPaymentId = payment.id != null ? String(payment.id) : "";
  const ref = (payment.external_reference ?? "").trim();
  const rawStatus = payment.status ?? "";
  const mapped = mapMercadoPagoStatus(rawStatus);
  const now = new Date();

  let existing = await findPaymentDocForWebhook(col, providerPaymentId, ref);

  if (!existing && (ref || providerPaymentId)) {
    const built = buildPaymentFromWebhook(payment);
    if (built) {
      const ins = await col.insertOne(built);
      existing = { ...built, _id: ins.insertedId };
    }
  }

  if (!existing?._id) {
    return existing;
  }

  let nextApprovedAt = existing.approvedAt ?? null;
  if (mapped === "approved") {
    nextApprovedAt =
      existing.approvedAt ??
      (payment.date_approved ? new Date(payment.date_approved) : now);
  }

  const nextProviderPid = providerPaymentId || existing.providerPaymentId || null;

  await col.updateOne(
    { _id: existing._id },
    {
      $set: {
        providerPaymentId: nextProviderPid,
        rawStatus: rawStatus || null,
        status: mapped,
        approvedAt: nextApprovedAt,
        updatedAt: now,
        ...(typeof payment.transaction_amount === "number" && {
          amount: payment.transaction_amount,
        }),
      },
    }
  );

  return (await col.findOne({ _id: existing._id })) ?? null;
}

export async function insertPendingPlanPayment(input: PendingPlanPaymentInput): Promise<void> {
  const col = await getPaymentsCollection();
  const now = new Date();
  const doc: PaymentDocument = {
    userId: input.userId,
    role: input.role,
    kind: "plan",
    planId: input.planId,
    propertyId: null,
    durationDays: null,
    billingCycle: input.billingCycle,
    amount: input.amount,
    currency: "BRL",
    provider: "mercadopago",
    providerPaymentId: null,
    providerPreferenceId: input.providerPreferenceId,
    externalReference: input.externalReference,
    status: "pending",
    approvedAt: null,
    rawStatus: null,
    fulfillmentApplied: false,
    createdAt: now,
    updatedAt: now,
  };
  await col.insertOne(doc);
}

export async function insertPendingHighlightPayment(input: PendingHighlightPaymentInput): Promise<void> {
  const col = await getPaymentsCollection();
  const now = new Date();
  const doc: PaymentDocument = {
    userId: input.userId,
    role: input.role,
    kind: "highlight",
    planId: null,
    propertyId: input.propertyId,
    durationDays: input.durationDays,
    billingCycle: null,
    amount: input.amount,
    currency: "BRL",
    provider: "mercadopago",
    providerPaymentId: null,
    providerPreferenceId: input.providerPreferenceId,
    externalReference: input.externalReference,
    status: "pending",
    approvedAt: null,
    rawStatus: null,
    fulfillmentApplied: false,
    createdAt: now,
    updatedAt: now,
  };
  await col.insertOne(doc);
}

export async function insertPendingExtraListingPayment(input: PendingExtraListingPaymentInput): Promise<void> {
  const col = await getPaymentsCollection();
  const now = new Date();
  const doc: PaymentDocument = {
    userId: input.userId,
    role: input.role,
    kind: "extra_listing",
    planId: "extra_listing",
    propertyId: null,
    durationDays: null,
    billingCycle: null,
    amount: input.amount,
    currency: "BRL",
    provider: "mercadopago",
    providerPaymentId: null,
    providerPreferenceId: input.providerPreferenceId,
    externalReference: input.externalReference,
    status: "pending",
    approvedAt: null,
    rawStatus: null,
    fulfillmentApplied: false,
    createdAt: now,
    updatedAt: now,
  };
  await col.insertOne(doc);
}

export async function markFulfillmentApplied(paymentDocId: ObjectId): Promise<void> {
  const col = await getPaymentsCollection();
  const now = new Date();
  await col.updateOne(
    { _id: paymentDocId },
    { $set: { fulfillmentApplied: true, updatedAt: now } }
  );
}

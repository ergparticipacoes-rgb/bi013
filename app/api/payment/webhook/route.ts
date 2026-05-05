import { NextRequest } from "next/server";
import bcrypt from "bcryptjs";
import { ObjectId } from "mongodb";
import { fetchMercadoPagoPaymentById } from "@/lib/mercadopago";
import { verifyMercadoPagoSignature } from "@/lib/mp-webhook-signature";
import {
  activateProfessionalPlanFromPayment,
  parseExternalReference,
  parsePaymentMetadata,
} from "@/lib/mp-plan-activation";
import {
  activatePropertyHighlightFromPayment,
  highlightAmountMatchesDuration,
  parseHighlightExternalReference,
  parseHighlightMetadata,
} from "@/lib/mp-highlight-activation";
import {
  mapMercadoPagoStatus,
  markFulfillmentApplied,
  syncPaymentFromMercadoPago,
} from "@/lib/payments";
import type { PaymentDocument } from "@/types/payment";
import { defaultLimiteImoveis, getUsersCollection } from "@/lib/users";
import clientPromise from "@/lib/mongodb";
import { connectMongo } from "@/lib/db";
import Property from "@/lib/models/Property";
import type { BillingCycle } from "@/lib/plan-pricing";
import { normalizePaymentStatus } from "@/lib/payment-status";

function parseLeadCheckoutMetadata(meta: unknown): {
  leadId: string;
  email: string;
  planId: "start" | "pro" | "plus" | "elite";
} | null {
  if (!meta || typeof meta !== "object") return null;
  const m = meta as Record<string, unknown>;
  const leadId = typeof m.bi013_lead_id === "string" ? m.bi013_lead_id.trim() : "";
  const email = typeof m.bi013_checkout_email === "string" ? m.bi013_checkout_email.trim().toLowerCase() : "";
  const planId = typeof m.bi013_plan_id === "string" ? m.bi013_plan_id.trim() : "";
  if (!leadId || !ObjectId.isValid(leadId)) return null;
  if (!email.includes("@")) return null;
  if (!["start", "pro", "plus", "elite"].includes(planId)) return null;
  return { leadId, email, planId: planId as "start" | "pro" | "plus" | "elite" };
}

async function applyLeadPaymentFunnel(meta: { leadId: string; email: string; planId: "start" | "pro" | "plus" | "elite" }) {
  const client = await clientPromise;
  const db = client.db("bi013");
  const leads = db.collection("leads");
  const users = await getUsersCollection();
  const now = new Date();

  await leads.updateOne(
    { _id: new ObjectId(meta.leadId) },
    {
      $set: {
        etapa_funil: "pagou",
        status: "atendido",
        plano_interesse: meta.planId,
        updatedAt: now,
      },
    }
  );

  const existing = await users.findOne({ email: meta.email });
  if (!existing) {
    const randomPassword = Math.random().toString(36).slice(-12) + Date.now().toString(36);
    const senha_hash = await bcrypt.hash(randomPassword, 10);
    await users.insertOne({
      nome: "Cliente Plano BI013",
      email: meta.email,
      telefone: "",
      whatsapp: "",
      senha_hash,
      role: "profissional",
      tipo_profissional: "corretor",
      creci: null,
      cpf: null,
      cnpj: null,
      cidade: "",
      plano: meta.planId,
      limite_imoveis: defaultLimiteImoveis("profissional", meta.planId),
      status: "ativo",
      createdAt: now,
      updatedAt: now,
    });
    return true;
  }

  await users.updateOne(
    { _id: existing._id },
    {
      $set: {
        role: "profissional",
        plano: meta.planId,
        limite_imoveis: defaultLimiteImoveis("profissional", meta.planId),
        status: "ativo",
        updatedAt: now,
      },
    }
  );
  return true;
}

async function applyExtraListingCredit(userId: string): Promise<boolean> {
  if (!ObjectId.isValid(userId)) return false;
  const users = await getUsersCollection();
  const now = new Date();
  const res = await users.updateOne(
    { _id: new ObjectId(userId) },
    {
      $inc: { anuncios_extras_disponiveis: 1 },
      $set: { updatedAt: now },
    }
  );
  return res.modifiedCount > 0;
}

async function reactivateProperty(propertyId: string, userId: string): Promise<boolean> {
  if (!ObjectId.isValid(propertyId)) return false;
  await connectMongo();
  const novaData = new Date();
  novaData.setDate(novaData.getDate() + 30);
  const res = await Property.updateOne(
    {
      _id: new ObjectId(propertyId),
      $or: [{ userId }, { "contato.userId": userId }],
    },
    {
      $set: {
        expiresAt: novaData,
        expirationStatus: "active",
        status: "publicado",
        updatedAt: new Date(),
      },
    }
  );
  return res.modifiedCount > 0;
}

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

function extractPaymentIdFromBody(body: unknown): string | null {
  if (!body || typeof body !== "object") return null;
  const b = body as Record<string, unknown>;
  const data = b.data as Record<string, unknown> | undefined;
  if (data?.id != null) return String(data.id);
  if (b.type === "payment" && b.id != null) return String(b.id);
  if (typeof b.resource === "string") {
    const m = b.resource.match(/\/payments\/(\d+)/);
    if (m) return m[1];
  }
  return null;
}

async function processPaymentId(paymentIdStr: string): Promise<{ ok: boolean; detail?: string }> {
  const paymentId = Number(paymentIdStr);
  if (!Number.isFinite(paymentId) || paymentId <= 0) {
    return { ok: false, detail: "id inválido" };
  }

  if (!process.env.MERCADO_PAGO_ACCESS_TOKEN) {
    return { ok: false, detail: "token ausente" };
  }

  let payment;
  try {
    payment = await fetchMercadoPagoPaymentById(paymentId);
  } catch (e) {
    console.error("MP fetch payment:", e instanceof Error ? e.message : "erro");
    return { ok: false, detail: "fetch falhou" };
  }

  const status = payment.status ?? "";
  const ref = payment.external_reference ?? "";
  const doc = await syncPaymentFromMercadoPago(payment);
  const mapped = mapMercadoPagoStatus(status);

  if (normalizePaymentStatus(mapped) !== "pago") {
    return { ok: true, detail: `status=${status}` };
  }

  if (doc?.fulfillmentApplied) {
    return { ok: true, detail: "fulfillment já aplicado" };
  }

  const markIfNeeded = async (applied: boolean) => {
    if (applied && doc?._id) {
      await markFulfillmentApplied(doc._id);
    }
  };

  if (ref.startsWith("bi013-highlight|") || (payment.metadata as { bi013_kind?: string })?.bi013_kind === "highlight") {
    const hp =
      parseHighlightExternalReference(ref) || parseHighlightMetadata(payment.metadata);
    if (!hp) {
      console.warn("Webhook MP: destaque sem referência válida", payment.id);
      return { ok: true, detail: "highlight sem ref" };
    }
    if (!highlightAmountMatchesDuration(payment.transaction_amount, hp.durationDays)) {
      console.warn("Webhook MP: valor do pagamento incompatível com destaque", payment.id);
      return { ok: true, detail: "highlight valor inválido" };
    }
    const ok = await activatePropertyHighlightFromPayment(hp.userId, hp.propertyId, hp.durationDays);
    await markIfNeeded(ok);
    return { ok: true, detail: ok ? "destaque ativado" : "destaque não aplicado" };
  }

  if (ref.startsWith("bi013-extra-listing|") || (payment.metadata as { bi013_kind?: string })?.bi013_kind === "extra_listing") {
    const parts = ref.split("|");
    const fromRefUserId = parts[1]?.trim() || "";
    const fromMetaUserId =
      typeof (payment.metadata as { bi013_user_id?: unknown })?.bi013_user_id === "string"
        ? ((payment.metadata as { bi013_user_id: string }).bi013_user_id || "").trim()
        : "";
    const targetUserId = fromRefUserId || fromMetaUserId;
    if (!targetUserId) {
      return { ok: true, detail: "extra_listing sem userId" };
    }
    const applied = await applyExtraListingCredit(targetUserId);
    await markIfNeeded(applied);
    return { ok: true, detail: applied ? "crédito extra aplicado" : "crédito extra não aplicado" };
  }

  if (
    ref.startsWith("bi013-reactivation|") ||
    (payment.metadata as { bi013_kind?: string })?.bi013_kind === "reactivation" ||
    (payment.metadata as { tipo?: string })?.tipo === "reativacao"
  ) {
    const parts = ref.split("|");
    const refUserId = parts[1]?.trim() || "";
    const refPropertyId = parts[2]?.trim() || "";
    const meta = payment.metadata as { bi013_user_id?: unknown; imovelId?: unknown } | undefined;
    const metaUserId = typeof meta?.bi013_user_id === "string" ? meta.bi013_user_id.trim() : "";
    const metaPropertyId = typeof meta?.imovelId === "string" ? meta.imovelId.trim() : "";
    const targetUserId = refUserId || metaUserId;
    const targetPropertyId = refPropertyId || metaPropertyId;
    if (!targetUserId || !targetPropertyId) {
      return { ok: true, detail: "reativação sem referência válida" };
    }
    const applied = await reactivateProperty(targetPropertyId, targetUserId);
    await markIfNeeded(applied);
    return { ok: true, detail: applied ? "imóvel reativado" : "imóvel não reativado" };
  }

  const fromRef = parseExternalReference(payment.external_reference);
  const fromMeta = parsePaymentMetadata(payment.metadata);
  const resolved = fromRef ?? fromMeta;
  const leadMeta = parseLeadCheckoutMetadata(payment.metadata);
  if (!resolved) {
    if (leadMeta) {
      const ok = await applyLeadPaymentFunnel(leadMeta);
      return { ok: true, detail: ok ? "lead convertido em cliente" : "lead não convertido" };
    }
    console.warn("Webhook MP: pagamento aprovado sem referência de plano BI013", payment.id);
    return { ok: true, detail: "sem external_reference/metadata bi013" };
  }

  const metadata = payment.metadata as { bi013_billing_cycle?: unknown } | undefined;
  const cycleFromMetadata = metadata?.bi013_billing_cycle;
  const billingCycle: BillingCycle =
    cycleFromMetadata === "semiannual" || cycleFromMetadata === "annual" || cycleFromMetadata === "monthly"
      ? cycleFromMetadata
      : doc?.billingCycle === "semiannual" || doc?.billingCycle === "annual"
        ? doc.billingCycle
        : "monthly";

  const updated = await activateProfessionalPlanFromPayment(resolved.userId, resolved.planId, billingCycle);
  if (leadMeta) {
    await applyLeadPaymentFunnel(leadMeta);
  }
  await markIfNeeded(updated);
  if (!updated) {
    console.warn("Webhook MP: usuário não atualizado", resolved.userId, resolved.planId);
    return { ok: true, detail: "user não encontrado ou não profissional" };
  }

  return { ok: true, detail: "plano ativado" };
}

/** IPN legado (GET) — sem assinatura; mantido por compatibilidade. */
export async function GET(req: NextRequest) {
  const topic = req.nextUrl.searchParams.get("topic");
  const id =
    req.nextUrl.searchParams.get("id") ||
    req.nextUrl.searchParams.get("data.id") ||
    req.nextUrl.searchParams.get("data_id");
  return Response.json(
    {
      ok: true,
      legacy: true,
      processing: false,
      topic: topic ?? null,
      id: id ?? null,
      message: "Use POST assinado para processamento de pagamentos.",
    },
    { status: 200 }
  );
}

export async function POST(req: NextRequest) {
  if (!process.env.MERCADO_PAGO_WEBHOOK_SECRET?.length) {
    console.error(
      "MERCADO_PAGO_WEBHOOK_SECRET não configurado — webhook rejeitado (configure no .env.local)"
    );
    return new Response("Configuration error", { status: 500 });
  }

  if (!req.headers.get("x-signature")) {
    return new Response("Missing x-signature", { status: 400 });
  }

  if (!req.headers.get("x-request-id")) {
    return new Response("Missing x-request-id", { status: 400 });
  }

  const valid = await verifyMercadoPagoSignature(req);
  if (!valid) {
    return new Response("Invalid signature", { status: 401 });
  }

  let paymentId: string | null = null;
  let topicFromPayload: string | null = null;
  try {
    const url = new URL(req.url);
    topicFromPayload = url.searchParams.get("topic") || url.searchParams.get("type");
    paymentId =
      url.searchParams.get("data.id") ||
      url.searchParams.get("id") ||
      url.searchParams.get("data_id");

    if (!paymentId) {
      const ct = req.headers.get("content-type") || "";
      if (ct.includes("application/json")) {
        const body = await req.json();
        const bodyObj = body as { topic?: unknown; type?: unknown };
        topicFromPayload =
          typeof bodyObj.topic === "string"
            ? bodyObj.topic
            : typeof bodyObj.type === "string"
              ? bodyObj.type
              : topicFromPayload;
        paymentId = extractPaymentIdFromBody(body);
      } else if (ct.includes("application/x-www-form-urlencoded")) {
        const text = await req.text();
        const params = new URLSearchParams(text);
        topicFromPayload = params.get("topic") || params.get("type") || topicFromPayload;
        paymentId =
          params.get("data.id") || params.get("id") || params.get("data_id");
      }
    }
  } catch (e) {
    console.error("Webhook MP parse:", e instanceof Error ? e.message : "erro");
  }

  if (topicFromPayload && topicFromPayload !== "payment") {
    return new Response("OK", { status: 200 });
  }

  if (!paymentId) {
    return new Response("OK", { status: 200 });
  }

  const result = await processPaymentId(paymentId);
  if (!result.ok) {
    return new Response("Processing error", { status: 500 });
  }

  return new Response("OK", { status: 200 });
}

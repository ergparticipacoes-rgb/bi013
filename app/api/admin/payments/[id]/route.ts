import { NextRequest, NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { requireServerAdmin } from "@/lib/api-auth-helpers";
import { getNextExpirationDate, getPaymentsCollection } from "@/lib/payments";
import { connectMongo } from "@/lib/db";
import Subscription from "@/lib/models/Subscription";
import Property from "@/lib/models/Property";
import { getUsersCollection } from "@/lib/users";
import { canonicalStatusToLegacyStorage, normalizePaymentStatus } from "@/lib/payment-status";

async function syncDueDateByPayment(payment: {
  kind?: string | null;
  userId?: string | null;
  propertyId?: string | null;
  planId?: string | null;
  billingCycle?: "monthly" | "semiannual" | "annual" | null;
}) {
  const now = new Date();
  const nextExpiration = getNextExpirationDate(now, payment.billingCycle ?? "monthly");
  await connectMongo();

  if (payment.kind === "plan" && payment.userId && ObjectId.isValid(payment.userId)) {
    await Subscription.findOneAndUpdate(
      { userId: payment.userId },
      {
        $set: {
          userId: payment.userId,
          planId: payment.planId ?? "start",
          expiresAt: nextExpiration,
          status: "active",
          updatedAt: now,
        },
      },
      { upsert: true, new: true }
    );
    const users = await getUsersCollection();
    await users.updateOne(
      { _id: new ObjectId(payment.userId) },
      { $set: { plano: payment.planId ?? "start", status: "ativo", updatedAt: now } }
    );
  }

  if (payment.kind === "reactivation" && payment.propertyId && ObjectId.isValid(payment.propertyId)) {
    await Property.updateOne(
      { _id: new ObjectId(payment.propertyId) },
      {
        $set: {
          expiresAt: getNextExpirationDate(now, "monthly"),
          expirationStatus: "active",
          status: "publicado",
          updatedAt: now,
        },
      }
    );
  }
}

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!(await requireServerAdmin(req))) {
    return NextResponse.json({ success: false, error: "Acesso negado" }, { status: 403 });
  }
  const { id } = await params;
  if (!ObjectId.isValid(id)) {
    return NextResponse.json({ success: false, error: "ID inválido" }, { status: 400 });
  }
  const payments = await getPaymentsCollection();
  const doc = await payments.findOne({ _id: new ObjectId(id) });
  if (!doc) {
    return NextResponse.json({ success: false, error: "Pagamento não encontrado" }, { status: 404 });
  }
  return NextResponse.json({
    success: true,
    payment: {
      id: doc._id!.toString(),
      createdAt: doc.createdAt,
      updatedAt: doc.updatedAt,
      userId: doc.userId,
      role: doc.role,
      kind: doc.kind,
      planId: doc.planId,
      propertyId: doc.propertyId,
      durationDays: doc.durationDays,
      billingCycle: doc.billingCycle,
      amount: doc.amount,
      currency: doc.currency,
      provider: doc.provider,
      externalReference: doc.externalReference,
      status: doc.status,
      normalizedStatus: normalizePaymentStatus(doc.status),
      paidAt: doc.manualSettlement?.paymentDate ?? doc.approvedAt ?? doc.updatedAt ?? doc.createdAt,
      manualSettlement: doc.manualSettlement ?? null,
    },
  });
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!(await requireServerAdmin(req))) {
    return NextResponse.json({ success: false, error: "Acesso negado" }, { status: 403 });
  }

  const { id } = await params;
  if (!ObjectId.isValid(id)) {
    return NextResponse.json({ success: false, error: "ID inválido" }, { status: 400 });
  }

  const body = await req.json();
  const action = typeof body.action === "string" ? body.action : "";
  const payments = await getPaymentsCollection();
  const now = new Date();
  const current = await payments.findOne({ _id: new ObjectId(id) });
  if (!current) {
    return NextResponse.json({ success: false, error: "Pagamento não encontrado" }, { status: 404 });
  }

  if (action === "manual_settlement") {
    const paymentDate = typeof body.data_pagamento === "string" ? new Date(body.data_pagamento) : now;
    const manualMethod = body.forma === "pix" || body.forma === "dinheiro" || body.forma === "outro" ? body.forma : "outro";
    const observation = typeof body.observacao === "string" ? body.observacao.trim() : "";

    await payments.updateOne(
      { _id: new ObjectId(id) },
      {
        $set: {
          status: "pago",
          approvedAt: Number.isNaN(paymentDate.getTime()) ? now : paymentDate,
          rawStatus: "manual_approved",
          updatedAt: now,
          manualSettlement: {
            paymentDate: Number.isNaN(paymentDate.getTime()) ? now : paymentDate,
            method: manualMethod,
            observation: observation || null,
          },
        } as Record<string, unknown>,
      }
    );
    await syncDueDateByPayment(current);
    return NextResponse.json({ success: true });
  }

  if (action === "update_status") {
    const statusRaw = typeof body.status === "string" ? body.status : "";
    const canonical = normalizePaymentStatus(statusRaw);
    const nextStatus = canonicalStatusToLegacyStorage(canonical);
    await payments.updateOne(
      { _id: new ObjectId(id) },
      { $set: { status: nextStatus, updatedAt: now, rawStatus: "admin_manual_update" } }
    );
    if (canonical === "pago") {
      await syncDueDateByPayment(current);
    }
    return NextResponse.json({ success: true });
  }

  return NextResponse.json({ success: false, error: "Ação inválida" }, { status: 400 });
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!(await requireServerAdmin(req))) {
    return NextResponse.json({ success: false, error: "Acesso negado" }, { status: 403 });
  }
  const { id } = await params;
  if (!ObjectId.isValid(id)) {
    return NextResponse.json({ success: false, error: "ID inválido" }, { status: 400 });
  }
  const payments = await getPaymentsCollection();
  const result = await payments.deleteOne({ _id: new ObjectId(id) });
  if (result.deletedCount === 0) {
    return NextResponse.json({ success: false, error: "Pagamento não encontrado" }, { status: 404 });
  }
  return NextResponse.json({ success: true });
}

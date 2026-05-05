import { NextRequest, NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { requireServerAdmin } from "@/lib/api-auth-helpers";
import { connectMongo } from "@/lib/db";
import Subscription from "@/lib/models/Subscription";
import Property from "@/lib/models/Property";
import { getUsersCollection } from "@/lib/users";
import { getExpirationStatus } from "@/lib/expiration";
import { getPlanUnitPrice, type PlanCheckoutId } from "@/lib/plan-pricing";

function daysRemaining(date: Date): number {
  const now = new Date();
  const dayMs = 1000 * 60 * 60 * 24;
  return Math.ceil((date.getTime() - now.getTime()) / dayMs);
}

function normalizeStatus(subscriptionStatus: string, expiresAt: Date) {
  if (subscriptionStatus === "delinquent") return "delinquent";
  return getExpirationStatus(expiresAt);
}

export async function GET(req: NextRequest) {
  if (!(await requireServerAdmin(req))) {
    return NextResponse.json({ success: false, error: "Acesso negado" }, { status: 403 });
  }
  try {
    await connectMongo();
    const subs = await Subscription.find({}).sort({ expiresAt: 1 }).lean();
    const users = await getUsersCollection();
    const userIds = subs.filter((s) => ObjectId.isValid(s.userId)).map((s) => new ObjectId(s.userId));
    const userDocs = userIds.length ? await users.find({ _id: { $in: userIds } }).toArray() : [];
    const userById = new Map(
      userDocs.map((u) => [
        u._id!.toString(),
        { nome: u.nome, clientCode: u.clientCode, whatsapp: u.whatsapp, telefone: u.telefone, plano: u.plano },
      ])
    );

    const activeByUser = await Property.aggregate<{ _id: string; total: number }>([
      { $match: { isDemo: { $ne: true }, tipoUsuario: "profissional", status: "publicado", userId: { $exists: true } } },
      { $group: { _id: "$userId", total: { $sum: 1 } } },
    ]);
    const activeMap = new Map(activeByUser.map((r) => [r._id, r.total]));

    const rows = subs.map((sub) => {
      const expiresAt = sub.expiresAt instanceof Date ? sub.expiresAt : new Date(sub.expiresAt as string);
      const owner = userById.get(sub.userId);
      const computedStatus = normalizeStatus(sub.status, expiresAt);
      const planId = (sub.planId || owner?.plano || "").toLowerCase();
      const valorMensal =
        typeof sub.valorMensal === "number"
          ? sub.valorMensal
          : ["start", "pro", "plus", "elite"].includes(planId)
            ? getPlanUnitPrice(planId as PlanCheckoutId, "monthly")
            : 0;
      return {
        id: sub._id.toString(),
        userId: sub.userId,
        clienteNome: owner?.nome ?? "—",
        clientCode: owner?.clientCode ?? null,
        plano: sub.planId,
        valorMensal,
        vencimento: expiresAt,
        diasRestantes: daysRemaining(expiresAt),
        status: computedStatus,
        imoveisAtivos: activeMap.get(sub.userId) ?? 0,
        whatsapp: owner?.whatsapp ?? owner?.telefone ?? "",
        lastBillingContactAt: sub.lastBillingContactAt ?? null,
        contatoStatus: sub.lastBillingContactAt ? "done" : "pending",
      };
    });

    return NextResponse.json({ success: true, rows });
  } catch (error) {
    console.error("GET /api/admin/vencimentos/profissional", error);
    return NextResponse.json({ success: false, error: "Erro ao carregar vencimentos profissionais." }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  if (!(await requireServerAdmin(req))) {
    return NextResponse.json({ success: false, error: "Acesso negado" }, { status: 403 });
  }
  try {
    await connectMongo();
    const body = await req.json();
    const subscriptionId = typeof body.subscriptionId === "string" ? body.subscriptionId.trim() : "";
    const action = typeof body.action === "string" ? body.action : "";
    if (!ObjectId.isValid(subscriptionId)) {
      return NextResponse.json({ success: false, error: "ID de assinatura inválido." }, { status: 400 });
    }

    const sub = await Subscription.findById(subscriptionId);
    if (!sub) {
      return NextResponse.json({ success: false, error: "Assinatura não encontrada." }, { status: 404 });
    }

    if (action === "mark_billing_sent") {
      sub.lastBillingContactAt = new Date();
      await sub.save();
      return NextResponse.json({ success: true });
    }

    if (action === "suspend_plan") {
      sub.status = "delinquent";
      await sub.save();
      const users = await getUsersCollection();
      await users.updateOne(
        { _id: new ObjectId(sub.userId) },
        { $set: { status: "inativo", updatedAt: new Date() } }
      );
      return NextResponse.json({ success: true });
    }

    if (action === "reactivate_plan") {
      sub.status = "active";
      await sub.save();
      const users = await getUsersCollection();
      await users.updateOne(
        { _id: new ObjectId(sub.userId) },
        { $set: { status: "ativo", updatedAt: new Date() } }
      );
      return NextResponse.json({ success: true });
    }

    if (action === "update_plan") {
      const planId = typeof body.planId === "string" ? body.planId.trim().toLowerCase() : "";
      const vencimento = typeof body.vencimento === "string" ? new Date(body.vencimento) : null;
      if (planId) {
        sub.planId = planId;
      }
      if (vencimento && !Number.isNaN(vencimento.getTime())) {
        sub.expiresAt = vencimento;
      }
      if (typeof body.valorMensal === "number" && body.valorMensal >= 0) {
        sub.valorMensal = body.valorMensal;
      }
      await sub.save();
      const users = await getUsersCollection();
      await users.updateOne(
        { _id: new ObjectId(sub.userId) },
        { $set: { plano: sub.planId, updatedAt: new Date() } }
      );
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ success: false, error: "Ação inválida." }, { status: 400 });
  } catch (error) {
    console.error("PATCH /api/admin/vencimentos/profissional", error);
    return NextResponse.json({ success: false, error: "Erro ao atualizar assinatura." }, { status: 500 });
  }
}

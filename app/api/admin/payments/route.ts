import { NextRequest, NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { requireServerAdmin } from "@/lib/api-auth-helpers";
import { getPaymentsCollection } from "@/lib/payments";
import { getUsersCollection } from "@/lib/users";
import { normalizePaymentStatus } from "@/lib/payment-status";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

type FilterKey =
  | "all"
  | "approved"
  | "pending"
  | "highlight"
  | "plan"
  | "pago"
  | "pendente"
  | "cancelado"
  | "recusado"
  | "estornado";

function buildMongoFilter(filter: FilterKey): Record<string, unknown> {
  switch (filter) {
    case "approved":
    case "pago":
      return { status: { $in: ["approved", "authorized", "pago", "paid"] } };
    case "pending":
    case "pendente":
      return { status: "pending" };
    case "cancelado":
      return { status: { $in: ["cancelled", "canceled", "cancelado"] } };
    case "recusado":
      return { status: { $in: ["rejected", "recusado"] } };
    case "estornado":
      return { status: { $in: ["refunded", "estornado", "charged_back", "chargedback"] } };
    case "highlight":
      return { kind: "highlight" };
    case "plan":
      return { kind: "plan" };
    default:
      return {};
  }
}

export async function GET(req: NextRequest) {
  if (!(await requireServerAdmin(req))) {
    return NextResponse.json({ success: false, error: "Acesso negado" }, { status: 403 });
  }

  try {
    const filterParam = (req.nextUrl.searchParams.get("filter") || "all") as FilterKey;
    const allowed: FilterKey[] = [
      "all",
      "approved",
      "pending",
      "highlight",
      "plan",
      "pago",
      "pendente",
      "cancelado",
      "recusado",
      "estornado",
    ];
    const filter = allowed.includes(filterParam) ? filterParam : "all";

    const col = await getPaymentsCollection();
    const mongoFilter = buildMongoFilter(filter);
    const list = await col.find(mongoFilter).sort({ createdAt: -1 }).limit(500).toArray();

    const userIds = [...new Set(list.map((p) => p.userId))];
    const validIds = userIds.filter((id) => ObjectId.isValid(id)).map((id) => new ObjectId(id));
    const usersCol = await getUsersCollection();
    const userDocs =
      validIds.length > 0 ? await usersCol.find({ _id: { $in: validIds } }).toArray() : [];
    const userById = new Map<string, { nome: string; email: string; clientCode?: string }>();
    for (const u of userDocs) {
      userById.set(u._id!.toString(), { nome: u.nome, email: u.email, clientCode: u.clientCode });
    }

    return NextResponse.json({
      success: true,
      filter,
      payments: list.map((p) => {
        const u = userById.get(p.userId);
        return {
          id: p._id!.toString(),
          createdAt: p.createdAt,
          updatedAt: p.updatedAt,
          userId: p.userId,
          clientCode: u?.clientCode ?? null,
          userLabel: u ? `${u.nome} (${u.email})${u.clientCode ? ` • ${u.clientCode}` : ""}` : p.userId,
          role: p.role,
          kind: p.kind,
          planId: p.planId,
          propertyId: p.propertyId,
          durationDays: p.durationDays,
          billingCycle: p.billingCycle,
          amount: p.amount,
          currency: p.currency,
          provider: p.provider,
          externalReference: p.externalReference,
          status: p.status,
          normalizedStatus: normalizePaymentStatus(p.status),
          paidAt: p.approvedAt ?? p.manualSettlement?.paymentDate ?? p.updatedAt ?? p.createdAt,
        };
      }),
    });
  } catch (e: unknown) {
    console.error("GET /api/admin/payments", e);
    return NextResponse.json(
      { success: false, error: e instanceof Error ? e.message : "Erro" },
      { status: 500 }
    );
  }
}

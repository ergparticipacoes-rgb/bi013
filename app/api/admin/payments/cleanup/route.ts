import { NextRequest, NextResponse } from "next/server";
import { requireServerAdmin } from "@/lib/api-auth-helpers";
import { getPaymentsCollection } from "@/lib/payments";

export async function POST(req: NextRequest) {
  if (!(await requireServerAdmin(req))) {
    return NextResponse.json({ success: false, error: "Acesso negado" }, { status: 403 });
  }
  try {
    const threshold = new Date();
    threshold.setDate(threshold.getDate() - 7);
    const payments = await getPaymentsCollection();
    const pendingFilter = {
      status: { $in: ["pending", "pendente"] as string[] },
      createdAt: { $lt: threshold },
    } as Record<string, unknown>;
    const result = await payments.updateMany(
      pendingFilter,
      { $set: { status: "cancelled", updatedAt: new Date(), rawStatus: "admin_cleanup_old_pending" } }
    );
    return NextResponse.json({ success: true, updated: result.modifiedCount });
  } catch (error) {
    console.error("POST /api/admin/payments/cleanup", error);
    return NextResponse.json({ success: false, error: "Erro na limpeza de pendentes antigos." }, { status: 500 });
  }
}

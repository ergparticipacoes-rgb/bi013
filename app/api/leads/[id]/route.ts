import { NextRequest, NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import clientPromise from "@/lib/mongodb";
import { requireServerAdmin, requireServerUser } from "@/lib/api-auth-helpers";
import { isLeadStatusKey } from "@/lib/lead-status";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function PATCH(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const isAdmin = await requireServerAdmin(req);
  const session = await requireServerUser(req);
  if (!isAdmin && !session) {
    return NextResponse.json({ success: false, error: "Não autenticado" }, { status: 401 });
  }
  const { id } = await ctx.params;
  if (!ObjectId.isValid(id)) {
    return NextResponse.json({ success: false, error: "ID inválido" }, { status: 400 });
  }
  let body: { status?: string };
  try {
    body = (await req.json()) as { status?: string };
  } catch {
    return NextResponse.json({ success: false, error: "JSON inválido" }, { status: 400 });
  }
  const status = typeof body.status === "string" ? body.status.trim() : "";
  if (!isLeadStatusKey(status)) {
    return NextResponse.json(
      {
        success: false,
        error: "Status inválido",
        allowed: ["novo", "em_espera", "em_atendimento", "atendido", "arquivado"],
      },
      { status: 400 }
    );
  }

  try {
    const client = await clientPromise;
    const query = isAdmin
      ? { _id: new ObjectId(id) }
      : {
          _id: new ObjectId(id),
          $or: [{ ownerId: session!.userId }, { user_id: session!.userId }],
        };
    const r = await client.db("bi013").collection("leads").updateOne(
      query,
      { $set: { status, updatedAt: new Date() } }
    );
    if (r.matchedCount === 0) {
      return NextResponse.json({ success: false, error: "Lead não encontrado" }, { status: 404 });
    }
    return NextResponse.json({ success: true });
  } catch (e: unknown) {
    console.error("PATCH /api/leads/[id]", e);
    return NextResponse.json(
      { success: false, error: e instanceof Error ? e.message : "Erro" },
      { status: 500 }
    );
  }
}

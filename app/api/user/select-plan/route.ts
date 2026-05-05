import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getSession } from "@/lib/session";
import { getUsersCollection, resolveProfessionalPropertyLimit } from "@/lib/users";
import { initializeHighlightCycleOnPlanActivation } from "@/lib/highlight-cycle";
import { canAccessPlanosContratacao } from "@/lib/plan-eligibility";
import type { UserDocument } from "@/types/user";

/**
 * Ativação do plano Free (sem Mercado Pago).
 * Planos pagos devem usar POST /api/payment/create.
 */
export async function POST(req: Request) {
  try {
    const session = await getSession();
    if (!session || session.role !== "profissional") {
      return NextResponse.json({ success: false, error: "Não autorizado." }, { status: 401 });
    }
    if (!ObjectId.isValid(session.userId)) {
      return NextResponse.json({ success: false, error: "Sessão inválida." }, { status: 401 });
    }

    const body = await req.json().catch(() => ({}));
    const planId = typeof body.planId === "string" ? body.planId.trim() : "";
    if (planId !== "free") {
      return NextResponse.json(
        { success: false, error: "Use o checkout para planos pagos ou informe planId \"free\"." },
        { status: 400 }
      );
    }

    const users = await getUsersCollection();
    const current = await users.findOne({ _id: new ObjectId(session.userId), role: "profissional" });
    if (!current) {
      return NextResponse.json({ success: false, error: "Usuário não encontrado." }, { status: 404 });
    }

    if (!canAccessPlanosContratacao(current as UserDocument)) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Complete seu cadastro profissional (dados e documento) em Configurações antes de ativar o plano.",
        },
        { status: 403 }
      );
    }

    const limite = resolveProfessionalPropertyLimit({
      ...current,
      plano: planId,
    });
    const now = new Date();
    const r = await users.updateOne(
      { _id: new ObjectId(session.userId), role: "profissional" },
      { $set: { plano: planId, limite_imoveis: limite, status: "ativo", updatedAt: now } }
    );
    if (r.matchedCount === 0) {
      return NextResponse.json({ success: false, error: "Usuário não encontrado." }, { status: 404 });
    }

    if ((current.plano ?? null) !== planId) {
      await initializeHighlightCycleOnPlanActivation(session.userId, planId);
    }

    return NextResponse.json({ success: true, plano: planId, limite_imoveis: limite });
  } catch (e) {
    console.error("POST /api/user/select-plan:", e);
    return NextResponse.json({ success: false, error: "Erro ao salvar plano." }, { status: 500 });
  }
}

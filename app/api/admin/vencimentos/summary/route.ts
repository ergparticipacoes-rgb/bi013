import { NextRequest, NextResponse } from "next/server";
import { requireServerAdmin } from "@/lib/api-auth-helpers";
import { connectMongo } from "@/lib/db";
import Property from "@/lib/models/Property";
import Subscription from "@/lib/models/Subscription";
import { getExpirationStatus } from "@/lib/expiration";
import { getPlanUnitPrice, type PlanCheckoutId } from "@/lib/plan-pricing";

function isExpiring(status: string) {
  return status === "expiring";
}
function isExpired(status: string) {
  return status === "expired" || status === "delinquent";
}

export async function GET(req: NextRequest) {
  if (!(await requireServerAdmin(req))) {
    return NextResponse.json({ success: false, error: "Acesso negado" }, { status: 403 });
  }
  try {
    await connectMongo();
    const [properties, subscriptions] = await Promise.all([
      Property.find({ isDemo: { $ne: true }, tipoUsuario: "particular", expiresAt: { $ne: null } }).lean(),
      Subscription.find({}).lean(),
    ]);

    let particularesVencendo = 0;
    let particularesVencidos = 0;
    let receitaPotencialReativacao = 0;
    for (const p of properties) {
      const expiresAtRaw = p.expiresAt;
      const expiresAt = expiresAtRaw instanceof Date ? expiresAtRaw : new Date(expiresAtRaw ?? new Date());
      const status = getExpirationStatus(expiresAt);
      if (isExpiring(status)) particularesVencendo += 1;
      if (isExpired(status)) {
        particularesVencidos += 1;
        receitaPotencialReativacao += 19.9;
      }
    }

    let profissionaisVencendo = 0;
    let profissionaisVencidos = 0;
    let receitaMensalEmRisco = 0;
    for (const s of subscriptions) {
      const expiresAt = s.expiresAt instanceof Date ? s.expiresAt : new Date(s.expiresAt as string);
      const status = s.status === "delinquent" ? "delinquent" : getExpirationStatus(expiresAt);
      const plan = (s.planId || "").toLowerCase();
      const mensal =
        typeof s.valorMensal === "number"
          ? s.valorMensal
          : ["start", "pro", "plus", "elite"].includes(plan)
            ? getPlanUnitPrice(plan as PlanCheckoutId, "monthly")
            : 0;

      if (status === "expiring") {
        profissionaisVencendo += 1;
        receitaMensalEmRisco += mensal;
      }
      if (status === "expired" || status === "delinquent") {
        profissionaisVencidos += 1;
        receitaMensalEmRisco += mensal;
      }
    }

    return NextResponse.json({
      success: true,
      cards: {
        particularesVencendo,
        particularesVencidos,
        profissionaisVencendo,
        profissionaisVencidos,
        receitaPotencialReativacao: Number(receitaPotencialReativacao.toFixed(2)),
        receitaMensalEmRisco: Number(receitaMensalEmRisco.toFixed(2)),
      },
    });
  } catch (error) {
    console.error("GET /api/admin/vencimentos/summary", error);
    return NextResponse.json({ success: false, error: "Erro ao carregar resumo de vencimentos." }, { status: 500 });
  }
}

import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getServerAuthUser, getSession } from "@/lib/session";
import { getUsersCollection } from "@/lib/users";
import { createPlanCheckoutPreference, getCheckoutRedirectUrl, isMercadoPagoSandboxToken } from "@/lib/mercadopago";
import type { BillingCycle, PlanCheckoutId } from "@/lib/plan-pricing";
import { getPlanUnitPrice } from "@/lib/plan-pricing";
import { insertPendingPlanPayment } from "@/lib/payments";
import { canAccessPlanosContratacao } from "@/lib/plan-eligibility";
import type { UserDocument } from "@/types/user";
import clientPromise from "@/lib/mongodb";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const ALLOWED_PLANS = new Set<string>(["start", "pro", "plus", "elite"]);
const ALLOWED_CYCLES = new Set<string>(["monthly", "semiannual", "annual"]);

export async function POST(req: Request) {
  try {
    if (!process.env.MERCADO_PAGO_ACCESS_TOKEN) {
      return NextResponse.json(
        { success: false, error: "Pagamentos não configurados (MERCADO_PAGO_ACCESS_TOKEN)." },
        { status: 503 }
      );
    }

    const serverAuthUser = await getServerAuthUser();
    const session = serverAuthUser ? { userId: serverAuthUser.userId, role: serverAuthUser.role } : await getSession();
    const hasProfessionalSession =
      Boolean(session) && session!.role === "profissional" && ObjectId.isValid(session!.userId);

    const body = (await req.json().catch(() => ({}))) as {
      planId?: string;
      billingCycle?: string;
      leadId?: string;
      email?: string;
    };

    const planId = typeof body.planId === "string" ? body.planId.trim() : "";
    const billingCycle = (typeof body.billingCycle === "string"
      ? body.billingCycle.trim()
      : "monthly") as BillingCycle;

    if (!ALLOWED_PLANS.has(planId)) {
      return NextResponse.json({ success: false, error: "Plano inválido." }, { status: 400 });
    }
    if (!ALLOWED_CYCLES.has(billingCycle)) {
      return NextResponse.json({ success: false, error: "Período inválido." }, { status: 400 });
    }

    const leadId = typeof body.leadId === "string" ? body.leadId.trim() : "";
    const leadEmail = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";

    let checkoutEmail = leadEmail;
    let checkoutUserId: string | null = null;
    let checkoutUser:
      | { nome?: string | null; cpf?: string | null; cnpj?: string | null }
      | null = null;

    if (hasProfessionalSession) {
      const users = await getUsersCollection();
      const user = await users.findOne({ _id: new ObjectId(session!.userId), role: "profissional" });
      if (!user) {
        return NextResponse.json({ success: false, error: "Usuário não encontrado." }, { status: 404 });
      }

      if (!canAccessPlanosContratacao(user as UserDocument)) {
        return NextResponse.json(
          {
            success: false,
            error:
              "Complete seu cadastro profissional (dados e documento) em Configurações antes de contratar um plano.",
          },
          { status: 403 }
        );
      }

      checkoutEmail = user.email?.trim() || checkoutEmail;
      checkoutUserId = session!.userId;
      checkoutUser = {
        nome: typeof user.nome === "string" ? user.nome : undefined,
        cpf: user.cpf ?? undefined,
        cnpj: user.cnpj ?? undefined,
      };
    }

    if (!checkoutEmail) {
      return NextResponse.json({ success: false, error: "E-mail é obrigatório para checkout." }, { status: 400 });
    }
    if (!checkoutEmail.includes("@")) {
      return NextResponse.json({ success: false, error: "E-mail inválido." }, { status: 400 });
    }

    if (leadId && !ObjectId.isValid(leadId)) {
      return NextResponse.json({ success: false, error: "leadId inválido." }, { status: 400 });
    }
    if (leadId) {
      const client = await clientPromise;
      await client.db("bi013").collection("leads").updateOne(
        { _id: new ObjectId(leadId) },
        { $set: { etapa_funil: "iniciou_checkout", updatedAt: new Date() } }
      );
    }

    const checkout = await createPlanCheckoutPreference({
      userId: checkoutUserId,
      userEmail: checkoutEmail,
      userNome: checkoutUser?.nome,
      userCpf: checkoutUser?.cpf,
      userCnpj: checkoutUser?.cnpj,
      planId: planId as PlanCheckoutId,
      billingCycle,
      leadId: leadId || undefined,
    });

    const externalReference = checkoutUserId
      ? `bi013|${checkoutUserId}|${planId}|${billingCycle}`
      : `bi013-lead|${leadId || "no-lead"}|${planId}|${billingCycle}`;
    const unitPrice = getPlanUnitPrice(planId as PlanCheckoutId, billingCycle);
    if (checkoutUserId && session) {
      try {
        await insertPendingPlanPayment({
          userId: checkoutUserId,
          role: session.role,
          planId: planId as PlanCheckoutId,
          billingCycle,
          amount: unitPrice,
          externalReference,
          providerPreferenceId: checkout.preference_id,
        });
      } catch (e) {
        console.error("insertPendingPlanPayment:", e instanceof Error ? e.message : e);
      }
    }

    const init_point = getCheckoutRedirectUrl(checkout);
    if (!init_point) {
      return NextResponse.json(
        { success: false, error: "Não foi possível obter URL de checkout." },
        { status: 502 }
      );
    }

    return NextResponse.json({
      success: true,
      init_point,
      preference_id: checkout.preference_id,
      mp_checkout_env: isMercadoPagoSandboxToken() ? "sandbox" : "production",
    });
  } catch (e) {
    const safe = e instanceof Error ? e.message : "Erro ao criar pagamento.";
    console.error("POST /api/payment/create:", safe);
    const msg = safe;
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}

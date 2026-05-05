// /app/api/pagamentos/criar-preferencia/route.ts
// Endpoint para criar preferência de pagamento no Mercado Pago
// Autor: Dev Master Partner (Evandro | Master Build)

import { NextRequest, NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { createPreference, getAppBaseUrl, getCheckoutRedirectUrl, type PlanData } from "@/lib/mercadopago";
import { requireServerUser } from "@/lib/api-auth-helpers";
import { getUsersCollection } from "@/lib/users";
import { insertPendingExtraListingPayment } from "@/lib/payments";

/**
 * POST /api/pagamentos/criar-preferencia
 * Cria uma preferência de pagamento no Mercado Pago
 * 
 * Body:
 * {
 *   "title": "Plano Destaque Mensal",
 *   "price": 199.90,
 *   "description": "Plano de anúncio destaque por 30 dias" (opcional),
 *   "planId": "destaque-mensal" (opcional)
 * }
 * 
 * Response:
 * {
 *   "id": "1234567890",
 *   "init_point": "https://www.mercadopago.com.br/checkout/v1/redirect?pref_id=1234567890",
 *   "sandbox_init_point": "https://sandbox.mercadopago.com.br/checkout/v1/redirect?pref_id=1234567890"
 * }
 */
export async function POST(request: NextRequest) {
  try {
    const session = await requireServerUser(request);
    if (!session) {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
    }
    if (session.role !== "particular") {
      return NextResponse.json({ error: "Apenas perfil particular pode comprar anúncio adicional." }, { status: 403 });
    }
    if (!ObjectId.isValid(session.userId)) {
      return NextResponse.json({ error: "Sessão inválida." }, { status: 401 });
    }

    // Parse do body
    const body = await request.json();
    const { title, price, description, planId } = body;

    // Validações
    if (!title || typeof title !== "string" || title.trim() === "") {
      return NextResponse.json(
        { error: "Campo 'title' é obrigatório e deve ser uma string não vazia" },
        { status: 400 }
      );
    }

    if (!price || typeof price !== "number" || price <= 0) {
      return NextResponse.json(
        { error: "Campo 'price' é obrigatório e deve ser um número maior que zero" },
        { status: 400 }
      );
    }

    // Preparar dados do plano
    const users = await getUsersCollection();
    const user = await users.findOne({ _id: new ObjectId(session.userId) });
    if (!user) {
      return NextResponse.json({ error: "Usuário não encontrado." }, { status: 404 });
    }

    const base = getAppBaseUrl();
    const externalReference = `bi013-extra-listing|${session.userId}|${Date.now()}`;
    const planData: PlanData = {
      title: title.trim(),
      price: Number(price.toFixed(2)),
      description: description?.trim() || title.trim(),
      planId: planId?.trim() || undefined,
      externalReference,
      metadata: {
        bi013_kind: "extra_listing",
        bi013_user_id: session.userId,
      },
      backUrls: {
        success: `${base}/dashboard/particular/cadastrar?liberado=true`,
        failure: `${base}/dashboard/particular/planos?mp=failure`,
        pending: `${base}/dashboard/particular/planos?mp=pending`,
      },
      notificationUrl: `${base}/api/payment/webhook`,
    };

    // Criar preferência no Mercado Pago
    const preference = await createPreference(planData);

    // Log de sucesso (apenas em desenvolvimento)
    if (process.env.NODE_ENV === "development") {
      console.log("✅ Preferência criada com sucesso:", preference.id);
    }

    try {
      await insertPendingExtraListingPayment({
        userId: session.userId,
        role: "particular",
        amount: planData.price,
        externalReference,
        providerPreferenceId: preference.id,
      });
    } catch (e) {
      console.error("insertPendingExtraListingPayment:", e);
    }

    const checkoutUrl = getCheckoutRedirectUrl(preference);

    // Retornar resposta
    return NextResponse.json(
      {
        id: preference.id,
        init_point: preference.init_point,
        sandbox_init_point: preference.sandbox_init_point,
        checkout_url: checkoutUrl,
      },
      { status: 200 }
    );
  } catch (error: any) {
    // Log de erro
    console.error("❌ Erro ao criar preferência:", error);

    // Retornar erro apropriado
    if (error.message?.includes("MERCADO_PAGO_ACCESS_TOKEN")) {
      return NextResponse.json(
        { error: "Configuração do Mercado Pago não encontrada. Verifique as variáveis de ambiente." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { error: "Erro ao criar preferência de pagamento", details: error.message },
      { status: 500 }
    );
  }
}


import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getSession } from "@/lib/session";
import { getUsersCollection } from "@/lib/users";
import Property from "@/lib/models/Property";
import { connectMongo } from "@/lib/db";
import { createHighlightCheckoutPreference, getCheckoutRedirectUrl, isMercadoPagoSandboxToken } from "@/lib/mercadopago";
import {
  getHighlightPrice,
  isAllowedHighlightDuration,
  type HighlightDurationDays,
} from "@/lib/highlight-pricing";
import { insertPendingHighlightPayment } from "@/lib/payments";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    if (!process.env.MERCADO_PAGO_ACCESS_TOKEN) {
      return NextResponse.json(
        { success: false, error: "Pagamentos não configurados (MERCADO_PAGO_ACCESS_TOKEN)." },
        { status: 503 }
      );
    }

    const session = await getSession();
    if (!session) {
      return NextResponse.json({ success: false, error: "Não autorizado." }, { status: 401 });
    }

    if (
      session.role !== "particular" &&
      session.role !== "profissional" &&
      session.role !== "operador_master"
    ) {
      return NextResponse.json({ success: false, error: "Apenas anunciantes podem comprar destaque." }, { status: 403 });
    }

    if (!ObjectId.isValid(session.userId)) {
      return NextResponse.json({ success: false, error: "Sessão inválida." }, { status: 401 });
    }

    const body = (await req.json().catch(() => ({}))) as {
      propertyId?: string;
      durationDays?: number;
    };

    const propertyId = typeof body.propertyId === "string" ? body.propertyId.trim() : "";
    const durationRaw = body.durationDays;
    const durationDays =
      typeof durationRaw === "number"
        ? durationRaw
        : typeof durationRaw === "string"
          ? parseInt(durationRaw, 10)
          : NaN;

    if (!propertyId || !ObjectId.isValid(propertyId)) {
      return NextResponse.json({ success: false, error: "Imóvel inválido." }, { status: 400 });
    }

    if (!isAllowedHighlightDuration(durationDays)) {
      return NextResponse.json(
        { success: false, error: "Duração deve ser 7, 15 ou 30 dias." },
        { status: 400 }
      );
    }

    await connectMongo();
    const prop = await Property.findById(propertyId).lean();
    if (!prop) {
      return NextResponse.json({ success: false, error: "Imóvel não encontrado." }, { status: 404 });
    }

    const owner =
      (prop as { contato?: { userId?: string } }).contato?.userId ||
      (prop as { userId?: string }).userId;
    if (owner !== session.userId) {
      return NextResponse.json({ success: false, error: "Sem permissão para este imóvel." }, { status: 403 });
    }

    const users = await getUsersCollection();
    const user = await users.findOne({ _id: new ObjectId(session.userId) });
    if (!user) {
      return NextResponse.json({ success: false, error: "Usuário não encontrado." }, { status: 404 });
    }

    const email = user.email?.trim();
    if (!email) {
      return NextResponse.json({ success: false, error: "E-mail do usuário ausente." }, { status: 400 });
    }

    const checkout = await createHighlightCheckoutPreference({
      userId: session.userId,
      userEmail: email,
      userNome: typeof user.nome === "string" ? user.nome : undefined,
      userCpf: user.cpf ?? undefined,
      userCnpj: user.cnpj ?? undefined,
      propertyId,
      durationDays: durationDays as HighlightDurationDays,
      dashboardReturn:
        session.role === "profissional"
          ? "profissional"
          : session.role === "operador_master"
            ? "operador"
            : "particular",
    });

    const externalReference = `bi013-highlight|${session.userId}|${propertyId}|${durationDays}`;
    const amount = getHighlightPrice(durationDays as HighlightDurationDays);
    try {
      await insertPendingHighlightPayment({
        userId: session.userId,
        role: session.role,
        propertyId,
        durationDays,
        amount,
        externalReference,
        providerPreferenceId: checkout.preference_id,
      });
    } catch (e) {
      console.error("insertPendingHighlightPayment:", e instanceof Error ? e.message : e);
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
      amount,
      mp_checkout_env: isMercadoPagoSandboxToken() ? "sandbox" : "production",
    });
  } catch (e) {
    console.error("POST /api/payment/create-highlight:", e instanceof Error ? e.message : "erro");
    return NextResponse.json({ success: false, error: "Erro ao criar pagamento de destaque." }, { status: 500 });
  }
}

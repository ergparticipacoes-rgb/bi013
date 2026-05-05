import { NextRequest, NextResponse } from "next/server";
import { isValidObjectId } from "mongoose";
import { requireServerUser } from "@/lib/api-auth-helpers";
import { connectMongo } from "@/lib/db";
import Property from "@/lib/models/Property";
import { createPreference, getAppBaseUrl, getCheckoutRedirectUrl } from "@/lib/mercadopago";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  try {
    const session = await requireServerUser(req);
    if (!session) {
      return NextResponse.redirect(new URL("/auth/login?redirect=/dashboard/particular/imoveis", req.url));
    }
    if (session.role !== "particular") {
      return NextResponse.redirect(new URL("/dashboard/particular/imoveis", req.url));
    }

    const imovelId = req.nextUrl.searchParams.get("id")?.trim() || "";
    if (!imovelId || !isValidObjectId(imovelId)) {
      return NextResponse.redirect(new URL("/dashboard/particular/imoveis?erro=imovel-invalido", req.url));
    }

    await connectMongo();
    const property = await Property.findById(imovelId).lean();
    if (!property) {
      return NextResponse.redirect(new URL("/dashboard/particular/imoveis?erro=imovel-nao-encontrado", req.url));
    }
    const ownerId =
      (property as { userId?: string }).userId ||
      (property as { contato?: { userId?: string } }).contato?.userId ||
      "";
    if (ownerId !== session.userId) {
      return NextResponse.redirect(new URL("/dashboard/particular/imoveis?erro=sem-permissao", req.url));
    }

    const base = getAppBaseUrl();
    const externalReference = `bi013-reactivation|${session.userId}|${imovelId}|${Date.now()}`;
    const pref = await createPreference({
      title: "Reativação de anúncio",
      price: 19.9,
      description: "Reativação de anúncio por 30 dias.",
      planId: "reativacao-imovel-30d",
      externalReference,
      metadata: {
        tipo: "reativacao",
        imovelId,
        bi013_kind: "reactivation",
        bi013_user_id: session.userId,
      },
      backUrls: {
        success: `${base}/dashboard/particular/imoveis?reativado=true`,
        failure: `${base}/dashboard/particular/imoveis?reativado=false`,
        pending: `${base}/dashboard/particular/imoveis?reativado=pending`,
      },
      notificationUrl: `${base}/api/payment/webhook`,
    });

    const checkoutUrl = getCheckoutRedirectUrl(pref);
    if (!checkoutUrl) {
      return NextResponse.redirect(new URL("/dashboard/particular/imoveis?erro=checkout", req.url));
    }
    return NextResponse.redirect(checkoutUrl);
  } catch (e) {
    console.error("GET /api/mercadopago/reativar-imovel", e);
    return NextResponse.redirect(new URL("/dashboard/particular/imoveis?erro=checkout", req.url));
  }
}

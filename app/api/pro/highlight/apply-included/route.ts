import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getSession } from "@/lib/session";
import { connectMongo } from "@/lib/db";
import Property from "@/lib/models/Property";
import {
  computeHighlightUsageForProfessional,
  DESTAQUE_ORIGEM_INCLUSO,
  userOwnsProperty,
} from "@/lib/plan-highlight-quota";
import { HIGHLIGHT_INCLUDED_PROPERTY_DAYS } from "@/lib/highlight-cycle";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/**
 * Aplica destaque premium usando cota inclusa no ciclo de 30 dias (sem Mercado Pago).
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

    const body = (await req.json().catch(() => ({}))) as { propertyId?: string };
    const propertyId = typeof body.propertyId === "string" ? body.propertyId.trim() : "";
    if (!propertyId || !ObjectId.isValid(propertyId)) {
      return NextResponse.json({ success: false, error: "Imóvel inválido." }, { status: 400 });
    }

    await connectMongo();

    const owned = await userOwnsProperty(propertyId, session.userId);
    if (!owned) {
      return NextResponse.json({ success: false, error: "Sem permissão para este imóvel." }, { status: 403 });
    }

    const usage = await computeHighlightUsageForProfessional(session.userId);
    if (usage.includedSlots <= 0) {
      return NextResponse.json(
        { success: false, error: "Seu plano não inclui destaques premium neste ciclo." },
        { status: 400 }
      );
    }
    if (usage.remainingSlots <= 0) {
      return NextResponse.json(
        { success: false, error: "Saldo de destaques incluídos esgotado neste ciclo." },
        { status: 400 }
      );
    }

    const cycleKey = usage.highlight_cycle_key;
    if (!cycleKey) {
      return NextResponse.json({ success: false, error: "Ciclo de cotas indisponível. Tente novamente." }, { status: 503 });
    }

    const now = new Date();
    const prop = await Property.findById(propertyId).lean();
    if (!prop) {
      return NextResponse.json({ success: false, error: "Imóvel não encontrado." }, { status: 404 });
    }

    const fimDoc = (prop as { destaqueFim?: Date | null }).destaqueFim;
    const destaqueFlag = Boolean((prop as { destaque?: boolean }).destaque);
    if (destaqueFlag && fimDoc) {
      const fim = fimDoc instanceof Date ? fimDoc : new Date(fimDoc);
      if (!Number.isNaN(fim.getTime()) && fim.getTime() > now.getTime()) {
        return NextResponse.json(
          { success: false, error: "Este imóvel já está em destaque. Aguarde o fim do período ou escolha outro." },
          { status: 400 }
        );
      }
    }

    const fim = new Date(now);
    fim.setDate(fim.getDate() + HIGHLIGHT_INCLUDED_PROPERTY_DAYS);

    const r = await Property.updateOne(
      { _id: new ObjectId(propertyId) },
      {
        $set: {
          destaque: true,
          destaqueInicio: now,
          destaqueFim: fim,
          destaqueOrigem: DESTAQUE_ORIGEM_INCLUSO,
          destaqueCicloKey: cycleKey,
          updatedAt: now,
        },
      }
    );

    if (r.matchedCount === 0) {
      return NextResponse.json({ success: false, error: "Não foi possível atualizar o imóvel." }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      destaqueFim: fim.toISOString(),
      destaqueOrigem: DESTAQUE_ORIGEM_INCLUSO,
    });
  } catch (e) {
    console.error("POST /api/pro/highlight/apply-included:", e instanceof Error ? e.message : e);
    return NextResponse.json(
      { success: false, error: e instanceof Error ? e.message : "Erro" },
      { status: 500 }
    );
  }
}

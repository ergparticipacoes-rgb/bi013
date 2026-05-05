import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getSession } from "@/lib/session";
import { getUsersCollection, resolveProfessionalPropertyLimit } from "@/lib/users";
import { computePropertyLimitState } from "@/lib/property-limit";
import { computeHighlightUsageForProfessional } from "@/lib/plan-highlight-quota";
import { connectMongo } from "@/lib/db";
import Property from "@/lib/models/Property";
import { officialEliteVitrinePriority } from "@/lib/pro-plans-catalog";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/**
 * Resumo operacional: plano, limites de imóveis e destaques (cotas incluídas x uso).
 */
export async function GET() {
  try {
    const session = await getSession();
    if (!session || session.role !== "profissional") {
      return NextResponse.json({ success: false, error: "Não autorizado." }, { status: 401 });
    }

    if (!ObjectId.isValid(session.userId)) {
      return NextResponse.json({ success: false, error: "Sessão inválida." }, { status: 401 });
    }

    await connectMongo();
    const users = await getUsersCollection();
    const user = await users.findOne({ _id: new ObjectId(session.userId), role: "profissional" });
    if (!user) {
      return NextResponse.json({ success: false, error: "Usuário não encontrado." }, { status: 404 });
    }

    const plano = user.plano;
    const limiteImoveis = resolveProfessionalPropertyLimit(user);

    const rawDocs = await Property.find({ "contato.userId": session.userId })
      .select({ status: 1 })
      .lean();

    const imoveisRows = rawDocs.map((d) => {
      const s = (d as { status?: string }).status ?? "";
      if (s === "publicado" || s === "pendente" || s === "pausado") return { status: s };
      return { status: "ativo" };
    });

    const limit = computePropertyLimitState(limiteImoveis, imoveisRows);
    const highlights = await computeHighlightUsageForProfessional(session.userId);

    return NextResponse.json({
      success: true,
      plano,
      limiteImoveis,
      ativosCount: limit.ativosCount,
      limiteMax: limit.limiteMax,
      ilimitado: limit.ilimitado,
      cadastroBloqueado: limit.cadastroBloqueado,
      destaquesIncluidosPlano: highlights.includedSlots,
      /** Destaques ativos (qualquer origem) na vitrine. */
      destaquesAtivos: highlights.activeHighlights,
      /** Destaques inclusos do plano já em uso neste ciclo. */
      destaquesUsadosNoCiclo: highlights.activeIncludedInCycle,
      destaquesRestantes: highlights.remainingSlots,
      highlight_cycle_start: highlights.highlight_cycle_start?.toISOString() ?? null,
      highlight_cycle_end: highlights.highlight_cycle_end?.toISOString() ?? null,
      highlight_cycle_key: highlights.highlight_cycle_key,
      /** Espelho de `destaquesUsadosNoCiclo` (contrato pedido). */
      highlights_used: highlights.activeIncludedInCycle,
      highlights_included: highlights.includedSlots,
      /** Referência comercial: cotas de destaque são comunicadas por ciclo de 30 dias corridos. */
      cicloDestaqueDias: 30,
      prioridadeVitrineElite: officialEliteVitrinePriority(plano),
    });
  } catch (e) {
    console.error("GET /api/pro/plan-summary", e);
    return NextResponse.json(
      { success: false, error: e instanceof Error ? e.message : "Erro" },
      { status: 500 }
    );
  }
}

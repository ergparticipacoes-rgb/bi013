import { NextRequest, NextResponse } from "next/server";
import { connectMongo } from "@/lib/db";
import Property from "@/lib/models/Property";
import { requireServerAdmin } from "@/lib/api-auth-helpers";
import { mongoPropertyToImovel } from "@/lib/property-mapper";

function toAdminPropertyDTO(doc: Record<string, unknown>) {
  return {
    _id: String(doc._id ?? ""),
    titulo: String(doc.titulo ?? ""),
    descricao: String(doc.descricao ?? ""),
    cidade: String(doc.cidade ?? ""),
    bairro: String(doc.bairro ?? ""),
    tipo: String(doc.tipo ?? ""),
    finalidade: String(doc.finalidade ?? ""),
    valor: Number(doc.valor) || 0,
    quartos: Number(doc.quartos) || 0,
    banheiros: Number(doc.banheiros) || 0,
    vagas: Number(doc.vagas) || 0,
    metragem: Number(doc.metragem) || 0,
    imagens: Array.isArray(doc.imagens) ? (doc.imagens as string[]) : [],
    imagemCapa: String(doc.imagemCapa ?? "/img/capas/capa-1.webp"),
    slug: typeof doc.slug === "string" ? doc.slug : "",
    status: String(doc.status ?? ""),
    destaque: Boolean(doc.destaque),
    destaqueFim: doc.destaqueFim ?? null,
    destaqueOrigem: typeof doc.destaqueOrigem === "string" ? doc.destaqueOrigem : null,
    adminReviewPending: doc.adminReviewPending === true,
    isDemo: doc.isDemo === true,
    contato: {
      whatsapp: String((doc.contato as { whatsapp?: unknown } | undefined)?.whatsapp ?? ""),
      telefone: String((doc.contato as { telefone?: unknown } | undefined)?.telefone ?? ""),
    },
    legacyNumericId:
      typeof doc.legacyNumericId === "number" && Number.isFinite(doc.legacyNumericId)
        ? doc.legacyNumericId
        : undefined,
    createdAt: doc.createdAt ?? null,
    updatedAt: doc.updatedAt ?? null,
  };
}

export async function GET(req: NextRequest) {
  if (!(await requireServerAdmin(req))) {
    return NextResponse.json({ success: false, error: "Acesso negado" }, { status: 403 });
  }
  try {
    await connectMongo();
    const { searchParams } = new URL(req.url);
    const demo = searchParams.get("demo");
    const filter: Record<string, unknown> = {};
    if (demo === "1") filter.isDemo = true;
    if (demo === "0") filter.isDemo = false;

    const docs = await Property.find(filter).sort({ createdAt: -1 }).limit(2000).lean();
    const safeDocs = docs.map((d) => toAdminPropertyDTO(d as unknown as Record<string, unknown>));
    return NextResponse.json({
      success: true,
      count: safeDocs.length,
      results: docs.map((d) => mongoPropertyToImovel(d)),
      documents: safeDocs,
    });
  } catch (e: unknown) {
    console.error("GET /api/admin/imoveis", e);
    return NextResponse.json(
      { success: false, error: e instanceof Error ? e.message : "Erro" },
      { status: 500 }
    );
  }
}

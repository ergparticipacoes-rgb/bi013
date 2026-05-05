import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectMongo } from "@/lib/db";
import Property from "@/lib/models/Property";
import { requireServerAdmin } from "@/lib/api-auth-helpers";
import type { PropertyStatus } from "@/lib/models/Property";
import { makePropertySlug } from "@/lib/slugify";
import { sanitizeCaracteristicas } from "@/lib/property-caracteristicas";

function toAdminPropertyDetailDTO(doc: Record<string, unknown>) {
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
    caracteristicas: sanitizeCaracteristicas(doc.caracteristicas),
    isDemo: doc.isDemo === true,
    slug: typeof doc.slug === "string" ? doc.slug : "",
    status: String(doc.status ?? ""),
    destaque: Boolean(doc.destaque),
    destaqueFim: doc.destaqueFim ?? null,
    destaqueOrigem: typeof doc.destaqueOrigem === "string" ? doc.destaqueOrigem : null,
    adminReviewPending: doc.adminReviewPending === true,
    createdAt: doc.createdAt ?? null,
    updatedAt: doc.updatedAt ?? null,
  };
}

function mapFinalidade(f: string | undefined): "venda" | "locacao" | "temporada" {
  if (f === "aluguel" || f === "locacao") return "locacao";
  if (f === "temporada") return "temporada";
  return "venda";
}

function normalizeTipo(t: string): string {
  const x = t.trim();
  const lower = x.charAt(0).toUpperCase() + x.slice(1).toLowerCase();
  const map: Record<string, string> = {
    Studio: "Studio",
    Kitnet: "Kitnet",
    Cobertura: "Cobertura",
    Apartamento: "Apartamento",
    Casa: "Casa",
    Sobrado: "Sobrado",
    Terreno: "Terreno",
    Comercial: "Comercial",
  };
  return map[lower] || map[x] || "Apartamento";
}

type PatchBody = {
  status?: PropertyStatus;
  destaque?: boolean;
  destaqueFim?: string | Date | null;
  isDemo?: boolean;
  /** Marca conferência admin (não altera publicação) */
  adminReviewPending?: boolean;
  titulo?: string;
  valor?: number;
  ativo?: boolean;
  descricao?: string;
  cidade?: string;
  bairro?: string;
  tipo?: string;
  /** aceita venda | aluguel | locacao | temporada */
  finalidade?: string;
  quartos?: number;
  banheiros?: number;
  vagas?: number;
  metragem?: number;
  imagemCapa?: string;
  imagens?: string[];
  caracteristicas?: string[];
};

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!(await requireServerAdmin(req))) {
    return NextResponse.json({ success: false, error: "Acesso negado" }, { status: 403 });
  }
  try {
    const { id } = await params;
    await connectMongo();
    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json({ success: false, error: "ID inválido" }, { status: 400 });
    }
    const doc = await Property.findById(id).lean();
    if (!doc) {
      return NextResponse.json({ success: false, error: "Não encontrado" }, { status: 404 });
    }
    return NextResponse.json({
      success: true,
      document: toAdminPropertyDetailDTO(doc as unknown as Record<string, unknown>),
    });
  } catch (e: unknown) {
    console.error("GET /api/admin/imoveis/[id]", e);
    return NextResponse.json(
      { success: false, error: e instanceof Error ? e.message : "Erro" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!(await requireServerAdmin(req))) {
    return NextResponse.json({ success: false, error: "Acesso negado" }, { status: 403 });
  }
  try {
    const { id } = await params;
    const body = (await req.json()) as PatchBody;
    await connectMongo();

    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json({ success: false, error: "ID inválido" }, { status: 400 });
    }

    const current = await Property.findById(id).lean();
    if (!current) {
      return NextResponse.json({ success: false, error: "Não encontrado" }, { status: 404 });
    }

    const allowed: Record<string, unknown> = {};
    if (body.status !== undefined) allowed.status = body.status;
    if (body.destaque !== undefined) {
      if (body.destaque === true) {
        if (body.destaqueFim === undefined || body.destaqueFim === null) {
          return NextResponse.json(
            {
              success: false,
              error:
                "Para ativar destaque use a ação «Destaque manual» no painel ou envie destaqueFim (data de término). O flag destaque sozinho não é permitido.",
            },
            { status: 400 }
          );
        }
        const fim = new Date(body.destaqueFim as string | Date);
        if (Number.isNaN(fim.getTime())) {
          return NextResponse.json({ success: false, error: "destaqueFim inválido." }, { status: 400 });
        }
        allowed.destaque = true;
        allowed.destaqueFim = fim;
        allowed.destaqueInicio = new Date();
      } else if (body.destaque === false) {
        allowed.destaque = false;
        allowed.destaqueInicio = null;
        allowed.destaqueFim = null;
      }
    }
    if (body.isDemo !== undefined) allowed.isDemo = body.isDemo;
    if (body.adminReviewPending !== undefined) allowed.adminReviewPending = body.adminReviewPending;
    if (body.titulo !== undefined) allowed.titulo = body.titulo.trim();
    if (body.valor !== undefined) allowed.valor = body.valor;
    if (body.ativo !== undefined) allowed.ativo = body.ativo;
    if (body.descricao !== undefined) allowed.descricao = body.descricao.trim();
    if (body.cidade !== undefined) allowed.cidade = body.cidade.trim();
    if (body.bairro !== undefined) allowed.bairro = body.bairro?.trim();
    if (body.tipo !== undefined) allowed.tipo = normalizeTipo(body.tipo);
    if (body.finalidade !== undefined) allowed.finalidade = mapFinalidade(body.finalidade);
    if (body.quartos !== undefined) allowed.quartos = body.quartos;
    if (body.banheiros !== undefined) allowed.banheiros = body.banheiros;
    if (body.vagas !== undefined) allowed.vagas = body.vagas;
    if (body.metragem !== undefined) allowed.metragem = body.metragem;
    if (body.imagemCapa !== undefined) allowed.imagemCapa = body.imagemCapa.trim();
    if (body.imagens !== undefined) allowed.imagens = Array.isArray(body.imagens) ? body.imagens : [];
    if (body.caracteristicas !== undefined) allowed.caracteristicas = sanitizeCaracteristicas(body.caracteristicas);

    const tituloNext = (allowed.titulo as string | undefined) ?? current.titulo;
    const cidadeNext = (allowed.cidade as string | undefined) ?? current.cidade;
    if (body.titulo !== undefined || body.cidade !== undefined) {
      let slug = makePropertySlug(tituloNext, cidadeNext, String(id).slice(-6));
      const clash = await Property.findOne({ slug, _id: { $ne: id } }).lean();
      if (clash) {
        slug = makePropertySlug(tituloNext, cidadeNext, `${String(id).slice(-4)}-${Date.now().toString(36)}`);
      }
      allowed.slug = slug;
    }

    const unsetHighlightMeta =
      body.destaque === false
        ? ({ $unset: { destaqueOrigem: "", destaqueCicloKey: "" } } as Record<string, unknown>)
        : {};

    const doc = await Property.findByIdAndUpdate(
      id,
      Object.keys(unsetHighlightMeta).length
        ? { $set: allowed, ...unsetHighlightMeta }
        : { $set: allowed },
      { new: true }
    ).lean();
    if (!doc) {
      return NextResponse.json({ success: false, error: "Não encontrado" }, { status: 404 });
    }
    return NextResponse.json({
      success: true,
      document: toAdminPropertyDetailDTO(doc as unknown as Record<string, unknown>),
    });
  } catch (e: unknown) {
    console.error("PATCH /api/admin/imoveis/[id]", e);
    return NextResponse.json(
      { success: false, error: e instanceof Error ? e.message : "Erro" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!(await requireServerAdmin(req))) {
    return NextResponse.json({ success: false, error: "Acesso negado" }, { status: 403 });
  }
  try {
    const { id } = await params;
    await connectMongo();
    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json({ success: false, error: "ID inválido" }, { status: 400 });
    }
    const r = await Property.findByIdAndDelete(id);
    if (!r) {
      return NextResponse.json({ success: false, error: "Não encontrado" }, { status: 404 });
    }
    return NextResponse.json({ success: true });
  } catch (e: unknown) {
    console.error("DELETE /api/admin/imoveis/[id]", e);
    return NextResponse.json(
      { success: false, error: e instanceof Error ? e.message : "Erro" },
      { status: 500 }
    );
  }
}

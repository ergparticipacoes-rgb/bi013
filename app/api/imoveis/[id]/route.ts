import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectMongo } from "@/lib/db";
import Property from "@/lib/models/Property";
import { requireServerUser } from "@/lib/api-auth-helpers";
import { mongoPropertyToImovel } from "@/lib/property-mapper";
import { sanitizeCaracteristicas } from "@/lib/property-caracteristicas";
import { normalizeValorImovelFromRequest } from "@/lib/currency-br";
import { savePropertyImages } from "@/lib/upload";
import { safeNumber } from "@/lib/safe-numbers";
import { bodyDeclaresExternalVideoField, pickExternalVideoUrlFromRequestBody } from "@/lib/imovel-api-payload";

type ParsedUpdateBody = {
  body: Record<string, unknown>;
  files: File[];
};

function parseJsonBody(raw: string): Record<string, unknown> {
  try {
    return JSON.parse(raw) as Record<string, unknown>;
  } catch (e) {
    console.error("[PATCH /api/imoveis/:id] JSON.parse(data) falhou:", e, raw.slice(0, 400));
    return {};
  }
}

async function formDataEntryToString(entry: FormDataEntryValue | null): Promise<string | null> {
  if (entry == null) return null;
  if (typeof entry === "string") return entry;
  if (typeof Blob !== "undefined" && entry instanceof Blob) {
    return await entry.text();
  }
  return null;
}

async function parseUpdateBody(req: NextRequest): Promise<ParsedUpdateBody> {
  const contentType = req.headers.get("content-type") || "";
  if (contentType.includes("multipart/form-data")) {
    // FormData no App Router opera em memória (pipeline compatível com memoryStorage).
    const form = await req.formData();
    const dataRaw = await formDataEntryToString(form.get("data"));
    const body = typeof dataRaw === "string" && dataRaw.trim() ? parseJsonBody(dataRaw) : {};
    const files = form
      .getAll("imagens")
      .filter((f): f is File => typeof File !== "undefined" && f instanceof File);
    return { body, files };
  }
  try {
    return { body: (await req.json()) as Record<string, unknown>, files: [] };
  } catch (e) {
    console.error("[PATCH /api/imoveis/:id] req.json() falhou:", e);
    return { body: {}, files: [] };
  }
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await requireServerUser(req);
  if (!session) {
    return NextResponse.json({ success: false, error: "Não autenticado" }, { status: 401 });
  }
  try {
    const { id } = await params;
    await connectMongo();
    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json({ success: false, error: "ID inválido" }, { status: 400 });
    }
    const doc = await Property.findById(id);
    if (!doc) {
      return NextResponse.json({ success: false, error: "Não encontrado" }, { status: 404 });
    }
    const isAdmin = session.role === "admin";
    const owner = doc.contato?.userId === session.userId;
    if (!isAdmin && !owner) {
      return NextResponse.json({ success: false, error: "Sem permissão" }, { status: 403 });
    }

    const { body, files } = await parseUpdateBody(req);
    const allowed = [
      "titulo",
      "descricao",
      "valor",
      "quartos",
      "banheiros",
      "vagas",
      "metragem",
      "imagens",
      "imagemCapa",
      "bairro",
      "cidade",
      "tipo",
      "finalidade",
      "status",
      "caracteristicas",
    ] as const;
    const updateData: Record<string, unknown> = {};
    const extVideoTrim =
      pickExternalVideoUrlFromRequestBody(body) ||
      String(body.externalVideoUrl ?? body.videoUrl ?? "").trim();
    const declaresVideo = bodyDeclaresExternalVideoField(body);
    for (const k of allowed) {
      if (body[k] !== undefined) {
        if (k === "valor") {
          const v = normalizeValorImovelFromRequest(body[k]);
          if (!v.ok) {
            return NextResponse.json({ success: false, error: v.reason }, { status: 400 });
          }
          updateData[k] = v.value;
        } else if (k === "caracteristicas") {
          updateData[k] = sanitizeCaracteristicas(body[k]);
        } else if (k === "quartos" || k === "banheiros" || k === "vagas" || k === "metragem") {
          updateData[k] = safeNumber(body[k], 10_000_000, 0);
        } else if (k === "finalidade") {
          const raw = String(body[k] ?? "")
            .trim()
            .toLowerCase();
          const mapped: "venda" | "locacao" | "temporada" =
            raw === "locacao" || raw === "aluguel" ? "locacao" : raw === "temporada" ? "temporada" : "venda";
          updateData[k] = mapped;
        } else {
          updateData[k] = body[k];
        }
      }
    }

    const contatoBody = body.contato;
    if (contatoBody && typeof contatoBody === "object" && !Array.isArray(contatoBody) && "nome" in contatoBody) {
      const raw = (contatoBody as { nome?: unknown }).nome;
      let n = typeof raw === "string" ? raw.trim() : "";
      if (n.length === 1) n = "";
      if (n.length > 60) n = n.slice(0, 60);
      updateData["contato.nome"] = n;
    }

    if (declaresVideo) {
      updateData.externalVideoUrl = extVideoTrim;
    }
    if (Array.isArray(body.imagensManter)) {
      const keep = body.imagensManter
        .filter((x): x is string => typeof x === "string")
        .map((x) => x.trim())
        .filter((x) => x.startsWith("/") || x.startsWith("http://") || x.startsWith("https://"));
      updateData.imagens = keep;
      updateData.imagemCapa =
        typeof body.imagemCapa === "string" &&
        (body.imagemCapa.trim().startsWith("/") ||
          body.imagemCapa.trim().startsWith("http://") ||
          body.imagemCapa.trim().startsWith("https://"))
          ? body.imagemCapa.trim()
          : keep[0] || "/img/capas/capa-1.webp";
    }
    if (files.length > 0) {
      if (process.env.NODE_ENV === "development") {
        console.log("[UPLOAD /api/imoveis/:id] arquivos recebidos:", files.length);
      }
      const saved = await savePropertyImages(id, files);
      const added = saved.map((f) => f.path);
      if (process.env.NODE_ENV === "development") {
        console.log("[UPLOAD /api/imoveis/:id] urls geradas:", added);
      }
      const currentKeep = Array.isArray(updateData.imagens)
        ? (updateData.imagens as string[])
        : Array.isArray(doc.imagens)
          ? doc.imagens
          : [];
      const merged = [...currentKeep, ...added];
      updateData.imagens = merged;
      if (!updateData.imagemCapa || typeof updateData.imagemCapa !== "string") {
        updateData.imagemCapa = merged[0] || doc.imagemCapa || "/img/capas/capa-1.webp";
      }
    }
    if (Object.keys(updateData).length === 0) {
      return NextResponse.json({ success: false, error: "Nada para atualizar" }, { status: 400 });
    }
    const updateSet: Record<string, unknown> = {
      ...updateData,
    };
    if (declaresVideo) {
      updateSet.externalVideoUrl = extVideoTrim;
    }

    const updated = await Property.findByIdAndUpdate(
      id,
      {
        $set: updateSet,
      },
      {
        new: true,
        runValidators: false,
        strict: false,
      }
    ).lean();
    return NextResponse.json(
      { success: true, property: updated },
      {
        headers: {
          "Cache-Control": "private, no-store, max-age=0, must-revalidate",
        },
      }
    );
  } catch (e: unknown) {
    console.error("PATCH /api/imoveis/:id", e);
    return NextResponse.json(
      { success: false, error: e instanceof Error ? e.message : "Erro" },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  return PATCH(req, ctx);
}

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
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
    const d = doc as { externalVideoUrl?: unknown; videoUrl?: unknown };
    const toStr = (v: unknown) => (typeof v === "string" ? v.trim() : v == null ? "" : String(v).trim());
    const resolvedVideoUrl = toStr(d.externalVideoUrl || d.videoUrl);
    return NextResponse.json(
      {
        success: true,
        property: {
          ...doc,
          externalVideoUrl: resolvedVideoUrl,
          videoUrl: resolvedVideoUrl,
          imagens: Array.isArray((doc as { imagens?: unknown }).imagens)
            ? (doc as { imagens: string[] }).imagens
            : [],
        },
        view: mongoPropertyToImovel(doc),
      },
      {
        headers: {
          "Cache-Control": "private, no-store, max-age=0, must-revalidate",
        },
      }
    );
  } catch (e: unknown) {
    return NextResponse.json(
      { success: false, error: e instanceof Error ? e.message : "Erro" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await requireServerUser(req);
  if (!session) {
    return NextResponse.json({ success: false, error: "Não autenticado" }, { status: 401 });
  }
  try {
    const { id } = await params;
    await connectMongo();
    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json({ success: false, error: "ID inválido" }, { status: 400 });
    }
    const doc = await Property.findById(id);
    if (!doc) {
      return NextResponse.json({ success: false, error: "Não encontrado" }, { status: 404 });
    }
    const isAdmin = session.role === "admin";
    const owner = doc.contato?.userId === session.userId;
    if (!isAdmin && !owner) {
      return NextResponse.json({ success: false, error: "Sem permissão" }, { status: 403 });
    }
    await Property.findByIdAndDelete(id);
    return NextResponse.json({ success: true });
  } catch (e: unknown) {
    return NextResponse.json(
      { success: false, error: e instanceof Error ? e.message : "Erro" },
      { status: 500 }
    );
  }
}

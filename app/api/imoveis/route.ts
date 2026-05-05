import { NextRequest, NextResponse } from "next/server";
import { connectMongo } from "@/lib/db";
import Property from "@/lib/models/Property";
import { mongoPropertyToImovel } from "@/lib/property-mapper";
import { requireServerUser } from "@/lib/api-auth-helpers";
import { getUsersCollection } from "@/lib/users";
import { resolveProfessionalPropertyLimit } from "@/lib/users";
import { ObjectId } from "mongodb";
import { makePropertySlug } from "@/lib/slugify";
import type { PropertyStatus } from "@/lib/models/Property";
import { aggregatePublishedSorted } from "@/lib/property-vitrine-query";
import { ENABLE_SMART_RANKING, sortPublishedDocsBySmartRanking } from "@/lib/imoveis-ranking-score";
import { DB_STATUS_COUNTING_TOWARD_LIMIT } from "@/lib/property-limit";
import type { UserDocument } from "@/types/user";
import { sanitizeCaracteristicas } from "@/lib/property-caracteristicas";
import { normalizeValorImovelFromRequest, safeQueryLimit } from "@/lib/currency-br";
import { safeNumber, safeSkipFromPageLimit } from "@/lib/safe-numbers";
import { savePropertyImages, UPLOAD_MAX_FILES } from "@/lib/upload";

const MAX_IMAGENS = 40;
const MAX_IMAGE_PATH_CHARS = 1024;

function toMinePropertyDTO(doc: Record<string, unknown>) {
  return {
    _id: String(doc._id ?? ""),
    titulo: String(doc.titulo ?? ""),
    slug: typeof doc.slug === "string" ? doc.slug : "",
    tipo: String(doc.tipo ?? ""),
    finalidade: String(doc.finalidade ?? ""),
    cidade: String(doc.cidade ?? ""),
    bairro: String(doc.bairro ?? ""),
    valor: Number(doc.valor) || 0,
    quartos: Number(doc.quartos) || 0,
    banheiros: Number(doc.banheiros) || 0,
    vagas: Number(doc.vagas) || 0,
    metragem: Number(doc.metragem) || 0,
    imagemCapa: String(doc.imagemCapa ?? "/img/capas/capa-1.webp"),
    imagens: Array.isArray(doc.imagens) ? (doc.imagens as string[]) : [],
    status: String(doc.status ?? ""),
    destaque: doc.destaque === true,
    createdAt: doc.createdAt ?? null,
    updatedAt: doc.updatedAt ?? null,
    expiresAt: doc.expiresAt ?? null,
  };
}

function sanitizeImagenesPayload(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const out: string[] = [];
  for (const item of raw.slice(0, MAX_IMAGENS)) {
    if (typeof item !== "string") continue;
    const p = item.trim();
    if (!p.startsWith("/") && !p.startsWith("http://") && !p.startsWith("https://")) continue;
    if (p.length > MAX_IMAGE_PATH_CHARS) continue;
    out.push(p);
  }
  return out;
}

export async function GET(req: NextRequest) {
  try {
    await connectMongo();
    const { searchParams } = new URL(req.url);
    const mine = searchParams.get("mine") === "1";
    const limit = safeQueryLimit(searchParams.get("limit"), 500, 1000);

    if (mine) {
      const session = await requireServerUser(req);
      if (!session) {
        return NextResponse.json({ success: false, error: "Não autenticado" }, { status: 401 });
      }
      const { page, skip } = safeSkipFromPageLimit(searchParams.get("page"), limit);
      const docs = await Property.find({ "contato.userId": session.userId })
        .sort({ updatedAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean();
      return NextResponse.json({
        success: true,
        results: docs.map((d) => mongoPropertyToImovel(d)),
        raw: docs.map((d) => toMinePropertyDTO(d as unknown as Record<string, unknown>)),
      });
    }

    const now = new Date();
    let docs = await aggregatePublishedSorted(
      {
        status: "publicado",
        $or: [{ expiresAt: { $exists: false } }, { expiresAt: null }, { expiresAt: { $gt: now } }],
      },
      limit
    );
    docs = sortPublishedDocsBySmartRanking(docs, ENABLE_SMART_RANKING);

    return NextResponse.json({
      success: true,
      count: docs.length,
      results: docs.map((d) => mongoPropertyToImovel(d)),
    });
  } catch (e: unknown) {
    console.error("GET /api/imoveis", e);
    return NextResponse.json(
      { success: false, error: e instanceof Error ? e.message : "Erro" },
      { status: 500 }
    );
  }
}

type BodyPost = {
  titulo?: string;
  tipo?: string;
  finalidade?: string;
  cidade?: string;
  bairro?: string;
  descricao?: string;
  quartos?: number;
  banheiros?: number;
  vagas?: number;
  metragem?: number;
  valor?: number;
  imagens?: string[];
  imagemCapa?: string;
  externalVideoUrl?: string;
  videoUrl?: string;
  telefone?: string;
  whatsapp?: string;
  /** operador_master / profissional: contato do perfil vs customizado no anúncio */
  contatoModo?: "padrao" | "custom";
  contatoNome?: string;
  contatoWhatsapp?: string;
  contatoEmail?: string;
  /** Particular: nome público do anunciante (mesmo path Mongo `contato.nome`). */
  contato?: { nome?: string };
  caracteristicas?: string[];
};

type PostBodyParsed = {
  body: BodyPost;
  files: File[];
  isMultipart: boolean;
};

async function formDataEntryToString(entry: FormDataEntryValue | null): Promise<string | null> {
  if (entry == null) return null;
  if (typeof entry === "string") return entry;
  if (typeof Blob !== "undefined" && entry instanceof Blob) {
    return await entry.text();
  }
  return null;
}

async function parsePostBody(req: NextRequest): Promise<PostBodyParsed> {
  const contentType = req.headers.get("content-type") || "";
  if (contentType.includes("multipart/form-data")) {
    const formData = await req.formData();
    const dataRaw = await formDataEntryToString(formData.get("data"));
    let body: BodyPost = {} as BodyPost;
    try {
      body = dataRaw ? (JSON.parse(dataRaw) as BodyPost) : ({} as BodyPost);
    } catch {
      console.error("Erro ao parsear data do imóvel");
      body = {} as BodyPost;
    }
    const files = formData
      .getAll("imagens")
      .filter((f): f is File => typeof File !== "undefined" && f instanceof File);
    return { body, files, isMultipart: true };
  }
  return { body: (await req.json()) as BodyPost, files: [], isMultipart: false };
}

/** Dígitos com DDI 55 para BR; null se inválido */
function normalizeWhatsappE164(raw: string): string | null {
  const d = raw.replace(/\D/g, "");
  if (d.length < 10) return null;
  if (d.startsWith("55") && d.length >= 12) return d;
  if (d.length === 10 || d.length === 11) return `55${d}`;
  if (d.length >= 12) return d;
  return null;
}

function defaultWaE164FromUser(userDoc: UserDocument): string | null {
  const raw = userDoc.whatsapp || userDoc.telefone || "";
  return normalizeWhatsappE164(raw);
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

export async function POST(req: NextRequest) {
  try {
    const session = await requireServerUser(req);
    if (!session) {
      return NextResponse.json({ success: false, error: "Não autenticado" }, { status: 401 });
    }
    if (session.role === "admin") {
      return NextResponse.json({ success: false, error: "Use o painel admin" }, { status: 400 });
    }

    const { body, files, isMultipart } = await parsePostBody(req);
    const extVideoTrim =
      typeof body.externalVideoUrl === "string" ? body.externalVideoUrl.trim() : "";
    const rawVideoField = body.externalVideoUrl ?? body.videoUrl;
    void rawVideoField;
    const {
      titulo,
      tipo,
      finalidade: finRaw,
      cidade,
      bairro,
      descricao,
      quartos,
      banheiros,
      vagas,
      metragem,
      valor,
      imagens: imagensRaw = [],
      imagemCapa,
      telefone,
      whatsapp,
      contatoModo: contatoModoRaw,
      contatoNome,
      contatoWhatsapp,
      contatoEmail,
      contato: contatoBody,
      caracteristicas,
    } = body;

    if (!titulo?.trim() || !tipo || !cidade?.trim()) {
      return NextResponse.json({ success: false, error: "Campos obrigatórios ausentes" }, { status: 400 });
    }

    const valorNorm = normalizeValorImovelFromRequest(valor);
    if (!valorNorm.ok) {
      return NextResponse.json({ success: false, error: valorNorm.reason }, { status: 400 });
    }
    const valorNumerico = valorNorm.value;

    const imagens = isMultipart ? [] : sanitizeImagenesPayload(imagensRaw);
    if (isMultipart && files.length > UPLOAD_MAX_FILES) {
      return NextResponse.json(
        { success: false, error: `Máximo de ${UPLOAD_MAX_FILES} imagens por imóvel.` },
        { status: 400 }
      );
    }
    const quartosN = quartos !== undefined && quartos !== null ? safeNumber(quartos, 100, 0) : undefined;
    const banheirosN = banheiros !== undefined && banheiros !== null ? safeNumber(banheiros, 100, 0) : undefined;
    const vagasN = vagas !== undefined && vagas !== null ? safeNumber(vagas, 1000, 0) : undefined;
    const metragemN = metragem !== undefined && metragem !== null ? safeNumber(metragem, 10_000_000, 0) : undefined;

    const users = await getUsersCollection();
    let userDoc = null;
    try {
      userDoc = await users.findOne({ _id: new ObjectId(session.userId) });
    } catch {
      return NextResponse.json({ success: false, error: "Usuário inválido" }, { status: 400 });
    }
    if (!userDoc) {
      return NextResponse.json({ success: false, error: "Usuário não encontrado" }, { status: 404 });
    }

    await connectMongo();
    const limite =
      userDoc.role === "profissional"
        ? resolveProfessionalPropertyLimit(userDoc)
        : typeof userDoc.limite_imoveis === "number" && userDoc.limite_imoveis >= 0
          ? userDoc.limite_imoveis
          : resolveProfessionalPropertyLimit(userDoc);
    const existing = await Property.countDocuments({
      "contato.userId": session.userId,
      status: { $in: [...DB_STATUS_COUNTING_TOWARD_LIMIT] },
    });
    let consumedExtraListingCredit = false;
    if (userDoc.role === "particular" && existing >= limite) {
      const extrasDisponiveis =
        typeof userDoc.anuncios_extras_disponiveis === "number" && userDoc.anuncios_extras_disponiveis > 0
          ? Math.floor(userDoc.anuncios_extras_disponiveis)
          : 0;
      if (extrasDisponiveis <= 0) {
        return NextResponse.json(
          { success: false, error: "Limite de imóveis atingido para o seu plano." },
          { status: 403 }
        );
      }
      const consume = await users.updateOne(
        {
          _id: userDoc._id,
          anuncios_extras_disponiveis: { $gt: 0 },
        },
        {
          $inc: { anuncios_extras_disponiveis: -1 },
        }
      );
      if (consume.modifiedCount === 0) {
        return NextResponse.json(
          { success: false, error: "Limite de imóveis atingido para o seu plano." },
          { status: 403 }
        );
      }
      consumedExtraListingCredit = true;
    }
    if (userDoc.role === "profissional" && limite > 0 && existing >= limite) {
      return NextResponse.json(
        { success: false, error: "Limite de imóveis atingido para o seu plano." },
        { status: 403 }
      );
    }
    if (userDoc.role === "operador_master" && limite > 0 && existing >= limite) {
      return NextResponse.json(
        { success: false, error: "Limite de imóveis atingido." },
        { status: 403 }
      );
    }

    const finalidade = mapFinalidade(finRaw);
    const tipoNorm = normalizeTipo(tipo);

    const operatorWaE164 =
      (process.env.OPERATOR_MASTER_WHATSAPP_E164 || "5513982259477").replace(/\D/g, "") ||
      "5513982259477";

    const contatoModo = contatoModoRaw === "custom" ? "custom" : "padrao";
    const nomeCustom = typeof contatoNome === "string" ? contatoNome.trim() : "";
    const waCustomRaw = typeof contatoWhatsapp === "string" ? contatoWhatsapp.trim() : "";
    const emailCustom =
      typeof contatoEmail === "string" && contatoEmail.trim()
        ? contatoEmail.trim().toLowerCase()
        : undefined;

    let contatoBlock: {
      nome: string;
      telefone: string;
      whatsapp: string;
      userId: string;
      email?: string;
    };

    if (userDoc.role === "operador_master") {
      if (contatoModo === "custom") {
        if (!nomeCustom || !waCustomRaw) {
          return NextResponse.json(
            { success: false, error: "Nome e WhatsApp do contato são obrigatórios para contato customizado." },
            { status: 400 }
          );
        }
        const waNorm = normalizeWhatsappE164(waCustomRaw);
        if (!waNorm) {
          return NextResponse.json(
            { success: false, error: "WhatsApp inválido. Informe DDD + número." },
            { status: 400 }
          );
        }
        contatoBlock = {
          nome: nomeCustom,
          telefone: waNorm,
          whatsapp: waNorm,
          userId: session.userId,
          ...(emailCustom ? { email: emailCustom } : {}),
        };
      } else {
        contatoBlock = {
          nome: userDoc.nome,
          telefone: operatorWaE164,
          whatsapp: operatorWaE164,
          userId: session.userId,
        };
      }
    } else if (userDoc.role === "profissional") {
      if (contatoModo === "custom") {
        if (!nomeCustom || !waCustomRaw) {
          return NextResponse.json(
            { success: false, error: "Nome e WhatsApp do contato são obrigatórios para contato customizado." },
            { status: 400 }
          );
        }
        const waNorm = normalizeWhatsappE164(waCustomRaw);
        if (!waNorm) {
          return NextResponse.json(
            { success: false, error: "WhatsApp inválido. Informe DDD + número." },
            { status: 400 }
          );
        }
        contatoBlock = {
          nome: nomeCustom,
          telefone: waNorm,
          whatsapp: waNorm,
          userId: session.userId,
          ...(emailCustom ? { email: emailCustom } : {}),
        };
      } else {
        const wa = defaultWaE164FromUser(userDoc);
        if (!wa) {
          return NextResponse.json(
            {
              success: false,
              error:
                "Cadastre telefone ou WhatsApp no perfil, ou escolha \"Usar outro contato\" e preencha os dados.",
            },
            { status: 400 }
          );
        }
        contatoBlock = {
          nome: userDoc.nome,
          telefone: wa,
          whatsapp: wa,
          userId: session.userId,
        };
      }
    } else {
      const waDigits = (whatsapp || telefone || userDoc.telefone || "").replace(/\D/g, "");
      const wa = waDigits.startsWith("55") ? waDigits : `55${waDigits}`;
      let nomePublico = userDoc.nome;
      if (contatoBody && typeof contatoBody === "object" && !Array.isArray(contatoBody)) {
        const r = (contatoBody as { nome?: unknown }).nome;
        if (typeof r === "string") {
          const t = r.trim();
          if (t.length >= 2) nomePublico = t.slice(0, 60);
        }
      }
      contatoBlock = {
        nome: nomePublico,
        telefone: telefone || userDoc.telefone || "",
        whatsapp: wa,
        userId: session.userId,
      };
    }

    const capRaw = typeof imagemCapa === "string" ? imagemCapa.trim() : "";
    const cap =
      (capRaw.startsWith("/") || capRaw.startsWith("http://") || capRaw.startsWith("https://")) &&
      capRaw.length <= MAX_IMAGE_PATH_CHARS
        ? capRaw
        : imagens[0] ?? "/img/capas/capa-1.webp";
    const slugBase = makePropertySlug(titulo, cidade, Date.now().toString(36));

    const tipoUsuario: "particular" | "profissional" | "admin" | "operador_master" =
      userDoc.role === "profissional"
        ? "profissional"
        : userDoc.role === "particular"
          ? "particular"
          : userDoc.role === "operador_master"
            ? "operador_master"
            : "admin";

    let doc;
    try {
      const expiresAt =
        userDoc.role === "particular" && consumedExtraListingCredit
          ? (() => {
              const d = new Date();
              d.setDate(d.getDate() + 30);
              return d;
            })()
          : undefined;
      doc = await Property.create({
        titulo: titulo.trim(),
        slug: slugBase,
        tipo: tipoNorm,
        finalidade,
        valor: valorNumerico,
        cidade: cidade.trim(),
        bairro: bairro?.trim(),
        descricao: descricao?.trim(),
        quartos: quartosN,
        banheiros: banheirosN,
        vagas: vagasN,
        metragem: metragemN,
        caracteristicas: sanitizeCaracteristicas(caracteristicas),
        imagens,
        imagemCapa: cap,
        externalVideoUrl: extVideoTrim,
        userId: session.userId,
        tipoUsuario,
        contato: contatoBlock,
        status: "publicado" as PropertyStatus,
        ...(expiresAt ? { expiresAt } : {}),
        adminReviewPending: true,
        destaque: false,
        isDemo: false,
      });
    } catch (e) {
      if (consumedExtraListingCredit) {
        try {
          await users.updateOne({ _id: userDoc._id }, { $inc: { anuncios_extras_disponiveis: 1 } });
        } catch {
          /* noop */
        }
      }
      throw e;
    }
    if (extVideoTrim) {
      await Property.updateOne({ _id: doc._id }, { $set: { externalVideoUrl: extVideoTrim } });
      doc.set("externalVideoUrl", extVideoTrim);
    }
    if (isMultipart && files.length > 0) {
      const saved = await savePropertyImages(doc._id.toString(), files);
      const imagePaths = saved.map((f) => f.path);
      const nextCover = imagePaths[0] ?? doc.imagemCapa;
      doc.imagens = imagePaths;
      doc.imagemCapa = nextCover;
      /** Garantir vídeo após upload (evita perda em edge cases do documento Mongoose). */
      doc.externalVideoUrl = extVideoTrim;
      await doc.save();
    }

    return NextResponse.json({
      success: true,
      id: doc._id.toString(),
      slug: doc.slug,
      imagemCapa: doc.imagemCapa,
      imagens: doc.imagens,
      externalVideoUrl:
        typeof (doc as { externalVideoUrl?: unknown }).externalVideoUrl === "string"
          ? (doc as { externalVideoUrl: string }).externalVideoUrl.trim()
          : "",
      videoUrl:
        typeof (doc as { externalVideoUrl?: unknown }).externalVideoUrl === "string"
          ? (doc as { externalVideoUrl: string }).externalVideoUrl.trim()
          : "",
    });
  } catch (e: unknown) {
    console.error("POST /api/imoveis", e);
    return NextResponse.json(
      { success: false, error: e instanceof Error ? e.message : "Erro ao salvar" },
      { status: 500 }
    );
  }
}

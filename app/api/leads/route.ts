import clientPromise from "@/lib/mongodb";
import { persistLead } from "@/lib/leads/persistLead";
import { NextRequest, NextResponse } from "next/server";
import { requireServerAdmin } from "@/lib/api-auth-helpers";
import { DEFAULT_WHATSAPP_BUSINESS_E164 } from "@/lib/whatsapp";
import { requireServerUser } from "@/lib/api-auth-helpers";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

function digitsOnly(s: string): string {
  return s.replace(/\D/g, "");
}

function normalizeWhatsappE164(raw: string): string {
  const digits = digitsOnly(raw);
  if (!digits) return "";
  return digits.startsWith("55") ? digits : `55${digits}`;
}

function normalizeTelefone(body: Record<string, unknown>): string {
  const raw =
    (typeof body.telefone === "string" && body.telefone) ||
    (typeof body.whatsapp === "string" && body.whatsapp) ||
    "";
  return raw.trim();
}

function getTipoImovel(body: Record<string, unknown>): string {
  const t =
    (typeof body.tipo_imovel === "string" && body.tipo_imovel) ||
    (typeof body.tipoImovel === "string" && body.tipoImovel) ||
    "";
  return t.trim();
}

function getValorFaixa(body: Record<string, unknown>): string {
  const v =
    (typeof body.valor === "string" && body.valor) ||
    (typeof body.faixaValor === "string" && body.faixaValor) ||
    "";
  return v.trim();
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as Record<string, unknown>;

    const origem =
      (typeof body.origem === "string" && body.origem.trim()) || "landing_busca013";

    if (origem === "detalhe-imovel") {
      const nome = typeof body.nome === "string" ? body.nome.trim() : "";
      const whatsappRaw = typeof body.whatsapp === "string" ? body.whatsapp.trim() : "";
      const propertyId =
        typeof body.propertyId === "string"
          ? body.propertyId.trim()
          : typeof body.property_id === "string"
            ? body.property_id.trim()
            : "";
      const propertyTitle = typeof body.propertyTitle === "string" ? body.propertyTitle.trim() : "";
      const ownerId =
        typeof body.ownerId === "string"
          ? body.ownerId.trim()
          : typeof body.user_id === "string"
            ? body.user_id.trim()
            : "";
      const message = typeof body.message === "string" ? body.message.trim() : "";

      if (nome.length < 2) {
        return NextResponse.json({ success: false, error: "Nome deve ter ao menos 2 caracteres." }, { status: 400 });
      }
      if (digitsOnly(whatsappRaw).length < 10) {
        return NextResponse.json({ success: false, error: "WhatsApp inválido." }, { status: 400 });
      }
      if (!propertyId) {
        return NextResponse.json({ success: false, error: "propertyId é obrigatório." }, { status: 400 });
      }
      if (!ownerId) {
        return NextResponse.json({ success: false, error: "ownerId é obrigatório." }, { status: 400 });
      }

      const client = await clientPromise;
      const db = client.db("bi013");
      const payload = {
        idImovel: propertyId,
        propertyId,
        property_id: propertyId,
        propertyTitle: propertyTitle || "Imóvel",
        ownerId,
        user_id: ownerId,
        nome,
        telefone: normalizeWhatsappE164(whatsappRaw),
        whatsapp: normalizeWhatsappE164(whatsappRaw),
        mensagem: message,
        message,
        origem: "detalhe-imovel",
        tipo: "imovel",
        status: "novo",
        data: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      const result = await db.collection("leads").insertOne(payload);
      return NextResponse.json({ success: true, leadId: String(result.insertedId) });
    }

    const nome = typeof body.nome === "string" ? body.nome.trim() : "";
    const telefoneRaw = normalizeTelefone(body);
    const cidade = typeof body.cidade === "string" ? body.cidade.trim() : "";
    const tipoImovel = getTipoImovel(body);
    const faixaValor = getValorFaixa(body);
    const finalidade =
      typeof body.finalidade === "string" ? body.finalidade.trim() : "";
    const prazo = typeof body.prazo === "string" ? body.prazo.trim() : "";
    const observacoes =
      typeof body.observacoes === "string" ? body.observacoes.trim() : "";
    const emailRaw = typeof body.email === "string" ? body.email.trim() : "";
    const property_id =
      typeof body.property_id === "string" ? body.property_id.trim() : undefined;
    const user_id = typeof body.user_id === "string" ? body.user_id.trim() : undefined;

    if (!nome) {
      return NextResponse.json({ success: false, error: "Nome é obrigatório." }, { status: 400 });
    }
    const telDigits = digitsOnly(telefoneRaw);
    if (!telefoneRaw || telDigits.length < 10) {
      return NextResponse.json(
        {
          success: false,
          error: "Telefone é obrigatório (mínimo 10 dígitos com DDD).",
        },
        { status: 400 }
      );
    }
    if (!cidade) {
      return NextResponse.json({ success: false, error: "Cidade é obrigatória." }, { status: 400 });
    }
    if (!tipoImovel) {
      return NextResponse.json(
        { success: false, error: "Tipo de imóvel é obrigatório." },
        { status: 400 }
      );
    }
    if (!faixaValor) {
      return NextResponse.json(
        { success: false, error: "Faixa de valor é obrigatória." },
        { status: 400 }
      );
    }

    const email =
      emailRaw ||
      `lead-${Date.now()}@placeholder.buscaimoveis013.local`;

    const mensagemDetalhe = [
      "[Busca personalizada]",
      `Finalidade: ${finalidade || "—"}`,
      `Prazo: ${prazo || "—"}`,
      observacoes ? `Observações: ${observacoes}` : "",
    ]
      .filter(Boolean)
      .join("\n");

    const { insertedId, whatsappGatewayOk } = await persistLead({
      origem,
      nome,
      telefone: telefoneRaw,
      email,
      cidade,
      mensagem: mensagemDetalhe,
      tipoImovel,
      faixaValor,
      finalidade: finalidade || undefined,
      prazo: prazo || undefined,
      observacoes: observacoes || undefined,
      idImovel: "busca-personalizada",
      property_id: property_id || null,
      user_id: user_id || null,
      canalPreferido: "whatsapp",
      canal: "busca-personalizada",
    });

    const mensagem = `
Novo lead recebido:
Nome: ${nome}
Telefone: ${telefoneRaw}
Cidade: ${cidade}
Tipo: ${tipoImovel}
Valor: ${faixaValor}
${finalidade ? `Finalidade: ${finalidade}` : ""}
${prazo ? `Prazo: ${prazo}` : ""}
${observacoes ? `Obs.: ${observacoes}` : ""}
`.trim();

    const whatsappUrl = `https://wa.me/${DEFAULT_WHATSAPP_BUSINESS_E164}?text=${encodeURIComponent(mensagem)}`;

    return NextResponse.json({
      success: true,
      insertedId: String(insertedId),
      whatsappUrl,
      whatsappGatewayOk,
    });
  } catch (error) {
    console.error("POST /api/leads:", error);
    return NextResponse.json(
      {
        success: false,
        error: String(error),
      },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  const session = await requireServerUser(request);
  if (!session) {
    return NextResponse.json({ success: false, error: "Não autenticado" }, { status: 401 });
  }
  try {
    const client = await clientPromise;
    const db = client.db("bi013");
    const isAdmin = await requireServerAdmin(request);
    const query = isAdmin
      ? {}
      : {
          $or: [{ ownerId: session.userId }, { user_id: session.userId }],
        };
    const docs = await db
      .collection("leads")
      .find(query)
      .sort({ createdAt: -1, _id: -1 })
      .limit(500)
      .toArray();

    const leads = docs.map((doc) => {
      const id = doc._id;
      const data = doc.data ?? doc.createdAt ?? new Date();
      const createdAt = doc.createdAt ?? doc.data ?? new Date();
      const updatedAt = doc.updatedAt ?? createdAt;
      return {
        _id: String(id),
        idImovel: doc.idImovel ?? "—",
        propertyId:
          (typeof doc.propertyId === "string" && doc.propertyId) ||
          (typeof doc.property_id === "string" ? doc.property_id : undefined),
        propertyTitle: typeof doc.propertyTitle === "string" ? doc.propertyTitle : undefined,
        ownerId:
          (typeof doc.ownerId === "string" && doc.ownerId) ||
          (typeof doc.user_id === "string" ? doc.user_id : undefined),
        property_id: doc.property_id != null ? String(doc.property_id) : undefined,
        user_id: doc.user_id != null ? String(doc.user_id) : undefined,
        nome: doc.nome ?? "",
        email: doc.email ?? "",
        telefone: doc.telefone ?? "",
        whatsapp:
          (typeof doc.whatsapp === "string" && doc.whatsapp) ||
          (typeof doc.telefone === "string" ? doc.telefone : ""),
        cidade: doc.cidade ?? "",
        mensagem: doc.mensagem ?? "",
        tipoImovel: doc.tipoImovel ?? doc.tipo_imovel,
        faixaValor: doc.faixaValor ?? doc.valor,
        finalidade: doc.finalidade,
        prazo: doc.prazo,
        observacoes: doc.observacoes,
        origem: doc.origem ?? "form",
        tipo: typeof doc.tipo === "string" ? doc.tipo : undefined,
        plano_interesse: typeof doc.plano_interesse === "string" ? doc.plano_interesse : undefined,
        etapa_funil: typeof doc.etapa_funil === "string" ? doc.etapa_funil : undefined,
        canal: doc.canal,
        status: (doc.status as string) ?? "novo",
        score: typeof doc.score === "number" ? doc.score : 0,
        data: data instanceof Date ? data.toISOString() : String(data),
        createdAt: createdAt instanceof Date ? createdAt.toISOString() : String(createdAt),
        updatedAt: updatedAt instanceof Date ? updatedAt.toISOString() : String(updatedAt),
        utm_source: doc.utm_source,
        utm_medium: doc.utm_medium,
        utm_campaign: doc.utm_campaign,
        pagina: typeof doc.pagina === "string" ? doc.pagina : undefined,
        assunto: typeof doc.assunto === "string" ? doc.assunto : undefined,
      };
    });

    return NextResponse.json({ leads }, { status: 200 });
  } catch (error) {
    console.error("GET /api/leads:", error);
    return NextResponse.json(
      {
        error: "Não foi possível carregar os leads. Tente novamente.",
      },
      { status: 500 }
    );
  }
}

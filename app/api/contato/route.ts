import { NextRequest, NextResponse } from "next/server";
import { persistLead } from "@/lib/leads/persistLead";
import { maskEmail, maskPhone } from "@/lib/log-mask";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

interface ContatoData {
  nome: string;
  email: string;
  telefone: string;
  assunto: string;
  mensagem: string;
}

export async function POST(request: NextRequest) {
  try {
    const body: ContatoData = await request.json();

    if (!body.nome || !body.email || !body.telefone || !body.mensagem) {
      return NextResponse.json(
        { error: "Todos os campos obrigatórios devem ser preenchidos (nome, e-mail, telefone, mensagem)." },
        { status: 400 }
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(body.email)) {
      return NextResponse.json({ error: "E-mail inválido" }, { status: 400 });
    }

    const nome = body.nome.trim();
    const email = body.email.trim().toLowerCase();
    const telefone = body.telefone.trim();
    const assunto = (body.assunto || "").trim();
    const mensagem = body.mensagem.trim();

    if (mensagem.length < 10) {
      return NextResponse.json(
        { error: "A mensagem deve ter pelo menos 10 caracteres." },
        { status: 400 }
      );
    }

    const textoCompleto = assunto
      ? `Assunto: ${assunto}\n\n${mensagem}`
      : mensagem;

    console.log("[contato] recebido:", { nome, email: maskEmail(email), telefone: maskPhone(telefone) });

    const { insertedId, whatsappGatewayOk } = await persistLead({
      origem: "suporte",
      nome,
      telefone,
      email,
      cidade: "Não informado",
      mensagem: textoCompleto,
      tipoImovel: "—",
      faixaValor: "—",
      finalidade: assunto ? `Suporte — ${assunto}` : "Suporte — Fale conosco",
      prazo: "—",
      observacoes: "",
      idImovel: "suporte",
      /** Canal fixo para filtro no CRM (`/dashboard/leads`). */
      canal: "pagina_suporte",
      canalPreferido: "email",
      pagina: "/suporte",
      assunto: assunto || undefined,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Mensagem recebida com sucesso",
        id: String(insertedId),
        whatsappGatewayOk,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Erro ao processar contato:", error);
    return NextResponse.json({ error: "Erro interno do servidor" }, { status: 500 });
  }
}

export async function GET() {
  return NextResponse.json(
    { message: "Endpoint para envio de contato — use POST com JSON (nome, email, telefone, mensagem, assunto opcional)." },
    { status: 200 }
  );
}

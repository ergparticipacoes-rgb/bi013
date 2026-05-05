// app/api/whatsapp/route.ts
// WhatsApp Business Gateway (mock inicial)

import { NextRequest, NextResponse } from "next/server";
import { appendFileSync, mkdirSync } from "fs";
import { join } from "path";
import { maskPhone } from "@/lib/log-mask";

interface WhatsAppRequest {
  idImovel: string;
  mensagem: string;
  telefoneDestino: string;
  nome?: string;
}

function logWhatsApp(request: WhatsAppRequest) {
  const logDir = join(process.cwd(), "logs", "v63");
  const logPath = join(logDir, "whatsapp.log");
  
  try {
    // Garantir que o diretório existe
    mkdirSync(logDir, { recursive: true });
    
    const timestamp = new Date().toISOString();
    const safeDestino = maskPhone(request.telefoneDestino);
    const logEntry = `[${timestamp}] WhatsApp Gateway Mock | Destino: ${safeDestino} | Imovel: ${request.idImovel}\n`;
    
    appendFileSync(logPath, logEntry, "utf-8");
  } catch (error) {
    console.error("Erro ao escrever log de WhatsApp:", error);
  }
}

export async function POST(request: NextRequest) {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json(
      { success: false, message: "Endpoint indisponível" },
      { status: 410 }
    );
  }

  try {
    const body: WhatsAppRequest = await request.json();

    // Validação
    if (!body.telefoneDestino || !body.mensagem || !body.idImovel) {
      return NextResponse.json(
        { error: "Campos obrigatórios faltando (telefoneDestino, mensagem, idImovel)" },
        { status: 400 }
      );
    }

    // Log da requisição
    logWhatsApp(body);

    // Mock de envio via WhatsApp Business
    // Em produção, aqui seria a integração com Twilio, Meta Cloud API, etc.
    const mockResponse = {
      status: "ok",
      message: "Mensagem enviada ao WhatsApp Business simulado.",
      messageId: `wa_${Date.now()}_${Math.random().toString(36).substring(7)}`,
      telefoneDestino: body.telefoneDestino,
      timestamp: new Date().toISOString(),
    };

    return NextResponse.json(mockResponse, { status: 200 });
  } catch (error: unknown) {
    console.error("Erro no WhatsApp Gateway");
    return NextResponse.json(
      { error: "Erro ao processar requisição WhatsApp" },
      { status: 500 }
    );
  }
}


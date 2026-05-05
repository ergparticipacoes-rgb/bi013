import { NextResponse } from "next/server";

import clientPromise from "@/lib/mongodb";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

function sanitizeText(value: unknown): string {
  if (typeof value !== "string") return "";
  return value.trim().replace(/\s+/g, " ").slice(0, 180);
}

function normalizeEmail(value: unknown): string {
  if (typeof value !== "string") return "";
  return value.trim().toLowerCase();
}

function onlyDigits(value: unknown): string {
  if (typeof value !== "string") return "";
  return value.replace(/\D/g, "");
}

export async function POST(req: Request) {
  try {
    const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;

    const nome = sanitizeText(body.nome);
    const email = normalizeEmail(body.email);
    const whatsapp = onlyDigits(body.whatsapp);
    const plano = sanitizeText(body.plano).toLowerCase();

    if (nome.length < 2) {
      return NextResponse.json({ success: false, error: "Nome inválido." }, { status: 400 });
    }
    if (!email.includes("@")) {
      return NextResponse.json({ success: false, error: "E-mail inválido." }, { status: 400 });
    }
    if (whatsapp.length < 10) {
      return NextResponse.json({ success: false, error: "WhatsApp inválido." }, { status: 400 });
    }
    if (!["start", "pro", "plus", "elite"].includes(plano)) {
      return NextResponse.json({ success: false, error: "Plano inválido." }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db("bi013");
    const now = new Date();

    const duplicateWindowStart = new Date(now.getTime() - 15 * 60 * 1000);
    const duplicate = await db.collection("leads").findOne({
      tipo: "plano",
      email,
      plano_interesse: plano,
      createdAt: { $gte: duplicateWindowStart },
    });

    if (duplicate?._id) {
      return NextResponse.json({ success: true, leadId: String(duplicate._id), deduplicated: true });
    }

    const doc = {
      idImovel: "plano",
      nome,
      email,
      telefone: whatsapp,
      whatsapp,
      mensagem: `Interesse no plano ${plano.toUpperCase()}`,
      tipo: "plano",
      plano_interesse: plano,
      origem: "pagina_planos",
      etapa_funil: "iniciou_checkout",
      status: "novo",
      data: now,
      createdAt: now,
      updatedAt: now,
    };

    const result = await db.collection("leads").insertOne(doc);
    return NextResponse.json({ success: true, leadId: String(result.insertedId) });
  } catch (error) {
    console.error("POST /api/leads/plano:", error);
    return NextResponse.json({ success: false, error: "Erro ao capturar lead." }, { status: 500 });
  }
}

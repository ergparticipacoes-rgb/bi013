import { NextRequest, NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { requireServerAdmin } from "@/lib/api-auth-helpers";
import { connectMongo } from "@/lib/db";
import Property from "@/lib/models/Property";
import { getUsersCollection } from "@/lib/users";
import { getExpirationStatus } from "@/lib/expiration";

function daysRemaining(date: Date): number {
  const now = new Date();
  const dayMs = 1000 * 60 * 60 * 24;
  return Math.ceil((date.getTime() - now.getTime()) / dayMs);
}

export async function GET(req: NextRequest) {
  if (!(await requireServerAdmin(req))) {
    return NextResponse.json({ success: false, error: "Acesso negado" }, { status: 403 });
  }
  try {
    await connectMongo();
    const docs = await Property.find({
      isDemo: { $ne: true },
      tipoUsuario: "particular",
      expiresAt: { $ne: null },
    })
      .sort({ expiresAt: 1 })
      .lean();

    const userIds = Array.from(new Set(docs.map((d) => d.userId).filter((v): v is string => !!v)));
    const validObjectIds = userIds.filter((id) => ObjectId.isValid(id)).map((id) => new ObjectId(id));
    const users = await getUsersCollection();
    const userDocs = validObjectIds.length ? await users.find({ _id: { $in: validObjectIds } }).toArray() : [];
    const userById = new Map(
      userDocs.map((u) => [u._id!.toString(), { nome: u.nome, clientCode: u.clientCode, whatsapp: u.whatsapp, telefone: u.telefone }])
    );

    const rows = docs.map((p) => {
      const expiresAtRaw = p.expiresAt;
      const expiresAt = expiresAtRaw instanceof Date ? expiresAtRaw : new Date(expiresAtRaw ?? new Date());
      const status = getExpirationStatus(expiresAt);
      const owner = p.userId ? userById.get(p.userId) : undefined;
      return {
        id: p._id.toString(),
        titulo: p.titulo,
        userId: p.userId ?? null,
        clienteNome: owner?.nome ?? p.contato?.nome ?? "—",
        clientCode: owner?.clientCode ?? null,
        whatsapp: owner?.whatsapp ?? p.contato?.whatsapp ?? owner?.telefone ?? p.contato?.telefone ?? "",
        cidade: p.cidade ?? "—",
        bairro: p.bairro ?? "—",
        publicadoEm: p.createdAt ?? null,
        venceEm: expiresAt,
        diasRestantes: daysRemaining(expiresAt),
        status,
        contatoStatus: p.lastExpirationContactAt ? "done" : "pending",
        lastExpirationContactAt: p.lastExpirationContactAt ?? null,
      };
    });

    return NextResponse.json({ success: true, rows });
  } catch (error) {
    console.error("GET /api/admin/vencimentos/particular", error);
    return NextResponse.json({ success: false, error: "Erro ao carregar vencimentos particulares." }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  if (!(await requireServerAdmin(req))) {
    return NextResponse.json({ success: false, error: "Acesso negado" }, { status: 403 });
  }
  try {
    await connectMongo();
    const body = await req.json();
    const propertyId = typeof body.propertyId === "string" ? body.propertyId.trim() : "";
    const action = typeof body.action === "string" ? body.action : "";

    if (!ObjectId.isValid(propertyId)) {
      return NextResponse.json({ success: false, error: "ID do imóvel inválido." }, { status: 400 });
    }
    if (action !== "mark_contact_done") {
      return NextResponse.json({ success: false, error: "Ação inválida." }, { status: 400 });
    }

    await Property.updateOne(
      { _id: propertyId },
      { $set: { lastExpirationContactAt: new Date(), updatedAt: new Date() } }
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("PATCH /api/admin/vencimentos/particular", error);
    return NextResponse.json({ success: false, error: "Erro ao atualizar contato do particular." }, { status: 500 });
  }
}

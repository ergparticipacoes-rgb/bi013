import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getSession } from "@/lib/session";
import { getUsersCollection, resolveProfessionalPropertyLimit } from "@/lib/users";
import type { MeResponse } from "@/types/me";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
  }

  const { userId, role: cookieRole } = session;

  if (cookieRole === "admin" && userId === "env-admin") {
    const body: MeResponse = {
      id: "env-admin",
      clientCode: "CL-013-0000",
      nome: "Administrador",
      email: process.env.ADMIN_EMAIL ?? "",
      role: "admin",
      plano: "elite",
      limiteImoveis: 999999,
      telefone: "",
      createdAt: null,
    };
    return NextResponse.json(body);
  }

  if (!ObjectId.isValid(userId)) {
    return NextResponse.json({ error: "Sessão inválida" }, { status: 401 });
  }

  const users = await getUsersCollection();
  const user = await users.findOne({ _id: new ObjectId(userId) });
  if (!user) {
    return NextResponse.json({ error: "Usuário não encontrado" }, { status: 401 });
  }

  if (user.role !== cookieRole) {
    return NextResponse.json({ error: "Sessão inconsistente" }, { status: 401 });
  }

  const wa = user.whatsapp?.trim() || user.telefone?.trim() || "";
  const limiteEfetivo =
    user.role === "profissional"
      ? resolveProfessionalPropertyLimit(user)
      : typeof user.limite_imoveis === "number" && user.limite_imoveis >= 0
        ? user.limite_imoveis
        : resolveProfessionalPropertyLimit(user);
  const anunciosExtrasDisponiveis =
    typeof user.anuncios_extras_disponiveis === "number" && user.anuncios_extras_disponiveis > 0
      ? Math.floor(user.anuncios_extras_disponiveis)
      : 0;
  const limiteComCreditos =
    user.role === "particular" ? limiteEfetivo + anunciosExtrasDisponiveis : limiteEfetivo;

  const body: MeResponse = {
    id: user._id!.toString(),
    clientCode: user.clientCode,
    nome: user.nome,
    email: user.email,
    role: user.role,
    plano: user.plano,
    limiteImoveis: limiteComCreditos,
    anunciosExtrasDisponiveis: anunciosExtrasDisponiveis || undefined,
    telefone: user.telefone ?? "",
    whatsapp: wa || undefined,
    createdAt: user.createdAt instanceof Date ? user.createdAt.toISOString() : null,
  };

  return NextResponse.json(body);
}

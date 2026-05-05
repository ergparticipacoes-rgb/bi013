import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { ObjectId } from "mongodb";
import { requireServerUser } from "@/lib/api-auth-helpers";
import { getUsersCollection } from "@/lib/users";

type Body = {
  currentPassword?: string;
  newPassword?: string;
  confirmPassword?: string;
};

export async function PATCH(req: NextRequest) {
  const session = await requireServerUser(req);
  if (!session) {
    return NextResponse.json({ success: false, error: "Faça login para continuar." }, { status: 401 });
  }
  if (session.role === "admin" || session.userId === "env-admin") {
    return NextResponse.json(
      { success: false, error: "Esta área é apenas para contas particular ou profissional." },
      { status: 403 }
    );
  }

  let body: Body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ success: false, error: "JSON inválido" }, { status: 400 });
  }

  const { currentPassword, newPassword, confirmPassword } = body;
  if (
    typeof currentPassword !== "string" ||
    typeof newPassword !== "string" ||
    typeof confirmPassword !== "string"
  ) {
    return NextResponse.json(
      { success: false, error: "Preencha senha atual, nova senha e confirmação." },
      { status: 400 }
    );
  }

  if (newPassword !== confirmPassword) {
    return NextResponse.json(
      { success: false, error: "A nova senha e a confirmação não coincidem." },
      { status: 400 }
    );
  }

  if (newPassword.length < 8) {
    return NextResponse.json(
      { success: false, error: "A nova senha deve ter pelo menos 8 caracteres." },
      { status: 400 }
    );
  }

  if (newPassword === currentPassword) {
    return NextResponse.json(
      { success: false, error: "A nova senha deve ser diferente da atual." },
      { status: 400 }
    );
  }

  if (!ObjectId.isValid(session.userId)) {
    return NextResponse.json({ success: false, error: "Sessão inválida." }, { status: 400 });
  }

  try {
    const users = await getUsersCollection();
    const user = await users.findOne({ _id: new ObjectId(session.userId) });
    if (!user?.senha_hash) {
      return NextResponse.json({ success: false, error: "Usuário não encontrado." }, { status: 404 });
    }

    const ok = await bcrypt.compare(currentPassword, user.senha_hash);
    if (!ok) {
      return NextResponse.json(
        { success: false, error: "Senha atual incorreta. Verifique e tente novamente." },
        { status: 401 }
      );
    }

    const senha_hash = await bcrypt.hash(newPassword, 10);
    await users.updateOne(
      { _id: new ObjectId(session.userId) },
      { $set: { senha_hash, updatedAt: new Date() } }
    );

    return NextResponse.json({ success: true });
  } catch (e) {
    console.error("PATCH /api/account/password", e);
    return NextResponse.json(
      { success: false, error: "Não foi possível atualizar a senha. Tente novamente." },
      { status: 500 }
    );
  }
}

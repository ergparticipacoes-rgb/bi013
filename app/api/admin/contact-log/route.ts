import { NextRequest, NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { requireServerAdmin } from "@/lib/api-auth-helpers";
import { getUsersCollection } from "@/lib/users";

export async function PATCH(req: NextRequest) {
  if (!(await requireServerAdmin(req))) {
    return NextResponse.json({ success: false, error: "Acesso negado" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const userId = typeof body.userId === "string" ? body.userId.trim() : "";
    const contactStatus = body.contactStatus;

    if (!ObjectId.isValid(userId)) {
      return NextResponse.json({ success: false, error: "ID de usuário inválido." }, { status: 400 });
    }
    if (contactStatus !== "pending" && contactStatus !== "done") {
      return NextResponse.json({ success: false, error: "Status de contato inválido." }, { status: 400 });
    }

    const users = await getUsersCollection();
    const result = await users.updateOne(
      { _id: new ObjectId(userId) },
      {
        $set: {
          contactStatus,
          lastContactAt: new Date(),
          updatedAt: new Date(),
        },
      }
    );
    if (result.matchedCount === 0) {
      return NextResponse.json({ success: false, error: "Usuário não encontrado." }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("PATCH /api/admin/contact-log", error);
    return NextResponse.json({ success: false, error: "Erro ao registrar contato." }, { status: 500 });
  }
}

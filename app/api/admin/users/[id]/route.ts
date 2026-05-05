import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { ObjectId } from "mongodb";
import { getServerAuthUser, requireServerAdmin } from "@/lib/api-auth-helpers";
import {
  defaultLimiteImoveis,
  getUsersCollection,
  normalizeEmail,
  resolveProfessionalPropertyLimit,
  validateProfessionalCapacityConfig,
} from "@/lib/users";
import type { UserRole, UserStatus } from "@/types/user";
import { initializeHighlightCycleOnPlanActivation } from "@/lib/highlight-cycle";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!(await requireServerAdmin(req))) {
    return NextResponse.json({ success: false, error: "Acesso negado" }, { status: 403 });
  }
  try {
    const { id } = await params;
    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ success: false, error: "ID inválido" }, { status: 400 });
    }
    const body = await req.json();
    const users = await getUsersCollection();
    const $set: Record<string, unknown> = { updatedAt: new Date() };
    const current = await users.findOne({ _id: new ObjectId(id) });
    if (!current) {
      return NextResponse.json({ success: false, error: "Não encontrado" }, { status: 404 });
    }

    if (typeof body.nome === "string") $set.nome = body.nome.trim();
    if (typeof body.email === "string") $set.email = normalizeEmail(body.email);
    if (typeof body.telefone === "string") $set.telefone = body.telefone.trim();
    if (typeof body.whatsapp === "string") $set.whatsapp = body.whatsapp.trim();
    if (body.role && ["admin", "particular", "profissional"].includes(body.role)) {
      $set.role = body.role as UserRole;
    }
    if (typeof body.plano === "string") $set.plano = body.plano.trim() || null;
    if (body.plano === null) $set.plano = null;
    if (typeof body.limite_imoveis === "number") $set.limite_imoveis = body.limite_imoveis;
    if (typeof body.imoveis_ilimitados === "boolean") $set.imoveis_ilimitados = body.imoveis_ilimitados;
    if (
      body.limite_imoveis_customizado === null ||
      (typeof body.limite_imoveis_customizado === "number" && body.limite_imoveis_customizado >= 0)
    ) {
      $set.limite_imoveis_customizado = body.limite_imoveis_customizado;
    }
    if (body.status && ["ativo", "pendente", "inativo"].includes(body.status)) {
      $set.status = body.status as UserStatus;
    }
    if (typeof body.password === "string" && body.password.length >= 6) {
      $set.senha_hash = await bcrypt.hash(body.password, 10);
    }

    const nextRole = (($set.role as UserRole | undefined) ?? current.role) as UserRole;
    const nextPlano = (($set.plano as string | null | undefined) ?? current.plano) ?? null;
    if (nextRole === "profissional") {
      const nextIlimitado =
        typeof body.imoveis_ilimitados === "boolean"
          ? body.imoveis_ilimitados
          : current.imoveis_ilimitados === true;
      let nextCustom: number | null =
        typeof current.limite_imoveis_customizado === "number"
          ? current.limite_imoveis_customizado
          : null;
      if (body.limite_imoveis_customizado === null) {
        nextCustom = null;
      } else if (typeof body.limite_imoveis_customizado === "number") {
        nextCustom = body.limite_imoveis_customizado;
      }
      const capOk = validateProfessionalCapacityConfig({
        plano: nextPlano,
        imoveis_ilimitados: nextIlimitado,
        limite_imoveis_customizado: nextCustom,
      });
      if (!capOk.ok) {
        return NextResponse.json({ success: false, error: capOk.error }, { status: 400 });
      }
      $set.limite_imoveis = resolveProfessionalPropertyLimit({
        role: "profissional",
        plano: nextPlano,
        imoveis_ilimitados: nextIlimitado,
        limite_imoveis_customizado: nextCustom,
      });
    } else if (typeof $set.limite_imoveis !== "number") {
      $set.limite_imoveis = defaultLimiteImoveis(nextRole, nextPlano);
    }

    const planoChangedForPro =
      nextRole === "profissional" &&
      (typeof body.plano === "string" || body.plano === null) &&
      nextPlano !== current.plano;

    const result = await users.updateOne({ _id: new ObjectId(id) }, { $set });
    if (result.matchedCount > 0 && planoChangedForPro) {
      await initializeHighlightCycleOnPlanActivation(id, nextPlano);
    }
    return NextResponse.json({ success: true });
  } catch (e: unknown) {
    console.error("PATCH /api/admin/users/[id]", e);
    return NextResponse.json(
      { success: false, error: e instanceof Error ? e.message : "Erro" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!(await requireServerAdmin(req))) {
    return NextResponse.json({ success: false, error: "Acesso negado" }, { status: 403 });
  }
  const actor = await getServerAuthUser(req);
  try {
    const { id } = await params;
    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ success: false, error: "ID inválido" }, { status: 400 });
    }
    if (actor?.userId === id) {
      return NextResponse.json(
        { success: false, error: "Não é possível excluir o próprio usuário." },
        { status: 400 }
      );
    }
    const users = await getUsersCollection();
    const r = await users.deleteOne({ _id: new ObjectId(id) });
    if (r.deletedCount === 0) {
      return NextResponse.json({ success: false, error: "Não encontrado" }, { status: 404 });
    }
    return NextResponse.json({ success: true });
  } catch (e: unknown) {
    console.error("DELETE /api/admin/users/[id]", e);
    return NextResponse.json(
      { success: false, error: e instanceof Error ? e.message : "Erro" },
      { status: 500 }
    );
  }
}

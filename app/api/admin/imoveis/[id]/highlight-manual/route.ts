import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectMongo } from "@/lib/db";
import Property from "@/lib/models/Property";
import { getServerAuthUser, requireServerAdmin } from "@/lib/api-auth-helpers";
import { insertAuditLog } from "@/lib/audit-log";
import { isDestaqueAtivo } from "@/lib/property-destaque";
import { DESTAQUE_ORIGEM_ADMIN_MANUAL } from "@/lib/plan-highlight-quota";

const MAX_MANUAL_DAYS = 366;
const DEFAULT_DAYS = 30;

type Body = {
  action?: "apply" | "remove";
  /** Se não enviar `destaqueFim`, usa dias corridos a partir de agora (padrão 30). */
  durationDays?: number;
  /** Data/hora final ISO 8601 (opcional). */
  destaqueFim?: string;
};

function parseEndDate(raw: string | undefined, now: Date): Date | null {
  if (!raw || typeof raw !== "string") return null;
  const d = new Date(raw.trim());
  if (Number.isNaN(d.getTime())) return null;
  if (d.getTime() <= now.getTime()) return null;
  const max = new Date(now);
  max.setDate(max.getDate() + MAX_MANUAL_DAYS);
  if (d.getTime() > max.getTime()) return null;
  return d;
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!(await requireServerAdmin(req))) {
    return NextResponse.json({ success: false, error: "Acesso negado" }, { status: 403 });
  }
  const actor = await getServerAuthUser(req);
  if (!actor) {
    return NextResponse.json({ success: false, error: "Sessão sem usuário." }, { status: 401 });
  }

  try {
    const { id } = await params;
    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json({ success: false, error: "ID inválido" }, { status: 400 });
    }

    const body = (await req.json().catch(() => ({}))) as Body;
    const action = body.action;
    if (action !== "apply" && action !== "remove") {
      return NextResponse.json({ success: false, error: "action inválida (apply | remove)." }, { status: 400 });
    }

    await connectMongo();
    const doc = await Property.findById(id).lean();
    if (!doc) {
      return NextResponse.json({ success: false, error: "Não encontrado" }, { status: 404 });
    }

    const now = new Date();
    const origem = (doc as { destaqueOrigem?: string }).destaqueOrigem;
    const ativo = isDestaqueAtivo(doc as { destaque?: boolean; destaqueFim?: Date | string | null });

    if (action === "remove") {
      if (origem !== DESTAQUE_ORIGEM_ADMIN_MANUAL) {
        return NextResponse.json(
          {
            success: false,
            error:
              "Só é possível encerrar destaque aplicado como manual pelo admin. Destaque de plano ou Mercado Pago não é alterado aqui.",
          },
          { status: 400 }
        );
      }

      await Property.updateOne(
        { _id: id },
        {
          $set: { destaque: false, destaqueInicio: null, destaqueFim: null, updatedAt: now },
          $unset: { destaqueOrigem: "", destaqueCicloKey: "" },
        }
      );

      await insertAuditLog({
        actor_user_id: actor.userId,
        entity_type: "property",
        entity_id: id,
        action: "highlight_manual_remove",
        meta: { previousOrigem: origem },
      });

      const updated = await Property.findById(id).lean();
      return NextResponse.json({ success: true, document: updated });
    }

    /* apply */
    if (ativo && origem && origem !== DESTAQUE_ORIGEM_ADMIN_MANUAL) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Já existe destaque ativo de plano ou pagamento neste imóvel. Encerre-o pelo fluxo normal ou aguarde o fim do período antes de aplicar destaque manual.",
        },
        { status: 409 }
      );
    }

    let fim: Date | null = parseEndDate(body.destaqueFim, now);
    if (!fim) {
      let days =
        typeof body.durationDays === "number" && Number.isFinite(body.durationDays)
          ? Math.round(body.durationDays)
          : DEFAULT_DAYS;
      if (days < 1) days = DEFAULT_DAYS;
      if (days > MAX_MANUAL_DAYS) days = MAX_MANUAL_DAYS;
      fim = new Date(now);
      fim.setDate(fim.getDate() + days);
    }

    await Property.updateOne(
      { _id: id },
      {
        $set: {
          destaque: true,
          destaqueInicio: now,
          destaqueFim: fim,
          destaqueOrigem: DESTAQUE_ORIGEM_ADMIN_MANUAL,
          updatedAt: now,
        },
        $unset: { destaqueCicloKey: "" },
      }
    );

    await insertAuditLog({
      actor_user_id: actor.userId,
      entity_type: "property",
      entity_id: id,
      action: "highlight_manual_apply",
      meta: {
        destaqueFim: fim.toISOString(),
        durationDaysRequested: body.durationDays,
        destaqueFimRequested: body.destaqueFim ?? null,
        replacedManual: ativo && origem === DESTAQUE_ORIGEM_ADMIN_MANUAL,
      },
    });

    const updated = await Property.findById(id).lean();
    return NextResponse.json({ success: true, document: updated });
  } catch (e: unknown) {
    console.error("POST /api/admin/imoveis/[id]/highlight-manual", e);
    return NextResponse.json(
      { success: false, error: e instanceof Error ? e.message : "Erro" },
      { status: 500 }
    );
  }
}

import { ObjectId } from "mongodb";
import { getUsersCollection } from "@/lib/users";
import type { UserDocument } from "@/types/user";
import { officialHighlightSlotsIncludedPerCycle } from "@/lib/pro-plans-catalog";

/** Ciclo comercial de cotas de destaque incluídas (dias corridos). */
export const HIGHLIGHT_CYCLE_DAYS = 30;

/** Duração padrão ao aplicar destaque com saldo do plano. */
export const HIGHLIGHT_INCLUDED_PROPERTY_DAYS = 30;

/** Dias corridos no fuso local (alinhado a `destaqueFim` em pagamentos MP). */
export function addCalendarDays(base: Date, days: number): Date {
  const d = new Date(base);
  d.setDate(d.getDate() + days);
  return d;
}

/**
 * Ao pagar/ativar plano: inicia (ou reinicia) janela de 30 dias e incrementa a chave do ciclo
 * para não misturar cotas com destaques inclusos de ciclos anteriores.
 */
export async function initializeHighlightCycleOnPlanActivation(
  userId: string,
  planId: string | null
): Promise<void> {
  if (!ObjectId.isValid(userId)) return;
  const users = await getUsersCollection();
  const now = new Date();
  const oid = new ObjectId(userId);
  const u = await users.findOne({ _id: oid, role: "profissional" });
  if (!u) return;
  const nextKey = (typeof u.highlight_cycle_key === "number" ? u.highlight_cycle_key : 0) + 1;
  const included = officialHighlightSlotsIncludedPerCycle(planId);
  await users.updateOne(
    { _id: oid },
    {
      $set: {
        highlight_cycle_start: now,
        highlight_cycle_end: addCalendarDays(now, HIGHLIGHT_CYCLE_DAYS),
        highlights_included: included,
        highlight_cycle_key: nextKey,
        updatedAt: now,
      },
    }
  );
}

/**
 * Garante datas de ciclo no usuário profissional: cria na primeira leitura ou avança janelas
 * de 30 dias corridos até `now` ficar dentro de [start, end].
 */
export async function ensureProfessionalHighlightCycle(userId: string): Promise<UserDocument | null> {
  if (!ObjectId.isValid(userId)) return null;
  const users = await getUsersCollection();
  const oid = new ObjectId(userId);
  const user = await users.findOne({ _id: oid, role: "profissional" });
  if (!user) return null;

  const plano = user.plano ?? null;
  const now = new Date();
  const includedFromPlan = officialHighlightSlotsIncludedPerCycle(plano);

  let rollEnd = user.highlight_cycle_end;
  let rollStart = user.highlight_cycle_start;
  let rollKey = typeof user.highlight_cycle_key === "number" ? user.highlight_cycle_key : 0;

  /** Documentos legados com fim de ciclo mas sem chave — corrige para contagem de inclusos. */
  if (rollEnd && rollKey < 1) {
    rollKey = 1;
    await users.updateOne({ _id: oid }, { $set: { highlight_cycle_key: rollKey, updatedAt: now } });
  }

  if (!rollEnd) {
    const newKey = rollKey > 0 ? rollKey + 1 : 1;
    await users.updateOne(
      { _id: oid },
      {
        $set: {
          highlight_cycle_start: now,
          highlight_cycle_end: addCalendarDays(now, HIGHLIGHT_CYCLE_DAYS),
          highlights_included: includedFromPlan,
          highlight_cycle_key: newKey,
          updatedAt: now,
        },
      }
    );
    return (await users.findOne({ _id: oid })) as UserDocument | null;
  }

  if (now.getTime() <= rollEnd.getTime()) {
    if (includedFromPlan > (typeof user.highlights_included === "number" ? user.highlights_included : 0)) {
      await users.updateOne(
        { _id: oid },
        { $set: { highlights_included: includedFromPlan, updatedAt: now } }
      );
    }
    return (await users.findOne({ _id: oid })) as UserDocument | null;
  }

  let start = rollStart ?? now;
  let end = rollEnd;
  let key = rollKey;
  while (now.getTime() > end.getTime()) {
    start = end;
    end = addCalendarDays(start, HIGHLIGHT_CYCLE_DAYS);
    key += 1;
  }

  await users.updateOne(
    { _id: oid },
    {
      $set: {
        highlight_cycle_start: start,
        highlight_cycle_end: end,
        highlight_cycle_key: key,
        highlights_included: officialHighlightSlotsIncludedPerCycle(plano),
        updatedAt: now,
      },
    }
  );
  return (await users.findOne({ _id: oid })) as UserDocument | null;
}

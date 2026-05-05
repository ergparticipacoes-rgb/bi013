import Property from "@/lib/models/Property";
import { connectMongo } from "@/lib/db";

const USERS_COLLECTION = "users";

/**
 * Ordenação vitrine:
 * 1) destaque pago ativo (destaque + destaqueFim > agora)
 * 2) Elite: prioridade entre demais anúncios (dono com plano `elite`)
 * 3) demos / ordem legada
 * 4) mais recentes
 */
export function vitrineSortStages(limit: number, now: Date) {
  return [
    {
      $addFields: {
        ownerKey: { $ifNull: ["$contato.userId", "$userId"] },
      },
    },
    {
      $lookup: {
        from: USERS_COLLECTION,
        let: { ok: "$ownerKey" },
        pipeline: [
          {
            $match: {
              $expr: {
                $and: [
                  { $ne: ["$$ok", null] },
                  { $ne: ["$$ok", ""] },
                  {
                    $eq: [
                      "$_id",
                      {
                        $convert: {
                          input: "$$ok",
                          to: "objectId",
                          onError: null,
                          onNull: null,
                        },
                      },
                    ],
                  },
                ],
              },
            },
          },
          { $project: { _id: 0, plano: 1 } },
        ],
        as: "_ownerPlan",
      },
    },
    {
      $addFields: {
        destaqueVivo: {
          $cond: {
            if: {
              $and: [
                { $eq: ["$destaque", true] },
                { $ne: [{ $ifNull: ["$destaqueFim", null] }, null] },
                { $gt: ["$destaqueFim", now] },
              ],
            },
            then: 1,
            else: 0,
          },
        },
        boostEliteVitrine: {
          $cond: {
            if: { $eq: [{ $arrayElemAt: ["$_ownerPlan.plano", 0] }, "elite"] },
            then: 1,
            else: 0,
          },
        },
      },
    },
    {
      $sort: {
        destaqueVivo: -1 as const,
        boostEliteVitrine: -1 as const,
        isDemo: 1 as const,
        createdAt: -1 as const,
      },
    },
    { $limit: limit },
    {
      $unset: ["_ownerPlan", "ownerKey", "boostEliteVitrine", "destaqueVivo"],
    },
  ];
}

export async function aggregatePublishedSorted(match: Record<string, unknown>, limit: number) {
  await connectMongo();
  const now = new Date();
  const lim = Number.isFinite(limit) && limit > 0 ? Math.min(Math.floor(limit), 5000) : 500;
  return Property.aggregate([{ $match: match }, ...vitrineSortStages(lim, now)]);
}

import mongoose from "mongoose";
import Property from "@/lib/models/Property";
import { DB_NAME } from "@/lib/db";

/**
 * Logs objetivos no servidor quando `VITRINE_DEBUG=1` (ex.: .env.local).
 * Remova ou desative depois de validar a vitrine.
 */
export async function logVitrineDiagnostics(params: {
  match: Record<string, unknown>;
  aggregateReturned: number;
}): Promise<void> {
  if (process.env.VITRINE_DEBUG !== "1") return;

  try {
    const dbName = mongoose.connection.db?.databaseName ?? DB_NAME;
    const coll = Property.collection.name;

    const [total, publicado, demoPublicado, statusBreakdown] = await Promise.all([
      Property.countDocuments(),
      Property.countDocuments({ status: "publicado" }),
      Property.countDocuments({ status: "publicado", isDemo: true }),
      Property.aggregate([
        { $group: { _id: "$status", n: { $sum: 1 } } },
        { $sort: { n: -1 } },
      ]),
    ]);

    console.log(
      "[vitrine:debug]",
      JSON.stringify({
        database: dbName,
        collection: coll,
        totalDocuments: total,
        countStatusPublicado: publicado,
        countPublicadoIsDemo: demoPublicado,
        statusBreakdown,
        matchUsed: params.match,
        aggregateReturned: params.aggregateReturned,
        hint:
          total === 0
            ? "Coleção vazia — rode: npm run seed:demos (requer MONGODB_URI; db bi013, collection properties)"
            : publicado === 0
              ? "Nenhum documento com status=publicado — conferir seeds ou migrar status"
              : "OK — documentos publicados existem",
      })
    );
  } catch (e) {
    console.error("[vitrine:debug] erro ao coletar diagnóstico:", e instanceof Error ? e.message : e);
  }
}

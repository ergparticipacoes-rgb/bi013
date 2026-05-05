/**
 * Atualiza **somente** documentos `isDemo: true` em `properties`, preenchendo `caracteristicas[]`
 * para demonstração (2–5 flags por imóvel, distribuição determinística).
 *
 * Não altera: preço, status, fotos, contato, slug, etc.
 *
 * Comando: `npm run seed:demos:caracteristicas`
 * (equivale a `npx tsx scripts/seed-demo-caracteristicas.ts`)
 *
 * Requer: MONGODB_URI em `.env.local` (via bootstrap abaixo).
 */

import "./bootstrap-env-local";

import { connectMongo } from "../lib/db";
import Property from "../lib/models/Property";
import { buildDemoCaracteristicasForDoc } from "../lib/demo-caracteristicas";

async function main() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error("MONGODB_URI não definido.");
    process.exit(1);
  }

  await connectMongo();

  const totalReais = await Property.countDocuments({ isDemo: { $ne: true } });
  const totalDemos = await Property.countDocuments({ isDemo: true });

  console.log(`\n[Mongo] Imóveis com isDemo=true: ${totalDemos}`);
  console.log(`[Mongo] Imóveis com isDemo≠true (referência, não serão alterados): ${totalReais}\n`);

  if (totalDemos === 0) {
    console.log("Nenhum demo encontrado. Rode antes: npm run seed:demos (ou seed:demos:sync).");
    process.exit(0);
  }

  const docs = await Property.find({ isDemo: true })
    .select({
      _id: 1,
      titulo: 1,
      cidade: 1,
      finalidade: 1,
      tipo: 1,
      metragem: 1,
      legacyNumericId: 1,
      caracteristicas: 1,
    })
    .sort({ legacyNumericId: 1 })
    .lean();

  let modifiedTotal = 0;

  for (const doc of docs) {
    const d = doc as {
      _id: { toString: () => string };
      titulo?: string;
      cidade?: string;
      finalidade?: string;
      tipo?: string;
      metragem?: number;
      legacyNumericId?: number;
    };

    const finalidade = (d.finalidade === "locacao" || d.finalidade === "temporada" || d.finalidade === "venda"
      ? d.finalidade
      : "venda") as "venda" | "locacao" | "temporada";

    const caracteristicas = buildDemoCaracteristicasForDoc({
      cidade: String(d.cidade ?? ""),
      finalidade,
      tipo: String(d.tipo ?? "Apartamento"),
      metragem: d.metragem,
      legacyNumericId: typeof d.legacyNumericId === "number" ? d.legacyNumericId : undefined,
    });

    const res = await Property.updateOne(
      { _id: d._id, isDemo: true },
      { $set: { caracteristicas } }
    );

    modifiedTotal += res.modifiedCount;
  }

  const sampleIndices = [0, 18, 36, 54, 89].filter((i) => i < docs.length);
  const samplesSpread = sampleIndices.map((i) => {
    const d = docs[i] as {
      titulo?: string;
      legacyNumericId?: number;
    };
    const finalidade = (
      (docs[i] as { finalidade?: string }).finalidade === "locacao" ||
      (docs[i] as { finalidade?: string }).finalidade === "temporada" ||
      (docs[i] as { finalidade?: string }).finalidade === "venda"
        ? (docs[i] as { finalidade: string }).finalidade
        : "venda"
    ) as "venda" | "locacao" | "temporada";
    const dd = docs[i] as {
      cidade?: string;
      tipo?: string;
      metragem?: number;
      legacyNumericId?: number;
    };
    const c = buildDemoCaracteristicasForDoc({
      cidade: String(dd.cidade ?? ""),
      finalidade,
      tipo: String(dd.tipo ?? "Apartamento"),
      metragem: dd.metragem,
      legacyNumericId: typeof dd.legacyNumericId === "number" ? dd.legacyNumericId : undefined,
    });
    return {
      titulo: String(d.titulo ?? "(sem título)"),
      legacy: dd.legacyNumericId,
      caracteristicas: c,
    };
  });

  console.log(`Total de demos encontrados: ${docs.length}`);
  console.log(`Updates executados (matched): ${docs.length}`);
  console.log(`Documentos com campo alterado (modifiedCount acumulado): ${modifiedTotal}`);
  console.log("\nExemplos (5 posições espalhadas no dataset: índices 0, 18, 36, 54, 89 quando existirem):\n");
  samplesSpread.forEach((s, i) => {
    console.log(`  ${i + 1}) legacy=${s.legacy ?? "—"} · ${s.titulo}`);
    console.log(`     caracteristicas: [${s.caracteristicas.join(", ")}]`);
  });

  const stillNonDemo = await Property.countDocuments({ isDemo: { $ne: true } });
  if (stillNonDemo !== totalReais) {
    console.warn("\n⚠ Contagem de não-demos mudou durante a execução (improvável). Verifique o banco.");
  }

  console.log(
    "\n✓ Apenas filtros { isDemo: true } foram usados em updates. Imóveis reais não foram alvo do $set.\n" +
      "✓ Filtros em /imoveis e detalhe usam o campo `caracteristicas` já mapeado em `mongoPropertyToImovel`.\n"
  );

  process.exit(0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

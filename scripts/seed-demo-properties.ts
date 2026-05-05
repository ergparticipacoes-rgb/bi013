/**
 * Seed: importa demos de `imoveis-demo-expanded` para MongoDB.
 *
 * Banco: **bi013** (via mongoose `dbName` em lib/db.ts)
 * Coleção: **properties** (via Schema `collection: "properties"` em lib/models/Property.ts)
 * Campos: status **publicado**, isDemo **true**, finalidade venda|locacao|temporada (compatível com a vitrine).
 *
 * Comando: `npm run seed:demos`  (equivale a `npx tsx scripts/seed-demo-properties.ts`)
 * Force sem variável de ambiente manual: `npm run seed:demos:force` (cross-env SEED_FORCE=1).
 * Requer: MONGODB_URI em .env.local
 *
 * - Sem demos na base: insere os N demos do dataset mesmo se já houver imóveis reais.
 * - Quantidade já bate com o dataset: não faz nada.
 * - Quantidade diferente (ex.: 180 no banco, 90 no código): avisa e pede `--force` ou SEED_FORCE=1.
 * - `--force` ou SEED_FORCE=1: remove só `isDemo: true` e reinsere o dataset atual (reais intactos).
 *
 * Sincronizar após mudar o dataset: `npm run seed:demos:sync`
 * (ou `SEED_FORCE=1 npm run seed:demos` — mesmo efeito que `--force`.)
 *
 * Demos usam `imagemCapa` em `/img/capas/` e `imagens[]` com 5 URLs em `/img/internas/` (ver `data/imoveis-demo-expanded.ts`).
 */

import "./bootstrap-env-local";

import { imoveisDemo } from "../data/imoveis-demo-expanded";
import { connectMongo } from "../lib/db";
import Property from "../lib/models/Property";
import { buildDemoCaracteristicasForDoc } from "../lib/demo-caracteristicas";
import { computeDemoValor } from "../lib/demo-valor";
import { makePropertySlug } from "../lib/slugify";

function tipoToModel(t: string): string {
  const m: Record<string, string> = {
    apartamento: "Apartamento",
    casa: "Casa",
    cobertura: "Cobertura",
    studio: "Studio",
    kitnet: "Kitnet",
    sobrado: "Sobrado",
  };
  return m[t.toLowerCase()] || "Apartamento";
}

async function main() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error("MONGODB_URI não definido.");
    process.exit(1);
  }

  await connectMongo();
  const demoCount = await Property.countDocuments({ isDemo: true });
  const expected = imoveisDemo.length;
  const force =
    process.env.SEED_FORCE === "1" || process.argv.includes("--force");

  if (demoCount > 0 && !force) {
    if (demoCount === expected) {
      console.log(
        `Demos já alinhados com o dataset (${expected} imóveis). Nada a fazer.`
      );
      console.log(
        "\n⚠ Aviso: a vitrine lê imagemCapa/imagens do Mongo. Se você alterou só o código (dataset), " +
          "as URLs antigas continuam no banco até rodar com --force ou SEED_FORCE=1.\n" +
          "PowerShell: $env:SEED_FORCE=\"1\"; npm run seed:demos\n" +
          "Diagnóstico de arquivos: npm run diagnose:demo-images\n"
      );
    } else {
      console.log(
        `Há ${demoCount} demo(s) no Mongo, mas o código atual define ${expected}. ` +
          `A vitrine usa o banco — rode a sincronização para trocar só os demos: npm run seed:demos:sync ` +
          `(ou: npx tsx scripts/seed-demo-properties.ts --force). Imóveis reais não são apagados.`
      );
    }
    process.exit(0);
  }

  const demoWhatsapp = process.env.DEMO_WHATSAPP || "5513999999999";

  const docs = imoveisDemo.map((imovel) => {
    const valor = computeDemoValor(imovel.tipo_negocio, imovel.tipo, imovel.area);
    const slug = makePropertySlug(imovel.titulo, imovel.cidade, `demo-${imovel.id}`);
    const legacyId = typeof imovel.id === "number" ? imovel.id : Number(imovel.id);
    const finalidade =
      imovel.tipo_negocio === "locacao" || imovel.tipo_negocio === "temporada" || imovel.tipo_negocio === "venda"
        ? imovel.tipo_negocio
        : "venda";
    return {
      titulo: imovel.titulo,
      slug,
      tipo: tipoToModel(imovel.tipo),
      finalidade: imovel.tipo_negocio,
      valor,
      cidade: imovel.cidade,
      bairro: imovel.bairro,
      descricao: imovel.descricao,
      quartos: imovel.dormitorios,
      banheiros: imovel.banheiros,
      vagas: imovel.vagas,
      metragem: imovel.area,
      imagens: imovel.imagens || [],
      imagemCapa: imovel.capa,
      userId: "demo-seed",
      tipoUsuario: "particular" as const,
      contato: {
        nome: "Demonstração Busca 013",
        telefone: "",
        whatsapp: demoWhatsapp,
        userId: "demo-seed",
      },
      status: "publicado" as const,
      adminReviewPending: false,
      destaque: false,
      isDemo: true,
      legacyNumericId: legacyId,
      caracteristicas: buildDemoCaracteristicasForDoc({
        cidade: imovel.cidade,
        finalidade,
        tipo: tipoToModel(imovel.tipo),
        metragem: imovel.area,
        legacyNumericId: legacyId,
      }),
    };
  });

  if (force) {
    const removed = await Property.deleteMany({ isDemo: true });
    console.log(`Sincronização (force): removidos ${removed.deletedCount} documento(s) demo.`);
  }

  await Property.insertMany(docs);
  console.log(`Inseridos ${docs.length} imóveis demo (isDemo=true, status=publicado).`);

  const samples = [docs[0], docs[Math.floor(docs.length / 3)], docs[docs.length - 1]];
  console.log("\nAmostras gravadas (imagemCapa + imagens[]):");
  samples.forEach((d, i) => {
    const imgs = Array.isArray(d.imagens) ? d.imagens : [];
    console.log(`  ${i + 1}) ${d.titulo}`);
    console.log(`     imagemCapa: ${d.imagemCapa}`);
    console.log(`     imagens (${imgs.length}): ${imgs.slice(0, 3).join(", ")}${imgs.length > 3 ? ", …" : ""}`);
  });

  process.exit(0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

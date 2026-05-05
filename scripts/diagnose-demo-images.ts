/**
 * Valida arquivos físicos de imagens dos demos (dataset) e opcionalmente o Mongo.
 *
 * Uso: `npm run diagnose:demo-images`
 * Com Mongo: `npm run diagnose:demo-images -- --mongo` (requer MONGODB_URI)
 *
 * Com `--mongo`, aplica `mongoPropertyToImovel` (mesma lógica da vitrine) e verifica
 * se capa + 5 internas existem em `public/` — inclui recálculo de URLs para `isDemo`.
 */

import "./bootstrap-env-local";
import fs from "node:fs";
import path from "node:path";

import { imoveisDemo } from "../data/imoveis-demo-expanded";
import { mongoPropertyToImovel } from "../lib/property-mapper";

const ROOT = process.cwd();

function publicPath(url: string): string {
  const u = url.replace(/^\//, "");
  return path.join(ROOT, "public", u);
}

function exists(url: string): boolean {
  try {
    return fs.existsSync(publicPath(url));
  } catch {
    return false;
  }
}

async function mongoValidate() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.log("\n[Mongo] MONGODB_URI ausente — pulando validação do banco.");
    return;
  }
  const { connectMongo } = await import("../lib/db");
  const Property = (await import("../lib/models/Property")).default;
  await connectMongo();
  const n = await Property.countDocuments({ isDemo: true });
  console.log(`\n[Mongo] Documentos isDemo=true: ${n}`);
  const docs = await Property.find({ isDemo: true }).sort({ legacyNumericId: 1 }).lean();
  const missing = new Set<string>();
  let checks = 0;
  let noLegacy = 0;
  for (const doc of docs) {
    const lid = doc.legacyNumericId;
    if (lid == null || lid < 1) noLegacy++;
    const view = mongoPropertyToImovel(doc);
    const urls = [view.capa, ...(view.imagens || [])];
    for (const u of urls) {
      checks++;
      if (!u || !exists(u)) missing.add(u);
    }
  }
  console.log(
    `[Mongo] Após mapper (recálculo demo): ${checks} URLs verificadas em ${docs.length} documento(s).`
  );
  if (noLegacy) {
    console.log(
      `[Mongo] Aviso: ${noLegacy} documento(s) sem legacyNumericId válido — slug "…-demo-N" ainda permite recálculo.`
    );
  }
  if (missing.size === 0) {
    console.log("[Mongo] Todas as URLs da vitrine (mapper) existem em public/.");
  } else {
    console.log(`[Mongo] FALTAM ${missing.size} arquivo(s) único(s) após mapper:`);
    [...missing].slice(0, 40).forEach((u) => console.log(`  - ${u}`));
    if (missing.size > 40) console.log(`  … e mais ${missing.size - 40}.`);
    process.exitCode = 1;
  }

  const samples = docs.filter(Boolean).slice(0, 3);
  console.log("\n[Mongo] Amostra (view após mapper — 1ª capa + 2 internas):");
  samples.forEach((doc, i) => {
    const v = mongoPropertyToImovel(doc);
    const imgs = v.imagens || [];
    console.log(`  ${i + 1}) ${v.titulo}`);
    console.log(`     capa: ${v.capa}`);
    console.log(`     internas (${imgs.length}): ${imgs.slice(0, 2).join(", ")}${imgs.length > 2 ? ", …" : ""}`);
  });
}

async function main() {
  const wantMongo = process.argv.includes("--mongo");
  const missing = new Set<string>();
  let checks = 0;

  for (const imovel of imoveisDemo) {
    const urls = [imovel.capa, ...(imovel.imagens || [])];
    for (const u of urls) {
      checks++;
      if (!u || !exists(u)) missing.add(u);
    }
  }

  console.log(`[Dataset] ${imoveisDemo.length} imóveis demo, ${checks} URLs verificadas.`);
  if (missing.size === 0) {
    console.log("[Dataset] Todas as URLs do dataset existem em public/.");
  } else {
    console.log(`[Dataset] FALTAM ${missing.size} arquivo(s) único(s):`);
    [...missing].slice(0, 40).forEach((u) => console.log(`  - ${u}`));
    if (missing.size > 40) console.log(`  … e mais ${missing.size - 40}.`);
    process.exitCode = 1;
  }

  const extras = fs
    .readdirSync(path.join(ROOT, "public", "img", "internas"))
    .filter((f) => f.endsWith(".webp"));
  console.log(`\n[Disk] public/img/internas: ${extras.length} arquivos .webp (referência manual em lib/demo-image-paths.ts).`);

  if (wantMongo) await mongoValidate();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

/**
 * Auditoria de imagens dos imóveis (Mongo → collection `properties`).
 * Não altera dados — apenas lê, valida e imprime relatório.
 *
 * Uso:
 *   npx tsx scripts/audit-property-images.ts
 *   npx tsx scripts/audit-property-images.ts --write reports/audit-imagens-imoveis.md
 *   npx tsx scripts/audit-property-images.ts --demos-only   (só isDemo: true)
 *   npx tsx scripts/audit-property-images.ts --skip-remote   (não faz HEAD/GET em URLs http(s))
 *
 * Requer: MONGODB_URI em .env.local
 */

import "./bootstrap-env-local";
import fs from "node:fs";
import path from "node:path";
import { connectMongo } from "../lib/db";
import Property from "../lib/models/Property";

type Severity = "OK" | "WARNING" | "ERROR";

type IssueCode =
  | "sem_capa"
  | "capa_vazia"
  | "capa_quebrada_arquivo"
  | "capa_quebrada_url"
  | "poucas_imagens"
  | "imagens_array_ausente"
  | "capa_duplicada_em_imagens"
  | "externa_no_carrossel_capas"
  | "imagem_interna_quebrada";

type Issue = { code: IssueCode; detail: string };

const ROOT = process.cwd();

let skipRemoteHttp = false;

function isLocalPath(u: string): boolean {
  return u.startsWith("/") && !u.startsWith("//");
}

function localPublicPath(url: string): string {
  const rel = url.replace(/^\//, "");
  return path.join(ROOT, "public", rel);
}

function isCapasPath(u: string): boolean {
  return u.includes("/img/capas/") || u.includes("/capas/");
}

async function urlReachable(url: string): Promise<{ ok: boolean; detail: string }> {
  const t = url.trim();
  if (!t) return { ok: false, detail: "URL vazia" };
  if (isLocalPath(t)) {
    const p = localPublicPath(t);
    const ok = fs.existsSync(p);
    return { ok, detail: ok ? "arquivo OK" : `ausente: ${p}` };
  }
  if (!t.startsWith("http://") && !t.startsWith("https://")) {
    return { ok: false, detail: "URL não local nem http(s)" };
  }
  if (skipRemoteHttp) {
    return { ok: true, detail: "remoto (verificação omitida --skip-remote)" };
  }
  const ctrl = new AbortController();
  const tid = setTimeout(() => ctrl.abort(), 12000);
  try {
    let res = await fetch(t, { method: "HEAD", redirect: "follow", signal: ctrl.signal });
    if (res.status === 405 || res.status === 501) {
      res = await fetch(t, { method: "GET", redirect: "follow", signal: ctrl.signal, headers: { Range: "bytes=0-0" } });
    }
    if (res.ok || res.status === 206) return { ok: true, detail: `HTTP ${res.status}` };
    return { ok: false, detail: `HTTP ${res.status}` };
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    return { ok: false, detail: msg };
  } finally {
    clearTimeout(tid);
  }
}

/** Poucas imagens: <4 ERROR, 4 WARNING, >=5 OK (sem issue de contagem). */
function pushImageCountIssues(imagens: unknown, issues: Issue[]) {
  if (!Array.isArray(imagens)) {
    issues.push({ code: "imagens_array_ausente", detail: "campo imagens não é array" });
    return;
  }
  const n = imagens.filter((x) => typeof x === "string" && String(x).trim()).length;
  if (n < 4) {
    issues.push({ code: "poucas_imagens", detail: `${n} imagem(ns) — mínimo exigido: 4` });
  } else if (n === 4) {
    issues.push({ code: "poucas_imagens", detail: "4 imagens — ideal: 5" });
  }
}

async function auditOne(doc: {
  _id: { toString(): string };
  titulo?: string;
  isDemo?: boolean;
  imagemCapa?: string;
  imagens?: unknown;
  slug?: string;
  legacyNumericId?: number;
}): Promise<{ id: string; titulo: string; isDemo: boolean; slug?: string; legacy?: number; issues: Issue[] }> {
  const issues: Issue[] = [];
  const capa = typeof doc.imagemCapa === "string" ? doc.imagemCapa.trim() : "";
  const imagens = Array.isArray(doc.imagens) ? (doc.imagens as string[]) : [];

  if (doc.imagemCapa === undefined || doc.imagemCapa === null) {
    issues.push({ code: "sem_capa", detail: "imagemCapa null/undefined" });
  } else if (!capa) {
    issues.push({ code: "capa_vazia", detail: "imagemCapa string vazia" });
  } else {
    const r = await urlReachable(capa);
    if (!r.ok) {
      issues.push({
        code: isLocalPath(capa) ? "capa_quebrada_arquivo" : "capa_quebrada_url",
        detail: r.detail,
      });
    }
  }

  pushImageCountIssues(doc.imagens, issues);

  const capaNorm = capa;
  for (let i = 0; i < imagens.length; i++) {
    const u = String(imagens[i] || "").trim();
    if (!u) continue;
    if (capaNorm && u === capaNorm) {
      issues.push({
        code: "capa_duplicada_em_imagens",
        detail: `índice ${i}: mesma URL da capa em imagens[]`,
      });
    }
    if (isCapasPath(u)) {
      issues.push({
        code: "externa_no_carrossel_capas",
        detail: `índice ${i}: path de capa/litoral em imagens[] (${u})`,
      });
    }
    const chk = await urlReachable(u);
    if (!chk.ok) {
      issues.push({
        code: "imagem_interna_quebrada",
        detail: `índice ${i}: ${chk.detail} — ${u.slice(0, 80)}`,
      });
    }
  }

  return {
    id: doc._id.toString(),
    titulo: String(doc.titulo || "(sem título)"),
    isDemo: Boolean(doc.isDemo),
    slug: doc.slug,
    legacy: doc.legacyNumericId,
    issues,
  };
}

function refineSeverity(issues: Issue[]): Severity {
  if (issues.length === 0) return "OK";
  let hasError = false;
  let hasWarn = false;
  for (const i of issues) {
    if (i.code === "poucas_imagens") {
      if (i.detail.includes("4 imagens")) hasWarn = true;
      else hasError = true;
    } else {
      hasError = true;
    }
  }
  if (hasError) return "ERROR";
  if (hasWarn) return "WARNING";
  return "OK";
}

async function main() {
  const writePath = process.argv.find((a) => a.startsWith("--write="))?.split("=")[1];
  const demosOnly = process.argv.includes("--demos-only");
  skipRemoteHttp = process.argv.includes("--skip-remote");

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error("MONGODB_URI não definido (.env.local).");
    process.exit(1);
  }

  await connectMongo();
  const filter = demosOnly ? { isDemo: true } : {};
  const docs = await Property.find(filter)
    .select({ titulo: 1, isDemo: 1, imagemCapa: 1, imagens: 1, slug: 1, legacyNumericId: 1, status: 1 })
    .lean();

  type Row = Awaited<ReturnType<typeof auditOne>> & { severity: Severity };
  const rows: Row[] = [];
  for (const d of docs) {
    const raw = await auditOne(d as Parameters<typeof auditOne>[0]);
    rows.push({ ...raw, severity: refineSeverity(raw.issues) });
  }

  const demos = rows.filter((r) => r.isDemo);
  const reals = rows.filter((r) => !r.isDemo);
  const countSev = (list: typeof rows, s: Severity) => list.filter((r) => r.severity === s).length;

  const lines: string[] = [];
  const log = (s: string) => {
    lines.push(s);
    console.log(s);
  };

  log("# Auditoria de imagens — Busca Imóveis 013");
  log(`Data (UTC): ${new Date().toISOString()}`);
  log(`Filtro: ${demosOnly ? "apenas isDemo=true" : "todos os documentos"}`);
  log(`Remotos: ${skipRemoteHttp ? "HEAD/GET omitido (--skip-remote)" : "HEAD/GET com timeout 12s"}`);
  log("");
  log("## Resumo global");
  log(`| Métrica | Valor |`);
  log(`|---------|-------|`);
  log(`| Total de imóveis | ${rows.length} |`);
  log(`| Demos (isDemo) | ${demos.length} |`);
  log(`| Reais | ${reals.length} |`);
  log(`| OK | ${countSev(rows, "OK")} |`);
  log(`| WARNING | ${countSev(rows, "WARNING")} |`);
  log(`| ERRO | ${countSev(rows, "ERROR")} |`);
  log("");
  log("### Resumo só demos (isDemo: true)");
  log(`| Severidade | Quantidade |`);
  log(`|-------------|------------|`);
  log(`| OK | ${countSev(demos, "OK")} |`);
  log(`| WARNING | ${countSev(demos, "WARNING")} |`);
  log(`| ERRO | ${countSev(demos, "ERROR")} |`);
  log("");

  const errRows = rows.filter((r) => r.severity === "ERROR");
  const warnRows = rows.filter((r) => r.severity === "WARNING");

  log("## Demos com ERRO ou WARNING");
  const demoProblems = rows.filter((r) => r.isDemo && r.severity !== "OK");
  if (demoProblems.length === 0) log("_Nenhum demo com problema._");
  else {
    for (const r of demoProblems) {
      log(`- **${r.titulo}** — \`${r.severity}\``);
      log(`  - id: \`${r.id}\`${r.legacy != null ? ` · legacyNumericId: ${r.legacy}` : ""}`);
      for (const i of r.issues) log(`  - [${i.code}] ${i.detail}`);
      log("");
    }
  }
  log("");

  log("## Todos os imóveis com ERRO");
  if (errRows.length === 0) log("_Nenhum._");
  else {
    for (const r of errRows) {
      log(`- **${r.titulo}**`);
      log(`  - id: \`${r.id}\`${r.legacy != null ? ` · legacyNumericId: ${r.legacy}` : ""}${r.slug ? ` · slug: ${r.slug}` : ""}`);
      log(`  - demo: ${r.isDemo}`);
      for (const i of r.issues) log(`  - [${i.code}] ${i.detail}`);
      log("");
    }
  }

  log("## Imóveis com WARNING");
  if (warnRows.length === 0) log("_Nenhum._");
  else {
    for (const r of warnRows) {
      log(`- **${r.titulo}** (\`${r.id}\`)${r.isDemo ? " — demo" : ""}`);
      for (const i of r.issues) log(`  - [${i.code}] ${i.detail}`);
      log("");
    }
  }

  log("## 100% corretos (OK)");
  log(`Total: **${countSev(rows, "OK")}** imóveis sem issues de auditoria.`);
  log("");

  log("## Principais causas (por código)");
  const tally: Record<string, number> = {};
  for (const r of rows) {
    for (const i of r.issues) {
      tally[i.code] = (tally[i.code] || 0) + 1;
    }
  }
  for (const [code, n] of Object.entries(tally).sort((a, b) => b[1] - a[1])) {
    log(`- \`${code}\`: ${n}`);
  }
  log("");

  log("## Recomendações (não executadas automaticamente)");
  log("1. **Demos desatualizados no Mongo:** rodar `npm run seed:demos:force` após alterar `data/imoveis-demo-expanded.ts` / `lib/demo-image-paths.ts`.");
  log("2. **Arquivos locais ausentes:** alinhar URLs com `public/img/` ou executar `npm run diagnose:demo-images` no dataset estático.");
  log("3. **Capa em `imagens[]`:** remover duplicatas e paths `/img/capas/` das internas no cadastro ou no gerador de seed.");
  log("4. **Menos de 4 fotos:** completar `imagens[]` no dashboard ou ajustar seed para sempre 5 URLs válidas.");
  log("5. **URLs remotas quebradas:** revalidar links no painel do anunciante ou trocar por uploads em `/public`.");

  if (writePath) {
    const out = path.isAbsolute(writePath) ? writePath : path.join(ROOT, writePath);
    fs.mkdirSync(path.dirname(out), { recursive: true });
    fs.writeFileSync(out, lines.join("\n"), "utf8");
    console.log(`\nRelatório gravado em: ${out}`);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

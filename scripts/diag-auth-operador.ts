/**
 * Diagnóstico pontual: mesmo DB do seed vs bcrypt para operador_master.
 * Uso: npx tsx scripts/diag-auth-operador.ts
 */
import fs from "fs";
import path from "path";
import { MongoClient } from "mongodb";
import bcrypt from "bcryptjs";

function loadEnvLocal() {
  const envPath = path.join(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) {
    console.error("Arquivo .env.local não encontrado.");
    process.exit(1);
  }
  const raw = fs.readFileSync(envPath, "utf8");
  for (const line of raw.split("\n")) {
    const t = line.trim();
    if (!t || t.startsWith("#")) continue;
    const eq = t.indexOf("=");
    if (eq === -1) continue;
    const key = t.slice(0, eq).trim();
    let val = t.slice(eq + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) process.env[key] = val;
  }
}

function maskUri(uri: string): string {
  try {
    const u = new URL(uri.replace(/^mongodb\+srv:\/\//, "https://").replace(/^mongodb:\/\//, "https://"));
    return `${u.protocol}//***:***@${u.host}${u.pathname}`;
  } catch {
    return "(uri inválida)";
  }
}

async function main() {
  loadEnvLocal();
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error("MONGODB_URI ausente");
    process.exit(1);
  }

  const email = (process.env.OPERATOR_MASTER_EMAIL || "operador@busca013.com")
    .trim()
    .toLowerCase();

  console.log("URI (mascarada):", maskUri(uri));
  console.log("Alvo explícito: db=bi013 collection=users");
  console.log("E-mail buscado:", email);

  const client = new MongoClient(uri);
  await client.connect();
  const coll = client.db("bi013").collection("users");
  const user = await coll.findOne({ email });

  if (!user) {
    console.log("RESULTADO: usuário NÃO encontrado por { email }.");
    const anyOp = await coll.findOne({ role: "operador_master" });
    console.log("Existe algum operador_master?", anyOp ? `sim, email=${anyOp.email}` : "não");
    await client.close();
    process.exit(0);
  }

  console.log("RESULTADO: usuário encontrado.");
  console.log("  role:", user.role);
  console.log("  status:", user.status);
  console.log("  tem senha_hash:", Boolean(user.senha_hash));
  const hash = user.senha_hash as string | undefined;
  if (hash) {
    const ok = await bcrypt.compare("123456", hash);
    console.log("  bcrypt.compare('123456', hash):", ok);
  }

  await client.close();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

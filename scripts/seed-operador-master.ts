/**
 * Seed idempotente — usuário `operador_master` (cadastro ilimitado, WhatsApp central nos anúncios).
 *
 * Uso: npx tsx scripts/seed-operador-master.ts
 * Requer: MONGODB_URI em .env.local
 *
 * E-mail padrão: operador@busca013.com (override: OPERATOR_MASTER_EMAIL)
 * Senha: 123456 (hash bcrypt, mesma regra de /api/auth/login)
 *
 * Migração: se existir o login legado operador.master@busca013.com (mesmo role),
 * o documento é atualizado para o e-mail alvo — evita dois operador_master.
 */

import fs from "fs";
import path from "path";
import { MongoClient, type ObjectId } from "mongodb";
import bcrypt from "bcryptjs";

function loadEnvLocal() {
  const envPath = path.join(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return;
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

function normEmail(e: string) {
  return e.trim().toLowerCase();
}

/** Login anterior (apenas migração; não é mais o padrão do seed). */
const LEGACY_OPERATOR_EMAIL = "operador.master@busca013.com";

function sameId(a: ObjectId | undefined, b: ObjectId | undefined): boolean {
  return Boolean(a && b && a.equals(b));
}

async function main() {
  loadEnvLocal();
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error("MONGODB_URI não definido em .env.local");
    process.exit(1);
  }

  const fromEnv = process.env.OPERATOR_MASTER_EMAIL?.trim();
  const email = normEmail(fromEnv || "operador@busca013.com");
  if (fromEnv) {
    console.log(
      "[seed-operador-master] OPERATOR_MASTER_EMAIL definido — e-mail final:",
      email
    );
  } else {
    console.log(
      "[seed-operador-master] OPERATOR_MASTER_EMAIL ausente — usando padrão:",
      email
    );
  }

  const now = new Date();
  const client = new MongoClient(uri);
  const plainPassword = "123456";
  const senha_hash = await bcrypt.hash(plainPassword, 10);
  const hashOk = await bcrypt.compare(plainPassword, senha_hash);
  if (!hashOk) {
    console.error("[seed-operador-master] Falha interna: hash bcrypt inconsistente");
    process.exit(1);
  }

  const doc = {
    nome: "Operador Master BI013",
    email,
    telefone: "5513982259477",
    whatsapp: "5513982259477",
    senha_hash,
    role: "operador_master" as const,
    tipo_profissional: null as null,
    creci: null as null,
    cpf: null as null,
    cnpj: null as null,
    cidade: "Santos",
    plano: null as null,
    limite_imoveis: 999999,
    status: "ativo" as const,
    updatedAt: now,
  };

  try {
    await client.connect();
    const coll = client.db("bi013").collection("users");

    const legacyEmail = normEmail(LEGACY_OPERATOR_EMAIL);
    if (email !== legacyEmail) {
      const legacy = await coll.findOne({
        email: legacyEmail,
        role: "operador_master",
      });
      if (legacy?._id) {
        const atTarget = await coll.findOne({ email });
        if (!atTarget) {
          await coll.updateOne({ _id: legacy._id }, { $set: doc });
          console.log(
            "[seed-operador-master] E-mail migrado (mesmo documento):",
            legacyEmail,
            "→",
            email
          );
        } else if (!sameId(atTarget._id, legacy._id)) {
          if (atTarget.role === "operador_master") {
            await coll.deleteOne({ _id: legacy._id });
            console.log(
              "[seed-operador-master] Removido documento legado (e-mail antigo); já existe operador_master em",
              email
            );
          } else {
            console.error(
              "[seed-operador-master] Conflito: o e-mail",
              email,
              "já está em uso por outro tipo de conta. Ajuste manualmente antes de rodar o seed."
            );
            process.exit(1);
          }
        }
      }
    }

    const r = await coll.updateOne(
      { email },
      { $set: doc, $setOnInsert: { createdAt: now } },
      { upsert: true }
    );
    const upserted = r.upsertedCount ?? 0;
    const action =
      upserted > 0
        ? "criado (upsert)"
        : r.modifiedCount > 0
          ? "atualizado"
          : "já existia (sem mudanças)";
    console.log(
      `[seed-operador-master] bi013.users — matched: ${r.matchedCount}, modified: ${r.modifiedCount}, upserted: ${upserted} (${action})`
    );
    console.log("[seed-operador-master] E-mail gravado:", email);
    console.log("[seed-operador-master] Role: operador_master | Status: ativo | Senha: 123456 (bcrypt ok)");
    console.log("[OK] Seed concluído. Login com o e-mail acima e senha 123456 → /dashboard/operador");
  } catch (e) {
    console.error(e);
    process.exit(1);
  } finally {
    await client.close();
  }
}

main();

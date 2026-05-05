/**
 * Seed seguro de usuários de teste (desenvolvimento local).
 *
 * Credenciais após rodar:
 * - particular@busca013.com / 123456  → /dashboard/particular
 * - profissional@busca013.com / 123456 → /dashboard/pro
 *
 * Admin continua via ADMIN_EMAIL + ADMIN_PASSWORD no .env (login já existente).
 *
 * Uso: npx tsx scripts/seed-test-users.ts
 * Requer: MONGODB_URI em .env.local
 *
 * Idempotente: upsert por e-mail (pode rodar várias vezes).
 */

import fs from "fs";
import path from "path";
import { MongoClient } from "mongodb";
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

async function main() {
  loadEnvLocal();
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error("MONGODB_URI não definido em .env.local");
    process.exit(1);
  }

  const now = new Date();
  const client = new MongoClient(uri);

  const plainPassword = "123456";
  const senha_hash = await bcrypt.hash(plainPassword, 10);

  const users = [
    {
      email: normEmail("particular@busca013.com"),
      nome: "Usuário Particular",
      telefone: "5513999990001",
      role: "particular" as const,
      tipo_profissional: null as null,
      creci: null as null,
      cpf: "00000000000",
      cnpj: null as null,
      cidade: "Santos",
      plano: "gratuito",
      limite_imoveis: 1,
      status: "ativo" as const,
    },
    {
      email: normEmail("profissional@busca013.com"),
      nome: "Usuário Profissional",
      telefone: "5513999990002",
      role: "profissional" as const,
      tipo_profissional: "corretor" as const,
      creci: "TESTE-1234",
      cpf: "11111111111",
      cnpj: null as null,
      cidade: "Santos",
      plano: "profissional",
      limite_imoveis: 50,
      status: "ativo" as const,
    },
  ];

  try {
    await client.connect();
    const coll = client.db("bi013").collection("users");

    for (const u of users) {
      const doc = {
        nome: u.nome,
        email: u.email,
        telefone: u.telefone,
        senha_hash,
        role: u.role,
        tipo_profissional: u.tipo_profissional,
        creci: u.creci,
        cpf: u.cpf,
        cnpj: u.cnpj,
        cidade: u.cidade,
        plano: u.plano,
        limite_imoveis: u.limite_imoveis,
        status: u.status,
        updatedAt: now,
      };

      const r = await coll.updateOne(
        { email: u.email },
        { $set: doc, $setOnInsert: { createdAt: now } },
        { upsert: true }
      );

      console.log(
        `[seed-test-users] ${u.email} (${u.role}) — matched: ${r.matchedCount}, modified: ${r.modifiedCount}, upserted: ${r.upsertedCount ?? 0}`
      );
    }

    console.log("\nOK. Hash bcrypt (10 rounds), mesma regra do /api/auth/login e /api/auth/register.");
    console.log("Login: particular@busca013.com / 123456 | profissional@busca013.com / 123456");
  } catch (e) {
    console.error(e);
    process.exit(1);
  } finally {
    await client.close();
  }
}

main();

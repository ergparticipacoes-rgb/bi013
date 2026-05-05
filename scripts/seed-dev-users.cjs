/**
 * Seed de usuários de desenvolvimento no MongoDB (coleção users, database bi013).
 *
 * Credenciais de teste (após rodar o script):
 * - admin@busca013.com / Busca013@2026
 * - particular@busca013.com / 123456  (espelho — preferir: npm run seed:test-users)
 * - profissional@busca013.com / 123456
 *
 * Uso (na raiz do projeto, com .env.local contendo MONGODB_URI):
 *   node scripts/seed-dev-users.cjs
 *
 * Observação: o login de admin também aceita ADMIN_EMAIL + ADMIN_PASSWORD do .env;
 * se o e-mail coincidir, essa verificação tem prioridade sobre o hash no banco.
 */

const fs = require("fs");
const path = require("path");
const { MongoClient } = require("mongodb");
const bcrypt = require("bcryptjs");

function loadEnvLocal() {
  const envPath = path.join(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) {
    console.error("Arquivo .env.local não encontrado. Defina MONGODB_URI.");
    process.exit(1);
  }
  const raw = fs.readFileSync(envPath, "utf8");
  for (const line of raw.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let val = trimmed.slice(eq + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) process.env[key] = val;
  }
}

function normEmail(e) {
  return String(e).trim().toLowerCase();
}

async function main() {
  loadEnvLocal();
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error("MONGODB_URI não definido.");
    process.exit(1);
  }

  const now = new Date();
  const client = new MongoClient(uri);

  const users = [
    {
      email: normEmail("admin@busca013.com"),
      nome: "Admin Dev",
      telefone: "51999990001",
      senha_plain: "Busca013@2026",
      role: "admin",
      tipo_profissional: null,
      creci: null,
      cpf: null,
      cnpj: null,
      cidade: "Porto Alegre",
      plano: null,
      limite_imoveis: 999999,
      status: "ativo",
    },
    {
      email: normEmail("particular@busca013.com"),
      nome: "Usuário Particular",
      telefone: "5513999990001",
      senha_plain: "123456",
      role: "particular",
      tipo_profissional: null,
      creci: null,
      cpf: "00000000000",
      cnpj: null,
      cidade: "Santos",
      plano: "gratuito",
      limite_imoveis: 1,
      status: "ativo",
    },
    {
      email: normEmail("profissional@busca013.com"),
      nome: "Usuário Profissional",
      telefone: "5513999990002",
      senha_plain: "123456",
      role: "profissional",
      tipo_profissional: "corretor",
      creci: "TESTE-1234",
      cpf: "11111111111",
      cnpj: null,
      cidade: "Santos",
      plano: "pro",
      limite_imoveis: 20,
      status: "ativo",
    },
  ];

  try {
    await client.connect();
    const coll = client.db("bi013").collection("users");

    for (const u of users) {
      const senha_hash = await bcrypt.hash(u.senha_plain, 10);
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
        {
          $set: doc,
          $setOnInsert: { createdAt: now },
        },
        { upsert: true }
      );

      console.log(
        `[seed] ${u.email} (${u.role}) — matched: ${r.matchedCount}, modified: ${r.modifiedCount}, upserted: ${r.upsertedCount ?? 0}`
      );
    }

    console.log("\nSeed concluído. Você pode entrar com os três logins de teste.");
  } catch (e) {
    console.error(e);
    process.exit(1);
  } finally {
    await client.close();
  }
}

main();

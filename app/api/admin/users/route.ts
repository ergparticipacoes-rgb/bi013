import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { MongoServerError, type OptionalId } from "mongodb";
import { requireServerAdmin } from "@/lib/api-auth-helpers";
import {
  defaultLimiteImoveis,
  generateClientCode,
  getUsersCollection,
  normalizeEmail,
  resolveProfessionalPropertyLimit,
  validateProfessionalCapacityConfig,
} from "@/lib/users";
import type { TipoProfissional, UserRole, UserStatus } from "@/types/user";

async function insertUserWithClientCode(
  users: Awaited<ReturnType<typeof getUsersCollection>>,
  doc: OptionalId<import("@/types/user").UserDocument>
) {
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const clientCode = await generateClientCode(users);
    try {
      return await users.insertOne({ ...doc, clientCode });
    } catch (error) {
      const duplicateClientCode =
        error instanceof MongoServerError &&
        error.code === 11000 &&
        typeof error.message === "string" &&
        error.message.includes("clientCode");
      if (!duplicateClientCode || attempt === 2) throw error;
    }
  }
  throw new Error("Falha ao gerar código único do cliente.");
}

export async function GET(req: NextRequest) {
  if (!(await requireServerAdmin(req))) {
    return NextResponse.json({ success: false, error: "Acesso negado" }, { status: 403 });
  }
  try {
    const users = await getUsersCollection();
    const list = await users.find({}).sort({ createdAt: -1 }).limit(500).toArray();
    return NextResponse.json({
      success: true,
      users: list.map((u) => ({
        id: u._id!.toString(),
        nome: u.nome,
        clientCode: u.clientCode ?? null,
        email: u.email,
        telefone: u.telefone,
        whatsapp: u.whatsapp,
        role: u.role,
        plano: u.plano,
        limite_imoveis: u.limite_imoveis,
        imoveis_ilimitados: u.imoveis_ilimitados ?? false,
        limite_imoveis_customizado: u.limite_imoveis_customizado ?? null,
        status: u.status,
        creci: u.creci,
        tipo_profissional: u.tipo_profissional,
        cpf: u.cpf,
        cnpj: u.cnpj,
        cidade: u.cidade,
        lastContactAt: u.lastContactAt ?? null,
        contactStatus: u.contactStatus ?? null,
        createdAt: u.createdAt,
      })),
    });
  } catch (e: unknown) {
    console.error("GET /api/admin/users", e);
    return NextResponse.json(
      { success: false, error: e instanceof Error ? e.message : "Erro" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  if (!(await requireServerAdmin(req))) {
    return NextResponse.json({ success: false, error: "Acesso negado" }, { status: 403 });
  }
  try {
    const body = await req.json();
    const nome = typeof body.nome === "string" ? body.nome.trim() : "";
    const email = typeof body.email === "string" ? normalizeEmail(body.email) : "";
    const password = typeof body.password === "string" ? body.password : "";
    const telefone = typeof body.telefone === "string" ? body.telefone.trim() : "";
    const role = body.role as UserRole | undefined;
    const planoRaw = body.plano;
    const plano =
      planoRaw === null || planoRaw === undefined
        ? null
        : typeof planoRaw === "string"
          ? planoRaw.trim() || null
          : null;

    if (!nome || !email || !password || !telefone || !role) {
      return NextResponse.json(
        { success: false, error: "Preencha nome, e-mail, senha, telefone e tipo." },
        { status: 400 }
      );
    }
    if (password.length < 6) {
      return NextResponse.json({ success: false, error: "Senha mínima de 6 caracteres." }, { status: 400 });
    }
    if (role !== "particular" && role !== "profissional" && role !== "admin") {
      return NextResponse.json({ success: false, error: "Tipo inválido." }, { status: 400 });
    }

    const users = await getUsersCollection();
    if (await users.findOne({ email })) {
      return NextResponse.json({ success: false, error: "E-mail já cadastrado." }, { status: 409 });
    }

    const senha_hash = await bcrypt.hash(password, 10);
    const now = new Date();
    const imoveisIlimitados = body.imoveis_ilimitados === true;
    const limiteCustomizado =
      typeof body.limite_imoveis_customizado === "number" && body.limite_imoveis_customizado >= 0
        ? body.limite_imoveis_customizado
        : null;
    let limite_imoveis =
      role === "profissional"
        ? resolveProfessionalPropertyLimit({
            role: "profissional",
            plano,
            imoveis_ilimitados: imoveisIlimitados,
            limite_imoveis_customizado: limiteCustomizado,
          })
        : typeof body.limite_imoveis === "number" && body.limite_imoveis >= 0
          ? body.limite_imoveis
          : defaultLimiteImoveis(role, plano);

    if (role === "profissional") {
      const capOk = validateProfessionalCapacityConfig({
        plano,
        imoveis_ilimitados: imoveisIlimitados,
        limite_imoveis_customizado: limiteCustomizado,
      });
      if (!capOk.ok) {
        return NextResponse.json({ success: false, error: capOk.error }, { status: 400 });
      }
    }

    if (role === "particular") {
      const cpfRaw = typeof body.cpf === "string" ? body.cpf.replace(/\D/g, "") : "";
      const cidade = typeof body.cidade === "string" ? body.cidade.trim() : "—";
      const cpf = cpfRaw.length >= 11 ? cpfRaw : null;
      if (cpfRaw.length > 0 && cpfRaw.length < 11) {
        return NextResponse.json(
          { success: false, error: "CPF incompleto: informe 11 dígitos ou deixe em branco." },
          { status: 400 }
        );
      }
      const doc = {
        nome,
        email,
        telefone,
        whatsapp: typeof body.whatsapp === "string" ? body.whatsapp.trim() : undefined,
        senha_hash,
        role,
        cidade,
        tipo_profissional: null,
        creci: null,
        cpf,
        cnpj: null,
        plano: plano || "gratuito",
        limite_imoveis,
        status: "ativo" as UserStatus,
        createdAt: now,
        updatedAt: now,
      };
      const r = await insertUserWithClientCode(users, doc);
      return NextResponse.json({ success: true, id: r.insertedId.toString() });
    }

    if (role === "admin") {
      const doc = {
        nome,
        email,
        telefone,
        whatsapp: typeof body.whatsapp === "string" ? body.whatsapp.trim() : undefined,
        senha_hash,
        role: "admin" as const,
        cidade: typeof body.cidade === "string" ? body.cidade.trim() : undefined,
        tipo_profissional: null,
        creci: null,
        cpf: null,
        cnpj: null,
        plano: plano || "elite",
        limite_imoveis: 999999,
        status: "ativo" as UserStatus,
        createdAt: now,
        updatedAt: now,
      };
      const r = await insertUserWithClientCode(users, doc);
      return NextResponse.json({ success: true, id: r.insertedId.toString() });
    }

    const tipoProf = body.tipo_profissional as TipoProfissional | undefined;
    const creciTrim = typeof body.creci === "string" ? body.creci.trim() : "";
    const creci = creciTrim.length > 0 ? creciTrim : null;
    const cpfDigits = typeof body.cpf === "string" ? body.cpf.replace(/\D/g, "") : "";
    const cnpjDigits = typeof body.cnpj === "string" ? body.cnpj.replace(/\D/g, "") : "";
    const cidade = typeof body.cidade === "string" ? body.cidade.trim() : "—";

    if (tipoProf !== "corretor" && tipoProf !== "imobiliaria") {
      return NextResponse.json(
        { success: false, error: "Informe tipo profissional (corretor ou imobiliaria)." },
        { status: 400 }
      );
    }
    if (tipoProf === "corretor" && cpfDigits.length > 0 && cpfDigits.length < 11) {
      return NextResponse.json(
        { success: false, error: "CPF incompleto: informe 11 dígitos ou deixe em branco." },
        { status: 400 }
      );
    }
    if (tipoProf === "imobiliaria" && cnpjDigits.length > 0 && cnpjDigits.length < 14) {
      return NextResponse.json(
        { success: false, error: "CNPJ incompleto: informe 14 dígitos ou deixe em branco." },
        { status: 400 }
      );
    }

    const cpfFinal = tipoProf === "corretor" ? (cpfDigits.length >= 11 ? cpfDigits : null) : null;
    const cnpjFinal = tipoProf === "imobiliaria" ? (cnpjDigits.length >= 14 ? cnpjDigits : null) : null;

    const doc = {
      nome,
      email,
      telefone,
      whatsapp: typeof body.whatsapp === "string" ? body.whatsapp.trim() : undefined,
      senha_hash,
      role: "profissional" as const,
      cidade,
      tipo_profissional: tipoProf,
      creci,
      cpf: cpfFinal,
      cnpj: cnpjFinal,
      plano,
      limite_imoveis,
      imoveis_ilimitados: imoveisIlimitados,
      limite_imoveis_customizado: limiteCustomizado,
      status: "ativo" as UserStatus,
      createdAt: now,
      updatedAt: now,
    };
    const r = await insertUserWithClientCode(users, doc);
    return NextResponse.json({ success: true, id: r.insertedId.toString() });
  } catch (e: unknown) {
    console.error("POST /api/admin/users", e);
    return NextResponse.json(
      { success: false, error: e instanceof Error ? e.message : "Erro" },
      { status: 500 }
    );
  }
}

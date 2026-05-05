import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { MongoServerError, type OptionalId } from "mongodb";
import { setAuthCookies } from "@/lib/auth-cookies";
import { createOpaqueRefreshToken, persistRefreshToken } from "@/lib/auth-refresh";
import { defaultLimiteImoveis, generateClientCode, getUsersCollection, normalizeEmail } from "@/lib/users";
import type { TipoProfissional, UserRole, UserStatus } from "@/types/user";
import { buildPlanosReturnPath, sanitizePlanosReturnPath } from "@/lib/planos-return-url";

function validCpf(d: string) {
  return d.length === 11;
}
function validCnpj(d: string) {
  return d.length >= 14;
}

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

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const type = body.type as string | undefined;

    if (type !== "particular" && type !== "profissional") {
      return NextResponse.json({ success: false, error: "Tipo de cadastro inválido." }, { status: 400 });
    }

    const nome = typeof body.nome === "string" ? body.nome.trim() : "";
    const email = typeof body.email === "string" ? normalizeEmail(body.email) : "";
    const whatsapp = typeof body.whatsapp === "string" ? body.whatsapp.trim() : "";
    const senha = typeof body.senha === "string" ? body.senha : "";
    const cidade = typeof body.cidade === "string" ? body.cidade.trim() : "";

    if (!nome || !email || !whatsapp || !senha || !cidade) {
      return NextResponse.json(
        { success: false, error: "Preencha todos os campos obrigatórios." },
        { status: 400 }
      );
    }
    if (senha.length < 6) {
      return NextResponse.json(
        { success: false, error: "A senha deve ter pelo menos 6 caracteres." },
        { status: 400 }
      );
    }

    const users = await getUsersCollection();
    const exists = await users.findOne({ email });
    if (exists) {
      return NextResponse.json(
        { success: false, error: "Este e-mail já está cadastrado." },
        { status: 409 }
      );
    }

    const senha_hash = await bcrypt.hash(senha, 10);
    const now = new Date();

    if (type === "particular") {
      const cpfRaw = typeof body.cpf === "string" ? body.cpf.replace(/\D/g, "") : "";
      if (cpfRaw.length > 0 && !validCpf(cpfRaw)) {
        return NextResponse.json({ success: false, error: "CPF inválido." }, { status: 400 });
      }
      const cpf = cpfRaw.length > 0 ? cpfRaw : null;

      const role: UserRole = "particular";
      const plano = "gratuito";
      const doc = {
        nome,
        email,
        telefone: whatsapp,
        whatsapp,
        senha_hash,
        role,
        tipo_profissional: null,
        creci: null,
        cpf,
        cnpj: null,
        cidade,
        plano,
        limite_imoveis: defaultLimiteImoveis(role, plano),
        status: "ativo" as UserStatus,
        createdAt: now,
        updatedAt: now,
      };

      const result = await insertUserWithClientCode(users, doc);
      const id = result.insertedId.toString();

      const res = NextResponse.json({
        success: true,
        redirectUrl: "/dashboard/particular",
        user: { id, email, nome, role, plano },
      });
      const refreshToken = createOpaqueRefreshToken();
      await persistRefreshToken(id, refreshToken);
      setAuthCookies(res, { userId: id, role: "particular", refreshToken });
      return res;
    }

    const tipoProf = body.tipo_profissional as TipoProfissional | undefined;
    const creciRaw = typeof body.creci === "string" ? body.creci.trim() : "";
    const creci = creciRaw.length > 0 ? creciRaw : null;
    const cpfDigits = typeof body.cpf === "string" ? body.cpf.replace(/\D/g, "") : "";
    const cnpjDigits = typeof body.cnpj === "string" ? body.cnpj.replace(/\D/g, "") : "";

    if (tipoProf !== "corretor" && tipoProf !== "imobiliaria") {
      return NextResponse.json(
        { success: false, error: "Selecione o tipo profissional." },
        { status: 400 }
      );
    }
    if (tipoProf === "corretor" && cpfDigits.length > 0 && !validCpf(cpfDigits)) {
      return NextResponse.json({ success: false, error: "CPF inválido." }, { status: 400 });
    }
    if (tipoProf === "imobiliaria" && cnpjDigits.length > 0 && !validCnpj(cnpjDigits)) {
      return NextResponse.json({ success: false, error: "CNPJ inválido." }, { status: 400 });
    }

    const cpf = tipoProf === "corretor" && cpfDigits.length > 0 ? cpfDigits : null;
    const cnpj = tipoProf === "imobiliaria" && cnpjDigits.length > 0 ? cnpjDigits : null;

    const role: UserRole = "profissional";
    const plano: string | null = null;
    const doc = {
      nome,
      email,
      telefone: whatsapp,
      whatsapp,
      senha_hash,
      role,
      tipo_profissional: tipoProf,
      creci,
      cpf,
      cnpj,
      cidade,
      plano,
      limite_imoveis: 0,
      status: "ativo" as UserStatus,
      createdAt: now,
      updatedAt: now,
    };

    const result = await insertUserWithClientCode(users, doc);
    const id = result.insertedId.toString();

    const rawReturn =
      typeof body.redirectAfterRegister === "string" ? body.redirectAfterRegister.trim() : "";
    const sanitizedReturn = sanitizePlanosReturnPath(rawReturn);
    const planHint = typeof body.plan === "string" ? body.plan.trim() : "";
    const redirectUrl =
      sanitizedReturn ??
      (planHint ? buildPlanosReturnPath(planHint, undefined) : "/planos");

    const res = NextResponse.json({
      success: true,
      redirectUrl,
      user: { id, email, nome, role, plano: null },
    });
    const refreshToken = createOpaqueRefreshToken();
    await persistRefreshToken(id, refreshToken);
    setAuthCookies(res, { userId: id, role: "profissional", refreshToken });
    return res;
  } catch (e) {
    console.error("POST /api/auth/register:", e);
    return NextResponse.json({ success: false, error: "Erro ao cadastrar." }, { status: 500 });
  }
}

import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { setAuthCookies } from "@/lib/auth-cookies";
import { createOpaqueRefreshToken, persistRefreshToken } from "@/lib/auth-refresh";
import { getUsersCollection, normalizeEmail, USERS_COLLECTION } from "@/lib/users";
import type { UserRole } from "@/types/user";

function redirectForRole(role: UserRole, plano: string | null | undefined): string {
  if (role === "admin") return "/dashboard/admin";
  if (role === "operador_master") return "/dashboard/operador";
  if (role === "particular") return "/dashboard/particular";
  if (role === "profissional") {
    if (plano == null || plano === "") return "/planos";
    return "/dashboard/pro";
  }
  return "/dashboard/particular";
}

export async function POST(req: Request) {
  let body: { email?: string; password?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ success: false, error: "JSON inválido" }, { status: 400 });
  }

  const { email, password } = body;

  if (typeof email !== "string" || typeof password !== "string" || !email || !password) {
    return NextResponse.json(
      { success: false, error: "Credenciais inválidas" },
      { status: 400 }
    );
  }

  const emailNorm = normalizeEmail(email);

  if (
    emailNorm === normalizeEmail(process.env.ADMIN_EMAIL || "") &&
    password === process.env.ADMIN_PASSWORD
  ) {
    const res = NextResponse.json({
      success: true,
      redirectUrl: "/dashboard/admin",
      user: {
        id: "env-admin",
        email: emailNorm,
        nome: "Administrador",
        role: "admin" as const,
      },
    });
    const refreshToken = createOpaqueRefreshToken();
    await persistRefreshToken("env-admin", refreshToken);
    setAuthCookies(res, {
      userId: "env-admin",
      role: "admin",
      refreshToken,
      grantLegacyAdminAuth: true,
    });
    return res;
  }

  try {
    const users = await getUsersCollection();
    const user = await users.findOne({ email: emailNorm });

    /** Logs de diagnóstico (sem senha). Ativar: AUTH_LOGIN_DEBUG=1 no .env.local */
    const dbg = process.env.AUTH_LOGIN_DEBUG === "1";
    if (dbg) {
      console.log("[auth/login:debug]", {
        emailNorm,
        db: "bi013",
        collection: USERS_COLLECTION,
        userFound: Boolean(user),
        role: user?.role ?? null,
        status: user?.status ?? null,
        hasSenhaHash: Boolean(user?.senha_hash),
      });
    }

    if (!user || !user.senha_hash) {
      if (dbg) {
        console.log("[auth/login:debug] falha: usuário ausente ou sem senha_hash");
      }
      return NextResponse.json(
        { success: false, error: "Credenciais inválidas" },
        { status: 401 }
      );
    }

    const ok = await bcrypt.compare(password, user.senha_hash);
    if (dbg) {
      console.log("[auth/login:debug] bcrypt.compare:", ok);
    }
    if (!ok) {
      return NextResponse.json(
        { success: false, error: "Credenciais inválidas" },
        { status: 401 }
      );
    }

    if (user.status === "inativo") {
      return NextResponse.json(
        { success: false, error: "Conta inativa. Entre em contato com o suporte." },
        { status: 403 }
      );
    }

    const id = user._id!.toString();
    const role = user.role;

    const plano = user.plano ?? null;
    const res = NextResponse.json({
      success: true,
      redirectUrl: redirectForRole(role, plano),
      user: {
        id,
        email: user.email,
        nome: user.nome,
        role,
        plano,
      },
    });

    const refreshToken = createOpaqueRefreshToken();
    await persistRefreshToken(id, refreshToken);
    setAuthCookies(res, {
      userId: id,
      role,
      refreshToken,
      grantLegacyAdminAuth: role === "admin",
    });
    return res;
  } catch (e) {
    console.error("POST /api/auth/login:", e);
    return NextResponse.json(
      { success: false, error: "Erro ao entrar. Tente novamente." },
      { status: 500 }
    );
  }
}

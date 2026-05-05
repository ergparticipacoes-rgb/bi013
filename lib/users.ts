import type { Collection } from "mongodb";
import clientPromise from "@/lib/mongodb";
import { officialProLimiteImoveis } from "@/lib/pro-plans-catalog";
import type { UserDocument, UserRole, UserStatus } from "@/types/user";

export const USERS_COLLECTION = "users";
const CLIENT_CODE_PREFIX = "CL-013";

export async function getUsersCollection(): Promise<Collection<UserDocument>> {
  const client = await clientPromise;
  const collection = client.db("bi013").collection<UserDocument>(USERS_COLLECTION);
  await collection.createIndex({ clientCode: 1 }, { unique: true, sparse: true });
  return collection;
}

export async function generateClientCode(users: Collection<UserDocument>): Promise<string> {
  const latest = await users
    .find({ clientCode: { $regex: `^${CLIENT_CODE_PREFIX}-\\d{4}$` } })
    .sort({ clientCode: -1 })
    .limit(1)
    .next();
  const lastNumber = latest?.clientCode ? Number(latest.clientCode.split("-").pop()) : 0;
  const nextNumber = Number.isFinite(lastNumber) ? lastNumber + 1 : 1;
  return `${CLIENT_CODE_PREFIX}-${String(nextNumber).padStart(4, "0")}`;
}

/** Planos comercializados para profissional (admin + fluxo /planos). */
export const PRO_PLANOS_COMERCIAIS = ["free", "start", "pro", "plus", "elite"] as const;
export type ProPlanoComercial = (typeof PRO_PLANOS_COMERCIAIS)[number];

export function isProPlanoComercial(plano: string | null | undefined): plano is ProPlanoComercial {
  return plano != null && PRO_PLANOS_COMERCIAIS.includes(plano as ProPlanoComercial);
}

/** @deprecated use officialProLimiteImoveis from pro-plans-catalog */
export function limiteProfissionalPorPlanoComercial(plano: string | null): number {
  return officialProLimiteImoveis(plano);
}

/**
 * Valida combinação plano + capacidade para profissional (evita limite 0 sem custom/ilimitado).
 */
export function validateProfessionalCapacityConfig(input: {
  plano: string | null;
  imoveis_ilimitados: boolean;
  limite_imoveis_customizado: number | null;
}): { ok: true } | { ok: false; error: string } {
  if (input.imoveis_ilimitados === true) return { ok: true };
  if (
    typeof input.limite_imoveis_customizado === "number" &&
    Number.isFinite(input.limite_imoveis_customizado) &&
    input.limite_imoveis_customizado >= 0
  ) {
    return { ok: true };
  }
  const limitePlano = defaultLimiteImoveis("profissional", input.plano ?? null);
  if (limitePlano === 0) {
    return {
      ok: false,
      error:
        "Selecione um plano (Free, Start, Pro, Plus ou Elite) para usar o limite do plano, ou defina limite customizado / imóveis ilimitados.",
    };
  }
  return { ok: true };
}

export function defaultLimiteImoveis(role: UserRole, plano: string | null): number {
  if (role === "admin" || role === "operador_master") return 999999;
  if (role === "particular") return 1;
  // profissional: comercial start/pro/elite + legados
  if (role === "profissional" && isProPlanoComercial(plano)) {
    return officialProLimiteImoveis(plano);
  }
  switch (plano) {
    case "basico":
      return 3;
    case "premium":
      return 20;
    case "profissional":
      return 50;
    case "neural-pro":
      return 999999;
    default:
      return 0;
  }
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function resolveProfessionalPropertyLimit(user: {
  role: UserRole;
  plano: string | null;
  limite_imoveis?: number;
  imoveis_ilimitados?: boolean;
  limite_imoveis_customizado?: number | null;
}): number {
  if (user.role !== "profissional") {
    return defaultLimiteImoveis(user.role, user.plano);
  }

  if (user.imoveis_ilimitados === true) {
    return 999999;
  }

  if (
    typeof user.limite_imoveis_customizado === "number" &&
    Number.isFinite(user.limite_imoveis_customizado) &&
    user.limite_imoveis_customizado >= 0
  ) {
    return user.limite_imoveis_customizado;
  }

  // Limite derivado do plano: comercial explícito ou legado (basico, premium, …)
  return defaultLimiteImoveis("profissional", user.plano ?? null);
}

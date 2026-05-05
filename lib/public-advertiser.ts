import { ObjectId } from "mongodb";
import type { UserRole } from "@/types/user";
import { getUsersCollection } from "@/lib/users";
import { listPublishedImoveisByOwner } from "@/lib/properties-service";
import type { Imovel } from "@/data/imoveis-demo-expanded";

export type PublicAdvertiserPageData = {
  id: string;
  nome: string;
  tipoLabel: string | null;
  /** Dígitos para wa.me; só contatos já usados na vitrine / cadastro público */
  whatsappDigits: string | null;
  imoveis: Imovel[];
};

function digitsFrom(raw: string | null | undefined): string | null {
  const d = (raw ?? "").replace(/\D/g, "");
  return d.length >= 10 ? d : null;
}

/** Rótulo público do tipo de anunciante — sem expor papel interno de admin. */
export function publicAdvertiserRoleLabel(
  role: UserRole | string | undefined,
  tipoProfissional: "corretor" | "imobiliaria" | null | undefined
): string | null {
  if (!role) return null;
  if (role === "admin") return null;
  if (role === "particular") return "Particular";
  if (role === "operador_master") return "Operador";
  if (role === "profissional") {
    return tipoProfissional === "imobiliaria" ? "Imobiliária" : "Profissional";
  }
  return null;
}

/**
 * Dados mínimos para a página pública do anunciante.
 * Não expõe e-mail, CPF, CNPJ, senha, plano, limites ou status interno.
 */
export async function getPublicAdvertiserPageData(userIdParam: string): Promise<PublicAdvertiserPageData | null> {
  const id = userIdParam.trim();
  if (!ObjectId.isValid(id)) return null;

  const imoveis = await listPublishedImoveisByOwner(id, 48);
  const users = await getUsersCollection();
  const user = await users.findOne(
    { _id: new ObjectId(id) },
    {
      projection: {
        nome: 1,
        role: 1,
        tipo_profissional: 1,
        telefone: 1,
        whatsapp: 1,
      },
    }
  );

  if (!user && imoveis.length === 0) return null;

  let nome = user?.nome?.trim() || "";
  if (!nome && imoveis[0]?.contato?.nome?.trim()) {
    nome = imoveis[0].contato!.nome!.trim();
  }
  if (!nome) nome = "Anunciante";

  const tipoLabel = user ? publicAdvertiserRoleLabel(user.role, user.tipo_profissional ?? null) : null;

  let whatsappDigits =
    digitsFrom(typeof user?.whatsapp === "string" ? user.whatsapp : undefined) ||
    digitsFrom(typeof user?.telefone === "string" ? user.telefone : undefined);

  if (!whatsappDigits && imoveis.length > 0) {
    const c = imoveis[0].contato;
    whatsappDigits =
      digitsFrom(c?.whatsapp) || digitsFrom(c?.telefone) || null;
  }

  return {
    id,
    nome,
    tipoLabel,
    whatsappDigits,
    imoveis,
  };
}

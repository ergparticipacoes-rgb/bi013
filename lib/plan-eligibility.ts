import type { UserDocument } from "@/types/user";

/**
 * Dados mínimos para contratar plano profissional e acessar /planos (checkout).
 * Alinhado a requisitos operacionais e ao pagamento (documento).
 */
export function isProfessionalProfileComplete(
  u: Pick<UserDocument, "nome" | "email" | "telefone" | "cpf" | "cnpj">
): boolean {
  if (!u.nome?.trim() || !u.email?.trim()) return false;
  const tel = (u.telefone ?? "").replace(/\D/g, "");
  if (tel.length < 10) return false;
  const cpf = (u.cpf ?? "").replace(/\D/g, "");
  const cnpj = (u.cnpj ?? "").replace(/\D/g, "");
  if (cpf.length === 11 || cnpj.length === 14) return true;
  return false;
}

/** Elegível para ver página de planos e iniciar checkout de plano profissional. */
export function canAccessPlanosContratacao(user: UserDocument): boolean {
  if (user.role !== "profissional") return false;
  if (user.status !== "ativo") return false;
  return isProfessionalProfileComplete(user);
}

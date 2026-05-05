import type { UserRole } from "@/types/user";

/** Resposta de GET /api/me */
export type MeResponse = {
  id: string;
  clientCode?: string;
  nome: string;
  email: string;
  role: UserRole;
  plano: string | null;
  limiteImoveis: number;
  /** Créditos avulsos para liberar cadastro acima do limite base. */
  anunciosExtrasDisponiveis?: number;
  telefone: string;
  /** WhatsApp cadastrado (dígitos ou exibição), quando existir */
  whatsapp?: string;
  createdAt: string | null;
};

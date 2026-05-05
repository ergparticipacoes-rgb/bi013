export type UserRole = "admin" | "particular" | "profissional" | "operador_master";

export type TipoProfissional = "corretor" | "imobiliaria";

export type UserStatus = "ativo" | "pendente" | "inativo";

export interface UserDocument {
  _id?: import("mongodb").ObjectId;
  clientCode?: string;
  nome: string;
  email: string;
  telefone: string;
  /** WhatsApp (dígitos); opcional se já em telefone */
  whatsapp?: string;
  senha_hash: string;
  role: UserRole;
  cidade?: string;
  tipo_profissional: TipoProfissional | null;
  creci: string | null;
  cpf: string | null;
  cnpj: string | null;
  plano: string | null;
  /** Início do ciclo atual de cotas de destaque incluso (30 dias corridos). */
  highlight_cycle_start?: Date | null;
  /** Fim do ciclo atual de cotas (exclusive rollover até aqui). */
  highlight_cycle_end?: Date | null;
  /** Cota de destaques inclusos vigente neste ciclo (espelho do plano na abertura do ciclo). */
  highlights_included?: number;
  /** Versão do ciclo — destaque incluso amarra ao imóvel via `destaqueCicloKey`. */
  highlight_cycle_key?: number;
  limite_imoveis: number;
  /** Créditos avulsos para liberar anúncios acima do limite do plano. */
  anuncios_extras_disponiveis?: number;
  /** Quando true, ignora limite de plano e customizado para profissional */
  imoveis_ilimitados?: boolean;
  /** Limite manual para profissional (quando não ilimitado) */
  limite_imoveis_customizado?: number | null;
  status: UserStatus;
  lastContactAt?: Date | null;
  contactStatus?: "pending" | "done";
  createdAt: Date;
  updatedAt: Date;
}

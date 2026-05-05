export interface Lead {
  nome: string;
  telefone: string;
  cidade?: string;
  tipo_imovel?: string;
  valor?: string;
  mensagem?: string;
  origem?: string;
  createdAt: Date;
}

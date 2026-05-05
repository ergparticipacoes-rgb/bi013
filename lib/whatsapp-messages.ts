type MensagemBaseData = {
  nome: string;
  dataVencimento: string;
  bairro?: string | null;
};

function safeText(value: string | null | undefined, fallback: string): string {
  const normalized = typeof value === "string" ? value.trim() : "";
  return normalized.length > 0 ? normalized : fallback;
}

export function getMensagemParticular(data: MensagemBaseData): string {
  return [
    `Olá, ${safeText(data.nome, "cliente")}. Tudo bem?`,
    "",
    `Seu anúncio em ${safeText(data.bairro, "sua região")} venceu em ${safeText(data.dataVencimento, "breve")}.`,
    "",
    "Se quiser, posso reativar agora para você.",
    "",
    "Me avise que já deixo ativo novamente.",
  ].join("\n");
}

export function getMensagemProfissional(data: MensagemBaseData): string {
  return [
    `Olá, ${safeText(data.nome, "cliente")}. Tudo bem?`,
    "",
    `Seu plano no Busca Imóveis 013 está próximo do vencimento (${safeText(data.dataVencimento, "breve")}).`,
    "",
    "Posso te ajudar na renovação para manter seus imóveis ativos.",
    "",
    "Fico à disposição.",
  ].join("\n");
}

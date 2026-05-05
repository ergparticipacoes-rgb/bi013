import clientPromise from "@/lib/mongodb";
import { sendWhatsAppMessage } from "@/lib/whatsapp";

/** Payload padronizado para gravação na collection `leads` + notificação WhatsApp. */
export type PersistLeadInput = {
  origem: string;
  nome: string;
  telefone: string;
  email: string;
  cidade: string;
  mensagem: string;
  tipoImovel?: string;
  faixaValor?: string;
  finalidade?: string;
  prazo?: string;
  observacoes?: string;
  /** Legacy: imóvel relacionado (slug/id string). */
  idImovel?: string;
  property_id?: string | null;
  user_id?: string | null;
  canal?: string;
  canalPreferido?: "whatsapp" | "email";
  /** Rota ou identificador da página (ex.: `/suporte`). */
  pagina?: string;
  /** Assunto livre separado da mensagem (ex.: formulário Fale conosco). */
  assunto?: string;
};

function orDash(v: string | undefined | null): string {
  const t = typeof v === "string" ? v.trim() : "";
  return t.length > 0 ? t : "—";
}

export function formatWhatsAppLeadMessage(
  input: PersistLeadInput,
  createdAt: Date
): string {
  const dt = createdAt.toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" });
  const lines = [
    `Novo lead — ${orDash(input.origem)}`,
    `Data/hora: ${dt}`,
    "",
    `Nome: ${orDash(input.nome)}`,
    `Telefone: ${orDash(input.telefone)}`,
    `E-mail: ${orDash(input.email)}`,
    `Cidade: ${orDash(input.cidade)}`,
    `Tipo de imóvel: ${orDash(input.tipoImovel)}`,
    `Faixa de valor: ${orDash(input.faixaValor)}`,
    `Finalidade: ${orDash(input.finalidade)}`,
    `Prazo: ${orDash(input.prazo)}`,
    `Observações: ${orDash(input.observacoes)}`,
  ];
  if (input.pagina) lines.push(`Página: ${orDash(input.pagina)}`);
  if (input.assunto) lines.push(`Assunto: ${orDash(input.assunto)}`);
  if (input.property_id) lines.push("", `property_id: ${input.property_id}`);
  if (input.user_id) lines.push(`user_id: ${input.user_id}`);
  lines.push("", "Mensagem / contexto:", input.mensagem.trim() || "—");
  return lines.join("\n");
}

export type PersistLeadResult = {
  insertedId: unknown;
  /** true se a chamada ao gateway retornou resposta OK (Z-API configurado e HTTP ok). */
  whatsappGatewayOk: boolean;
};

/**
 * Insere o lead no MongoDB e tenta notificar o WhatsApp do responsável.
 * Falha no WhatsApp não reverte o insert; erro é logado.
 */
export async function persistLead(input: PersistLeadInput): Promise<PersistLeadResult> {
  const now = new Date();
  const idImovel =
    input.idImovel?.trim() ||
    (input.property_id ? String(input.property_id) : "site");

  const doc = {
    origem: input.origem.trim(),
    nome: input.nome.trim(),
    telefone: input.telefone.trim(),
    email: input.email.trim().toLowerCase(),
    cidade: input.cidade.trim(),
    mensagem: input.mensagem.trim(),
    tipoImovel: input.tipoImovel?.trim() || undefined,
    faixaValor: input.faixaValor?.trim() || undefined,
    finalidade: input.finalidade?.trim() || undefined,
    prazo: input.prazo?.trim() || undefined,
    observacoes: input.observacoes?.trim() || undefined,
    idImovel,
    property_id: input.property_id ?? undefined,
    user_id: input.user_id ?? undefined,
    canal: input.canal,
    canalPreferido: input.canalPreferido,
    ...(input.pagina?.trim() ? { pagina: input.pagina.trim() } : {}),
    ...(input.assunto?.trim() ? { assunto: input.assunto.trim() } : {}),
    status: "novo",
    score: 0,
    data: now,
    createdAt: now,
    updatedAt: now,
  };

  console.log("[leads] recebido:", { origem: doc.origem, nome: doc.nome, cidade: doc.cidade });

  const client = await clientPromise;
  const result = await client.db("bi013").collection("leads").insertOne(doc);

  console.log("[leads] salvo no MongoDB:", String(result.insertedId));

  let whatsappGatewayOk = false;
  try {
    const message = formatWhatsAppLeadMessage(input, now);
    const wa = await sendWhatsAppMessage(message);
    whatsappGatewayOk = wa !== undefined && wa !== null;
    if (whatsappGatewayOk) {
      console.log("[leads] WhatsApp: disparo concluído com sucesso");
    } else {
      console.warn(
        "[leads] WhatsApp: não enviado (provedor não configurado, número inválido ou falha na API — lead permanece salvo)"
      );
    }
  } catch (e) {
    console.error("[leads] WhatsApp: exceção após salvar lead (lead permanece salvo):", e);
  }

  return { insertedId: result.insertedId, whatsappGatewayOk };
}

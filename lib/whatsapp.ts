/**
 * Serviço de notificação WhatsApp (backend apenas).
 * Provedor padrão: Z-API (POST HTTP). Troca de provider: ajustar sendViaProvider ou adicionar implementação.
 */

/** Número da operação (E.164 sem +) — fallback quando `WHATSAPP_TO_NUMBER` não está definido. */
export const DEFAULT_WHATSAPP_BUSINESS_E164 = "5513982259477";

export type LeadWhatsAppNotificationInput = {
  nome: string;
  whatsapp: string;
  cidade: string;
  tipoImovel: string;
  faixaValor: string;
  finalidade: string;
  prazo: string;
  observacoes?: string;
  origem: string;
};

function orDash(value: string | undefined | null): string {
  const t = typeof value === "string" ? value.trim() : "";
  return t.length > 0 ? t : "—";
}

/** Monta o texto exatamente no padrão solicitado. */
export function buildLeadWhatsAppMessage(data: LeadWhatsAppNotificationInput): string {
  return [
    "Novo lead — Busca Personalizada",
    "",
    `Nome: ${orDash(data.nome)}`,
    `WhatsApp: ${orDash(data.whatsapp)}`,
    `Cidade: ${orDash(data.cidade)}`,
    `Tipo: ${orDash(data.tipoImovel)}`,
    `Faixa: ${orDash(data.faixaValor)}`,
    `Finalidade: ${orDash(data.finalidade)}`,
    `Prazo: ${orDash(data.prazo)}`,
    `Observações: ${orDash(data.observacoes)}`,
    "",
    `Origem: ${orDash(data.origem)}`,
  ].join("\n");
}

/** Apenas dígitos, adequado para DDI+DDD+número (ex.: 5513999999999). */
export function normalizeWhatsAppPhone(input: string): string {
  const digits = input.replace(/\D/g, "");
  if (!digits) return "";
  if (digits.startsWith("55") && digits.length >= 12) return digits;
  if (digits.length >= 10 && digits.length <= 11) return `55${digits}`;
  return digits;
}

export function generateWhatsAppLink(phone: string, message: string): string {
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

function getEnv(name: string): string | undefined {
  const v = process.env[name];
  return v && v.trim() ? v.trim() : undefined;
}

/**
 * Variáveis necessárias para Z-API:
 * - WHATSAPP_INSTANCE_ID, WHATSAPP_TOKEN (token da instância na URL)
 * - WHATSAPP_CLIENT_TOKEN (header Client-Token — token de segurança da conta Z-API)
 * - WHATSAPP_TO_NUMBER (quem recebe a notificação)
 * - WHATSAPP_API_URL opcional (default https://api.z-api.io)
 */
export function isWhatsAppNotificationConfigured(): boolean {
  const provider = (getEnv("WHATSAPP_PROVIDER") || "zapi").toLowerCase();
  if (provider !== "zapi") {
    return false;
  }
  return !!(
    getEnv("WHATSAPP_INSTANCE_ID") &&
    getEnv("WHATSAPP_TOKEN") &&
    getEnv("WHATSAPP_CLIENT_TOKEN") &&
    getEnv("WHATSAPP_TO_NUMBER")
  );
}

async function sendZApiTextMessage(toPhoneDigits: string, message: string): Promise<void> {
  const instanceId = getEnv("WHATSAPP_INSTANCE_ID");
  const instanceToken = getEnv("WHATSAPP_TOKEN");
  const clientToken = getEnv("WHATSAPP_CLIENT_TOKEN");
  const base =
    getEnv("WHATSAPP_API_URL")?.replace(/\/$/, "") || "https://api.z-api.io";

  if (!instanceId || !instanceToken || !clientToken) {
    throw new Error("Configuração Z-API incompleta (instância/token/client).");
  }

  const url = `${base}/instances/${instanceId}/token/${instanceToken}/send-text`;

  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Client-Token": clientToken,
    },
    body: JSON.stringify({
      phone: toPhoneDigits,
      message,
    }),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Z-API HTTP ${res.status}: ${text || res.statusText}`);
  }
}

/**
 * Envia notificação para o número interno (WHATSAPP_TO_NUMBER).
 * Não lança se o WhatsApp não estiver configurado (apenas aviso no console).
 * Lança se a API falhar após tentativa de envio (para o caller logar).
 */
export async function sendLeadWhatsAppNotification(
  data: LeadWhatsAppNotificationInput
): Promise<void> {
  const provider = (getEnv("WHATSAPP_PROVIDER") || "zapi").toLowerCase();

  if (!isWhatsAppNotificationConfigured()) {
    console.warn("WhatsApp não configurado. Notificação não enviada.");
    return;
  }

  if (provider !== "zapi") {
    console.warn(
      `WhatsApp: provedor "${provider}" não suportado ainda. Notificação não enviada.`
    );
    return;
  }

  const to = normalizeWhatsAppPhone(getEnv("WHATSAPP_TO_NUMBER") || "");
  if (!to) {
    console.warn("WhatsApp: WHATSAPP_TO_NUMBER inválido. Notificação não enviada.");
    return;
  }

  console.log("Enviando notificação WhatsApp do lead...");

  const message = buildLeadWhatsAppMessage(data);
  await sendZApiTextMessage(to, message);

  console.log("Notificação WhatsApp enviada com sucesso");
}

function isZApiCredentialsReady(): boolean {
  return !!(
    getEnv("WHATSAPP_INSTANCE_ID") &&
    getEnv("WHATSAPP_TOKEN") &&
    getEnv("WHATSAPP_CLIENT_TOKEN")
  );
}

/**
 * Envio automático via Z-API (`send-text`).
 * URL: `https://api.z-api.io/instances/{INSTANCE}/token/{TOKEN}/send-text`
 * Configure: `WHATSAPP_INSTANCE_ID`, `WHATSAPP_TOKEN`, `WHATSAPP_CLIENT_TOKEN`.
 * Destino: `WHATSAPP_TO_NUMBER` ou padrão `DEFAULT_WHATSAPP_BUSINESS_E164`.
 * Se as credenciais não estiverem definidas, não envia e retorna `undefined` (sem lançar).
 */
export async function sendWhatsAppMessage(message: string): Promise<unknown> {
  try {
    if (!isZApiCredentialsReady()) {
      console.warn(
        "sendWhatsAppMessage: Z-API não configurado (WHATSAPP_INSTANCE_ID, WHATSAPP_TOKEN, WHATSAPP_CLIENT_TOKEN)."
      );
      return undefined;
    }

    const instanceId = getEnv("WHATSAPP_INSTANCE_ID")!;
    const instanceToken = getEnv("WHATSAPP_TOKEN")!;
    const clientToken = getEnv("WHATSAPP_CLIENT_TOKEN")!;
    const base =
      getEnv("WHATSAPP_API_URL")?.replace(/\/$/, "") || "https://api.z-api.io";
    const phone = normalizeWhatsAppPhone(
      getEnv("WHATSAPP_TO_NUMBER") || DEFAULT_WHATSAPP_BUSINESS_E164
    );
    if (!phone) {
      console.warn("sendWhatsAppMessage: número de destino inválido.");
      return undefined;
    }

    const url = `${base}/instances/${instanceId}/token/${instanceToken}/send-text`;

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Client-Token": clientToken,
      },
      body: JSON.stringify({
        phone,
        message,
      }),
    });

    const data: unknown = await response.json().catch(() => ({}));
    if (!response.ok) {
      console.error("Erro ao enviar WhatsApp (Z-API):", response.status, data);
      return undefined;
    }
    return data;
  } catch (error) {
    console.error("Erro ao enviar WhatsApp:", error);
    return undefined;
  }
}

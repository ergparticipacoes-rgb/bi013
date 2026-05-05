import { createHmac, timingSafeEqual } from "crypto";

/**
 * Extrai ts e v1 do header x-signature (ex.: ts=1704908010,v1=618c85...).
 */
function parseXSignature(header: string | null): { ts: string; v1: string } | null {
  if (!header?.trim()) return null;
  let ts = "";
  let v1 = "";
  for (const part of header.split(",")) {
    const p = part.trim();
    if (p.startsWith("ts=")) ts = p.slice(3).trim();
    else if (p.startsWith("v1=")) v1 = p.slice(3).trim();
  }
  if (!ts || !v1) return null;
  return { ts, v1 };
}

function extractDataIdFromUrl(url: URL): string {
  return (
    url.searchParams.get("data.id") ||
    url.searchParams.get("id") ||
    url.searchParams.get("data_id") ||
    ""
  );
}

function extractDataIdFromWebhookBody(body: unknown): string {
  if (!body || typeof body !== "object") return "";
  const b = body as Record<string, unknown>;
  const data = b.data as Record<string, unknown> | undefined;
  if (data?.id != null) return String(data.id);
  if (b.type === "payment" && b.id != null) return String(b.id);
  if (typeof b.resource === "string") {
    const m = b.resource.match(/\/payments\/(\d+)/);
    if (m) return m[1];
  }
  return "";
}

/**
 * Valida origem do webhook Mercado Pago (HMAC-SHA256, manifest oficial).
 * @see https://www.mercadopago.com.br/developers/pt/docs/your-integrations/notifications/webhooks
 */
export async function verifyMercadoPagoSignature(req: Request): Promise<boolean> {
  const secret = process.env.MERCADO_PAGO_WEBHOOK_SECRET;
  if (!secret?.length) return false;

  const xSignature = req.headers.get("x-signature");
  const xRequestId = req.headers.get("x-request-id");
  if (!xSignature || !xRequestId) return false;

  const parts = parseXSignature(xSignature);
  if (!parts) return false;

  const url = new URL(req.url);
  let dataId = extractDataIdFromUrl(url);

  if (!dataId) {
    const clone = req.clone();
    const text = await clone.text();
    if (text) {
      try {
        const json = JSON.parse(text) as unknown;
        dataId = extractDataIdFromWebhookBody(json);
      } catch {
        return false;
      }
    }
  }

  if (!dataId) return false;

  const manifest = `id:${dataId};request-id:${xRequestId};ts:${parts.ts};`;
  const expectedHex = createHmac("sha256", secret).update(manifest).digest("hex");

  if (expectedHex.length !== parts.v1.length) return false;

  try {
    return timingSafeEqual(Buffer.from(expectedHex, "utf8"), Buffer.from(parts.v1, "utf8"));
  } catch {
    return false;
  }
}

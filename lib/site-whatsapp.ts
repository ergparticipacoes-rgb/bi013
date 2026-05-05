/** Número institucional: busca personalizada, CTA geral (não confundir com WhatsApp do anunciante no detalhe do imóvel). */
const DEFAULT_DIGITS = "5513982259477";

export function getSiteWhatsAppDigits(): string {
  const raw =
    typeof process !== "undefined" && process.env.NEXT_PUBLIC_SITE_WHATSAPP
      ? process.env.NEXT_PUBLIC_SITE_WHATSAPP
      : DEFAULT_DIGITS;
  const d = String(raw).replace(/\D/g, "");
  return d || DEFAULT_DIGITS;
}

export function getSiteWhatsAppHref(): string {
  return `https://wa.me/${getSiteWhatsAppDigits()}`;
}

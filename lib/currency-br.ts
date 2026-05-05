/** Máscara visual BR: só dígitos, separador de milhar `.` (ex.: 350000 → "350.000"). */
export function formatCurrencyBrInput(value: string): string {
  const numeric = value.replace(/\D/g, "");
  if (!numeric) return "";
  return numeric.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

/** Reais inteiros a partir do texto mascarado (remove milhares). */
export function parseCurrencyBrToInteger(display: string): number {
  const digits = display.replace(/\D/g, "");
  if (!digits) return 0;
  const n = Number(digits);
  return Number.isFinite(n) ? n : 0;
}

const MAX_VALOR_IMOVEL = 999_999_999_999;

/**
 * Normaliza `valor` vindo do cliente (número JSON ou string legada).
 * Retorna inteiro em reais, pronto para persistir.
 */
export function normalizeValorImovelFromRequest(
  val: unknown
): { ok: true; value: number } | { ok: false; reason: string } {
  if (val === null || val === undefined) {
    return { ok: false, reason: "Preço obrigatório" };
  }
  if (typeof val === "number") {
    if (!Number.isFinite(val) || Number.isNaN(val)) {
      return { ok: false, reason: "Preço inválido" };
    }
    const rounded = Math.round(val);
    if (rounded <= 0 || rounded > MAX_VALOR_IMOVEL) {
      return { ok: false, reason: "Preço inválido" };
    }
    return { ok: true, value: rounded };
  }
  if (typeof val === "string") {
    const digits = val.replace(/\D/g, "");
    if (!digits) return { ok: false, reason: "Preço inválido" };
    const n = Number(digits);
    if (!Number.isFinite(n) || n <= 0 || n > MAX_VALOR_IMOVEL) {
      return { ok: false, reason: "Preço inválido" };
    }
    return { ok: true, value: n };
  }
  return { ok: false, reason: "Preço inválido" };
}

/** Limite seguro para query string (evita valores absurdos no driver). */
export function safeQueryLimit(raw: string | null, fallback: number, cap: number): number {
  const n = Number(raw);
  if (!Number.isFinite(n) || n < 0) return fallback;
  return Math.min(Math.floor(n), cap);
}

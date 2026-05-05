/**
 * Número finito para query / paginação (nunca NaN; limitado a [min, max]).
 * Não usar para preço de imóvel — use `normalizeValorImovelFromRequest` em `currency-br.ts`.
 */
export function safeNumber(value: unknown, max = 1_000_000, min = 0): number {
  const num = Number(value);
  if (!Number.isFinite(num) || Number.isNaN(num)) return min;
  return Math.min(Math.max(Math.trunc(num), min), max);
}

/**
 * `page` ≥ 1 e `skip` limitado — nunca deriva de body de cadastro; só query string.
 */
export function safeSkipFromPageLimit(
  pageRaw: unknown,
  limit: number,
  maxSkip = 1_000_000
): { page: number; skip: number } {
  const lim = safeNumber(limit, 1_000_000, 1);
  const page = Math.max(1, safeNumber(pageRaw, 100_000, 1));
  const skip = Math.min(Math.max(0, (page - 1) * lim), maxSkip);
  return { page, skip };
}

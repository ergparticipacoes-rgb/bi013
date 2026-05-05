/** Preços do destaque avulso por imóvel (Checkout Pro). */

export const HIGHLIGHT_DURATION_DAYS = [7, 15, 30] as const;
export type HighlightDurationDays = (typeof HIGHLIGHT_DURATION_DAYS)[number];

const PRICE_BRL: Record<HighlightDurationDays, number> = {
  7: 19.9,
  15: 29.9,
  30: 49.9,
};

export function getHighlightPrice(durationDays: HighlightDurationDays): number {
  return PRICE_BRL[durationDays];
}

export function isAllowedHighlightDuration(n: number): n is HighlightDurationDays {
  return n === 7 || n === 15 || n === 30;
}

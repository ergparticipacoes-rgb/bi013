/**
 * Regra de negócio: destaque válido na vitrine quando pago e dentro do prazo.
 */
export function isDestaqueAtivo(doc: {
  destaque?: boolean;
  destaqueFim?: Date | string | null;
}): boolean {
  if (!doc.destaque) return false;
  if (doc.destaqueFim == null) return false;
  const fim = doc.destaqueFim instanceof Date ? doc.destaqueFim : new Date(doc.destaqueFim);
  return fim.getTime() > Date.now();
}

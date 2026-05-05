/** Converte id legado numérico ou ObjectId em número estável para UI (módulo, seeds visuais). */
export function toNumericPropertyId(imovelId: number | string | undefined): number {
  if (imovelId === undefined || imovelId === null) return 0;
  if (typeof imovelId === "number") return imovelId;
  return parseInt(String(imovelId).replace(/\D/g, "").slice(-8), 10) || 1;
}

/**
 * Espelha a lógica de preço de `data/imoveis-demo-expanded.ts` para obter valor numérico (Mongo).
 */
export function computeDemoValor(
  tipoNegocio: "venda" | "locacao" | "temporada",
  tipo: string,
  area: number
): number {
  let basePrice = 0;
  if (tipo === "cobertura") basePrice = area * 8000;
  else if (tipo === "sobrado") basePrice = area * 7000;
  else if (tipo === "apartamento") basePrice = area * 6000;
  else if (tipo === "casa") basePrice = area * 5000;
  else if (tipo === "kitnet") basePrice = area * 3500;
  else basePrice = area * 4000;

  if (tipoNegocio === "locacao") basePrice = basePrice / 300;
  else if (tipoNegocio === "temporada") basePrice = basePrice / 1000;

  return Math.round(basePrice);
}

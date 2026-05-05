/**
 * Imagens DEMO — separação estrita:
 * - Capa (`imagemCapa`): sempre `/img/capas/` (vista litoral / fachada costeira / varanda externa).
 * - Carrossel (`imagens[]`): sempre `/img/internas/` (sala → cozinha → quarto → banheiro → varanda coberta).
 *
 * Pastas reais em `public/img/`. Ao incluir novos .webp, atualize os pools.
 * Não usar `praia-*` no carrossel (cenas externas de praia).
 *
 * Anúncios `isDemo` no Mongo: `mongoPropertyToImovel` recalcula capa + internas a partir de
 * `legacyNumericId` (ou slug `…-demo-N`) para não depender de URLs antigas gravadas no banco.
 */

function simpleSalt(input: string): number {
  let h = 0;
  for (let i = 0; i < input.length; i++) {
    h = (h * 31 + input.charCodeAt(i)) >>> 0;
  }
  return h;
}

function pickFromPool(pool: number[], seed: number): number {
  return pool[Math.abs(seed) % pool.length];
}

/**
 * Capa exclusivamente litoral (arquivos já curados em `public/img/capas`).
 * `cidade` mistura o sortimento entre cidades sem mudar o tipo de imóvel.
 */
export function getDemoCapaUrl(id: number, tipo: string, cidade = ""): string {
  const t = tipo.toLowerCase();
  const seed = id + simpleSalt(cidade) * 7;
  if (t === "cobertura") {
    return `/img/capas/capa-${pickFromPool([2, 7, 10, 3], seed)}.webp`;
  }
  if (t === "sobrado") {
    return `/img/capas/capa-${pickFromPool([3, 5, 7, 1], seed)}.webp`;
  }
  if (t === "casa") {
    return `/img/capas/capa-${pickFromPool([3, 5, 8, 9, 4], seed)}.webp`;
  }
  if (t === "apartamento") {
    return `/img/capas/capa-${pickFromPool([1, 4, 8, 10, 7, 6], seed)}.webp`;
  }
  if (t === "studio" || t === "kitnet") {
    return `/img/capas/capa-${pickFromPool([6, 8, 9, 4], seed)}.webp`;
  }
  const fallback = ((id - 1) % 10) + 1;
  return `/img/capas/capa-${fallback}.webp`;
}

type InternaPoolKey = "apartamento" | "casa" | "cobertura" | "studio";

/**
 * Variantes com maxSlot alto primeiro (uma sequência = um “imóvel” coerente).
 * cobertura → premium (1,2); casa → amplos (2,5); studio/kitnet → compacto (3,6); apto → misto.
 */
const DEMO_INTERNA_POOLS: Record<InternaPoolKey, { variant: number; maxSlot: number }[]> = {
  apartamento: [
    { variant: 8, maxSlot: 5 },
    { variant: 4, maxSlot: 4 },
    { variant: 1, maxSlot: 4 },
    { variant: 9, maxSlot: 3 },
  ],
  casa: [
    { variant: 2, maxSlot: 10 },
    { variant: 5, maxSlot: 5 },
    { variant: 10, maxSlot: 4 },
    { variant: 3, maxSlot: 3 },
  ],
  cobertura: [
    { variant: 1, maxSlot: 10 },
    { variant: 2, maxSlot: 5 },
    { variant: 7, maxSlot: 4 },
  ],
  studio: [
    { variant: 3, maxSlot: 10 },
    { variant: 6, maxSlot: 3 },
  ],
};

function internaPoolKeyAndFolder(tipo: string): { poolKey: InternaPoolKey; pathFolder: string } {
  const t = tipo.toLowerCase();
  if (t === "kitnet") return { poolKey: "studio", pathFolder: "studio" };
  if (t === "sobrado") return { poolKey: "casa", pathFolder: "casa" };
  if (t === "apartamento") return { poolKey: "apartamento", pathFolder: "apartamento" };
  if (t === "casa") return { poolKey: "casa", pathFolder: "casa" };
  if (t === "cobertura") return { poolKey: "cobertura", pathFolder: "cobertura" };
  if (t === "studio") return { poolKey: "studio", pathFolder: "studio" };
  return { poolKey: "apartamento", pathFolder: "apartamento" };
}

function rotatePool<T>(arr: T[], start: number): T[] {
  const n = arr.length;
  if (!n) return [];
  const s = ((start % n) + n) % n;
  return [...arr.slice(s), ...arr.slice(0, s)];
}

/**
 * Cinco URLs internas na ordem de visita (slots 1–5 do mesmo set .webp quando possível).
 * Prefere uma variante com ≥5 fotos para não misturar ambientes de “unidades” diferentes.
 */
export function buildDemoInternalImagePaths(tipo: string, legacyId: number, cidade = ""): string[] {
  const { poolKey, pathFolder } = internaPoolKeyAndFolder(tipo);
  const base = DEMO_INTERNA_POOLS[poolKey];
  const salt = simpleSalt(cidade);
  const tipoSeed = (tipo.charCodeAt(0) || 0) % 97;
  const poolStart = (legacyId * 17 + salt * 13 + tipoSeed) % base.length;
  const pool = rotatePool(base, poolStart);

  const urls: string[] = [];
  const seen = new Set<string>();
  const pushPath = (variant: number, slot: number) => {
    const u = `/img/internas/${pathFolder}-${variant}-${slot}.webp`;
    if (seen.has(u)) return;
    seen.add(u);
    urls.push(u);
  };

  const primary = pool.find((p) => p.maxSlot >= 5);
  if (primary) {
    for (let s = 1; s <= 5; s++) {
      pushPath(primary.variant, s);
    }
    return urls;
  }

  let idx = 0;
  let safety = 0;
  while (urls.length < 5 && safety < pool.length + 4) {
    const { variant, maxSlot } = pool[idx % pool.length];
    for (let s = 1; s <= maxSlot && urls.length < 5; s++) {
      pushPath(variant, s);
    }
    idx++;
    safety++;
  }

  return urls;
}

/** Rótulos para alt text no carrossel demo (ordem da visita). */
export const DEMO_INTERNA_ROOM_ALTS = ["Sala", "Cozinha", "Quarto", "Banheiro", "Varanda"] as const;

import type { CaracteristicaValue } from "@/lib/property-caracteristicas";
import { sanitizeCaracteristicas } from "@/lib/property-caracteristicas";

export type DemoCaracteristicasInput = {
  cidade: string;
  finalidade: "venda" | "locacao" | "temporada";
  /** Tipo como no Mongo (ex.: "Apartamento") ou slug demo (ex.: "apartamento") */
  tipo: string;
  metragem?: number;
  /** ID estável do demo (1…N) para variar a combinação sem aleatório real */
  legacyNumericId?: number;
};

function rnd01(seed: number, salt: number): number {
  const x = Math.sin(seed * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

/**
 * Gera 2–5 características coerentes para imóveis **demo** (somente uso em seed / migração demo).
 */
export function buildDemoCaracteristicasForDoc(input: DemoCaracteristicasInput): CaracteristicaValue[] {
  const lid = Number(input.legacyNumericId) || 0;
  const seed = lid * 2654435761 + (input.cidade?.length ?? 0) * 97;
  const r = (n: number) => rnd01(seed, n);

  const cityRaw = (input.cidade || "").toLowerCase();
  const isCubatao = cityRaw.includes("cubatão") || cityRaw.includes("cubatao");

  const pool: string[] = [];

  if (!isCubatao) {
    if (r(1) < 0.52) pool.push("perto_da_praia");
    if (r(2) < 0.2) pool.push("frente_mar");
  } else {
    if (r(2) < 0.28) pool.push("proximo_comercio");
  }

  const fin = input.finalidade;
  if (fin === "venda" && r(3) < 0.64) pool.push("aceita_financiamento");
  if (fin === "locacao" && r(4) < 0.5) pool.push("mobiliado");
  if (fin === "temporada" && r(5) < 0.58) pool.push("mobiliado");

  const tipo = (input.tipo || "").toLowerCase();
  const area = Number(input.metragem) || 0;
  const cobertura = tipo.includes("cobertura");
  const apartGrande = tipo.includes("apartamento") && area >= 95;
  const altoCandidate = cobertura || apartGrande || r(6) < 0.13;

  if (altoCandidate && r(7) < 0.38) {
    pool.push("alto_padrao");
    const premium = ["lazer_completo", "portaria_24h", "condominio_fechado"] as const;
    for (let i = 0; i < premium.length; i++) {
      if (r(10 + i) < 0.48 - i * 0.12) pool.push(premium[i]);
    }
  }

  if (r(20) < 0.23) pool.push("novo");
  else if (r(21) < 0.29) pool.push("reformado");

  if (r(22) < 0.32) pool.push("aceita_pet");
  if (r(23) < 0.16) pool.push("oportunidade");
  if (r(24) < 0.37) pool.push("proximo_comercio");

  let uniq = sanitizeCaracteristicas(pool);

  const targetLen = 2 + (Math.floor(Math.abs(Math.sin(seed * 0.001)) * 10000) % 4);

  const fillers: CaracteristicaValue[] = [
    "proximo_comercio",
    "portaria_24h",
    "lazer_completo",
    "condominio_fechado",
    "aceita_pet",
    "reformado",
    "novo",
    "perto_da_praia",
  ];

  let guard = 0;
  while (uniq.length < 2 && guard++ < 20) {
    const pick = fillers[Math.floor(r(50 + guard) * fillers.length) % fillers.length];
    uniq = sanitizeCaracteristicas([...uniq, pick]);
  }

  guard = 0;
  while (uniq.length < targetLen && uniq.length < 5 && guard++ < 25) {
    const pick = fillers[Math.floor(r(60 + guard) * fillers.length) % fillers.length];
    if (!uniq.includes(pick)) uniq = sanitizeCaracteristicas([...uniq, pick]);
  }

  uniq = uniq.slice(0, 5);
  if (uniq.length > targetLen) uniq = uniq.slice(0, targetLen);
  if (uniq.length < 2) {
    uniq = sanitizeCaracteristicas([uniq[0] ?? "proximo_comercio", "portaria_24h"]);
  }

  return uniq;
}

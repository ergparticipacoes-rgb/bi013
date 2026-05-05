// lib/recommendationEngine.ts — recomendação contextual Fase 1 (score + histórico local)

import type { Imovel } from "@/data/imoveis-demo-expanded";
import {
  loadRecommendationHistory,
  recordPropertyView,
  recordPropertyViewMinimal,
} from "@/lib/recommendation-history";
import { parsePrecoBRL, rankForPropertyDetail } from "@/lib/recommendation-score";

export interface ViewedImovel {
  id: number | string;
  cidade: string;
  tipo: string;
  timestamp: number;
}

/** Aceita o objeto `Imovel` completo (preferido) ou assinatura legada (id, cidade, tipo). */
export function trackImovelView(
  imovelOrId: Imovel | string | number,
  cidade?: string,
  tipo?: string
): void {
  if (typeof window === "undefined") return;
  try {
    if (imovelOrId && typeof imovelOrId === "object" && "id" in imovelOrId && "tipo_negocio" in imovelOrId) {
      const im = imovelOrId as Imovel;
      const valorRef = parsePrecoBRL(im.preco);
      recordPropertyView(im, valorRef);
      return;
    }
    const id = imovelOrId as string | number;
    recordPropertyViewMinimal(id, cidade ?? "", tipo ?? "");
  } catch (e) {
    console.error("trackImovelView:", e);
  }
}

export function getViewedImoveis(): ViewedImovel[] {
  if (typeof window === "undefined") return [];
  try {
    return loadRecommendationHistory().viewed.map((v) => ({
      id: v.id,
      cidade: v.cidade,
      tipo: v.tipo,
      timestamp: v.at,
    }));
  } catch {
    return [];
  }
}

export function generateRecommendations(
  allImoveis: Imovel[],
  currentImovelId?: number | string,
  cidadePreferida?: string,
  tipoPreferido?: string,
  maxResults: number = 6
): Imovel[] {
  const history = loadRecommendationHistory();
  const atual =
    currentImovelId != null ? allImoveis.find((i) => String(i.id) === String(currentImovelId)) : undefined;

  if (atual) {
    return rankForPropertyDetail(allImoveis, atual, history, maxResults);
  }

  const stub: Imovel = {
    id: "__ctx__",
    titulo: "",
    tipo_negocio: "venda",
    cidade: cidadePreferida || history.viewed[0]?.cidade || "",
    tipo: tipoPreferido || history.viewed[0]?.tipo || "apartamento",
    preco: "",
    area: 0,
    dormitorios: history.viewed[0]?.quartos ?? 0,
    banheiros: 0,
    vagas: 0,
    capa: "",
    imagens: [],
    descricao: "",
    endereco: "",
    bairro: history.viewed[0]?.bairro,
  };
  if (!stub.cidade) {
    return allImoveis.filter((i) => currentImovelId == null || String(i.id) !== String(currentImovelId)).slice(0, maxResults);
  }
  return rankForPropertyDetail(allImoveis, stub, history, maxResults).filter(
    (i) => currentImovelId == null || String(i.id) !== String(currentImovelId)
  );
}

export function getUserPreferredCity(): string | null {
  const v = loadRecommendationHistory().viewed;
  if (v.length === 0) return null;
  const cityCounts: Record<string, number> = {};
  v.forEach((x) => {
    cityCounts[x.cidade] = (cityCounts[x.cidade] || 0) + 1;
  });
  return Object.entries(cityCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
}

export function getUserPreferredType(): string | null {
  const v = loadRecommendationHistory().viewed;
  if (v.length === 0) return null;
  const typeCounts: Record<string, number> = {};
  v.forEach((x) => {
    typeCounts[x.tipo] = (typeCounts[x.tipo] || 0) + 1;
  });
  return Object.entries(typeCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
}

// lib/copyABTest.ts
// SEO e Copy Neural A/B Testing - v6.2

export type CopyVariant = "A" | "B";

export interface CopyVariants {
  A: string;
  B: string;
}

// Variantes A/B de CTAs e títulos
export const CTA_VARIANTS: Record<string, CopyVariants> = {
  agendarVisita: {
    A: "Agendar Visita",
    B: "Solicitar contato rápido",
  },
  falarAnunciante: {
    A: "Fale com o anunciante",
    B: "Conversar agora via WhatsApp",
  },
  verDetalhes: {
    A: "Ver Detalhes",
    B: "Explorar este imóvel",
  },
  solicitarInfo: {
    A: "Solicitar Informações",
    B: "Quero saber mais",
  },
};

// Variantes de títulos
export const TITLE_VARIANTS: Record<string, CopyVariants> = {
  homeHero: {
    A: "Encontre seu Imóvel Ideal",
    B: "Descubra o Lar Perfeito na Baixada Santista",
  },
  imoveisPage: {
    A: "Encontre seu Imóvel Ideal",
    B: "Explore {count} Imóveis Disponíveis",
  },
};

// Seleção controlada (80% A, 20% B)
export function selectVariant(): CopyVariant {
  if (typeof window === "undefined") return "A";

  try {
    // Verificar se já tem variante atribuída
    const stored = sessionStorage.getItem("abTestVariant");
    if (stored === "A" || stored === "B") {
      return stored as CopyVariant;
    }

    // Atribuir nova variante (80% A, 20% B)
    const variant = Math.random() < 0.8 ? "A" : "B";
    sessionStorage.setItem("abTestVariant", variant);
    return variant;
  } catch (error) {
    return "A";
  }
}

// Obter variante atual
export function getCurrentVariant(): CopyVariant {
  if (typeof window === "undefined") return "A";

  try {
    const stored = sessionStorage.getItem("abTestVariant");
    return (stored === "A" || stored === "B" ? stored : "A") as CopyVariant;
  } catch (error) {
    return "A";
  }
}

// Obter copy baseado na variante
export function getCopy(key: string, variants: CopyVariants, replacements?: Record<string, string>): string {
  const variant = getCurrentVariant();
  let copy = variants[variant];

  // Aplicar substituições
  if (replacements) {
    Object.entries(replacements).forEach(([placeholder, value]) => {
      copy = copy.replace(`{${placeholder}}`, value);
    });
  }

  // Registrar uso para analytics
  trackCopyUsage(key, variant, copy);

  return copy;
}

// Rastrear uso de copy para análise
function trackCopyUsage(key: string, variant: CopyVariant, copy: string) {
  if (typeof window === "undefined") return;

  try {
    const stored = localStorage.getItem("abTestUsage");
    const usage: Array<{ key: string; variant: CopyVariant; copy: string; timestamp: number }> =
      stored ? JSON.parse(stored) : [];

    usage.push({
      key,
      variant,
      copy,
      timestamp: Date.now(),
    });

    // Manter últimos 100 usos
    const recent = usage.slice(-100);
    localStorage.setItem("abTestUsage", JSON.stringify(recent));
  } catch (error) {
    // Falha silenciosa
  }
}

// Obter estatísticas de uso
export function getCopyStats(): Record<string, { A: number; B: number }> {
  if (typeof window === "undefined") return {};

  try {
    const stored = localStorage.getItem("abTestUsage");
    const usage: Array<{ key: string; variant: CopyVariant }> = stored
      ? JSON.parse(stored)
      : [];

    const stats: Record<string, { A: number; B: number }> = {};

    usage.forEach((item) => {
      if (!stats[item.key]) {
        stats[item.key] = { A: 0, B: 0 };
      }
      stats[item.key][item.variant]++;
    });

    return stats;
  } catch (error) {
    return {};
  }
}

// Helper para CTAs
export function getCTA(key: keyof typeof CTA_VARIANTS): string {
  return getCopy(key, CTA_VARIANTS[key]);
}

// Helper para títulos
export function getTitle(key: keyof typeof TITLE_VARIANTS, replacements?: Record<string, string>): string {
  return getCopy(key, TITLE_VARIANTS[key], replacements);
}


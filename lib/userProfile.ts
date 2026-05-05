// lib/userProfile.ts
// Sistema Neural de Perfis de Usuário - v6.2

export interface UserProfile {
  cidadePreferida: string | null;
  tipoPreferido: string | null;
  frequencia: "novo" | "casual" | "frequente";
  dispositivo: "mobile" | "desktop" | "tablet";
  perfil: "urbano" | "praia" | "familia" | "investidor" | null;
  ultimaVisita: number | null;
  totalVisualizacoes: number;
}

// Detectar dispositivo
export function detectDevice(): "mobile" | "desktop" | "tablet" {
  if (typeof window === "undefined") return "desktop";

  const width = window.innerWidth;
  if (width < 768) return "mobile";
  if (width < 1024) return "tablet";
  return "desktop";
}

// Calcular frequência de visita
export function calculateFrequency(lastVisit: number | null, totalViews: number): "novo" | "casual" | "frequente" {
  if (!lastVisit || totalViews === 0) return "novo";

  const daysSinceLastVisit = (Date.now() - lastVisit) / (1000 * 60 * 60 * 24);
  
  if (daysSinceLastVisit < 7 && totalViews > 5) return "frequente";
  if (daysSinceLastVisit < 30 && totalViews > 2) return "casual";
  return "novo";
}

// Classificar perfil do usuário
export function classifyProfile(
  cidadePreferida: string | null,
  tipoPreferido: string | null,
  totalViews: number
): "urbano" | "praia" | "familia" | "investidor" | null {
  if (totalViews < 2) return null;

  const cidadesPraia = ["Santos", "Guarujá", "Praia Grande", "São Vicente", "Itanhaém", "Peruíbe", "Bertioga", "Mongaguá"];
  const tiposFamilia = ["casa", "sobrado"];
  const tiposUrbano = ["apartamento", "studio", "kitnet", "cobertura"];

  // Perfil Praia
  if (cidadePreferida && cidadesPraia.includes(cidadePreferida) && tipoPreferido === "temporada") {
    return "praia";
  }

  // Perfil Família
  if (tiposFamilia.includes(tipoPreferido || "")) {
    return "familia";
  }

  // Perfil Urbano
  if (tiposUrbano.includes(tipoPreferido || "")) {
    return "urbano";
  }

  // Perfil Investidor (múltiplas visualizações, diferentes tipos)
  if (totalViews > 10) {
    return "investidor";
  }

  return null;
}

// Obter perfil completo do usuário
export function getUserProfile(): UserProfile {
  if (typeof window === "undefined") {
    return {
      cidadePreferida: null,
      tipoPreferido: null,
      frequencia: "novo",
      dispositivo: "desktop",
      perfil: null,
      ultimaVisita: null,
      totalVisualizacoes: 0,
    };
  }

  try {
    // Obter dados do localStorage
    const viewedImoveis = JSON.parse(localStorage.getItem("viewedImoveis") || "[]");
    const lastVisit = localStorage.getItem("lastVisit")
      ? parseInt(localStorage.getItem("lastVisit")!)
      : null;
    const totalViews = viewedImoveis.length;

    // Calcular preferências
    const cityCounts: Record<string, number> = {};
    const typeCounts: Record<string, number> = {};

    viewedImoveis.forEach((v: any) => {
      cityCounts[v.cidade] = (cityCounts[v.cidade] || 0) + 1;
      typeCounts[v.tipo] = (typeCounts[v.tipo] || 0) + 1;
    });

    const cidadePreferida =
      Object.entries(cityCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || null;
    const tipoPreferido =
      Object.entries(typeCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || null;

    const frequencia = calculateFrequency(lastVisit, totalViews);
    const dispositivo = detectDevice();
    const perfil = classifyProfile(cidadePreferida, tipoPreferido, totalViews);

    return {
      cidadePreferida,
      tipoPreferido,
      frequencia,
      dispositivo,
      perfil,
      ultimaVisita: lastVisit,
      totalVisualizacoes: totalViews,
    };
  } catch (error) {
    console.error("Erro ao obter perfil do usuário:", error);
    return {
      cidadePreferida: null,
      tipoPreferido: null,
      frequencia: "novo",
      dispositivo: detectDevice(),
      perfil: null,
      ultimaVisita: null,
      totalVisualizacoes: 0,
    };
  }
}

// Atualizar última visita
export function updateLastVisit() {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem("lastVisit", Date.now().toString());
  } catch (error) {
    console.error("Erro ao atualizar última visita:", error);
  }
}

// Gerar mensagem personalizada
export function getPersonalizedMessage(profile: UserProfile): string {
  if (profile.frequencia === "novo") {
    return "🌴 Bem-vindo! Explore os melhores imóveis da Baixada Santista.";
  }

  if (profile.perfil === "praia") {
    return "🌴 Bem-vindo novamente, explorador do litoral!";
  }

  if (profile.perfil === "familia") {
    return "🏡 Encontre o lar perfeito para sua família.";
  }

  if (profile.perfil === "urbano") {
    return "🏙️ Temos novos apartamentos em " + (profile.cidadePreferida || "Santos") + ".";
  }

  if (profile.frequencia === "frequente") {
    return "👋 Que bom ter você de volta! Confira as novidades.";
  }

  return "✨ Encontre o imóvel ideal para você.";
}


// lib/copyReactive.ts
// Copy Contextual Reativa baseada em perfil do usuário

import { UserProfile } from "@/lib/userProfile";

export interface CopyContext {
  userProfile?: UserProfile;
  imovel: {
    cidade: string;
    tipo: string;
    preco: string;
    bairro?: string;
  };
}

export function getReactiveCopy(context: CopyContext): string {
  const { userProfile, imovel } = context;

  // Se não houver perfil, usar copy padrão
  if (!userProfile || !userProfile.perfil) {
    return `Encontrei este imóvel incrível na Busca Imóveis 013! Confira esta oportunidade em ${imovel.cidade}.`;
  }

  const perfil = userProfile.perfil.toLowerCase();

  // Copy baseada no perfil
  switch (perfil) {
    case "família":
      return `Perfeito para você e sua família aproveitarem o litoral com conforto. Encontrei esta excelente opção em ${imovel.cidade}!`;

    case "investidor":
      return `Excelente oportunidade de valorização na região de ${imovel.cidade}. Investimento inteligente no litoral paulista!`;

    case "praia":
      return `Seu refúgio de verão em ${imovel.cidade} está te esperando! Encontrei este imóvel incrível na Busca Imóveis 013.`;

    case "urbano":
      return `Próximo de tudo. Conforto e praticidade em um só lugar em ${imovel.cidade}. Confira esta oportunidade!`;

    default:
      return `🏖️ Encontrei este imóvel incrível na Busca Imóveis 013! Confira esta oportunidade em ${imovel.cidade}.`;
  }
}

export function getReactiveWhatsAppCopy(context: CopyContext): string {
  const baseCopy = getReactiveCopy(context);
  return `${baseCopy}\n\n🔗 Ver detalhes: ${process.env.NEXT_PUBLIC_SITE_URL || "https://buscaimoveis013.com.br"}`;
}

export function getReactiveTitleCopy(context: CopyContext): string {
  const { userProfile, imovel } = context;

  if (!userProfile || !userProfile.perfil) {
    return `Imóvel em ${imovel.cidade} | Busca Imóveis 013`;
  }

  const perfil = userProfile.perfil.toLowerCase();

  switch (perfil) {
    case "família":
      return `Imóvel ideal para sua família em ${imovel.cidade}`;
    case "investidor":
      return `Oportunidade de investimento em ${imovel.cidade}`;
    case "praia":
      return `Seu refúgio em ${imovel.cidade} | Busca Imóveis 013`;
    case "urbano":
      return `Praticidade e conforto em ${imovel.cidade}`;
    default:
      return `Imóvel em ${imovel.cidade} | Busca Imóveis 013`;
  }
}


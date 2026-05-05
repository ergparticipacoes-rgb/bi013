// /lib/imageUtils.ts
// Utilitários para otimização de imagens

/**
 * Blur placeholder otimizado (~500 bytes)
 * Base64 leve para uso em next/image placeholder="blur"
 */
export const BLUR_PLACEHOLDER = "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAAIAAoDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAhEAACAQMDBQAAAAAAAAAAAAABAgMABAUGIWGRkqGx0f/EABUBAQEAAAAAAAAAAAAAAAAAAAMF/8QAGhEAAgIDAAAAAAAAAAAAAAAAAAECEgMRkf/aAAwDAQACEQMRAD8AltJagyeH0AthI5xdrLcNM91BF5pX2HaH9bcfaSXWGaRmknyJckliyjqTzSlT54b6bk+h0R//2Q==";

/**
 * Blur placeholder para imagens litorâneas (tons claros, verão)
 * Otimizado para contexto da Baixada Santista
 */
export const BLUR_PLACEHOLDER_LITORAL = "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAAIAAoDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAhEAACAQMDBQAAAAAAAAAAAAABAgMABAUGIWGRkqGx0f/EABUBAQEAAAAAAAAAAAAAAAAAAAMF/8QAGhEAAgIDAAAAAAAAAAAAAAAAAAECEgMRkf/aAAwDAQACEQMRAD8AltJagyeH0AthI5xdrLcNM91BF5pX2HaH9bcfaSXWGaRmknyJckliyjqTzSlT54b6bk+h0R//2Q==";

/**
 * Valida e retorna URL de imagem válida
 * Prioridade: imagens[0] → capa → fallback
 */
export function getImageUrl(
  imagens?: string[],
  capa?: string,
  fallback: string = "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800&q=80&fit=crop"
): string {
  // Prioridade 1: imagens[0]
  if (imagens && Array.isArray(imagens) && imagens.length > 0) {
    const firstImage = imagens[0];
    if (firstImage && typeof firstImage === 'string' && firstImage.trim() !== "") {
      const trimmed = firstImage.trim();
      if (trimmed.startsWith('http://') || trimmed.startsWith('https://') || trimmed.startsWith('/')) {
        return trimmed;
      }
    }
  }
  
  // Prioridade 2: capa
  if (capa && typeof capa === 'string' && capa.trim() !== "") {
    const trimmed = capa.trim();
    if (trimmed.startsWith('http://') || trimmed.startsWith('https://') || trimmed.startsWith('/')) {
      return trimmed;
    }
  }
  
  // Fallback
  return fallback;
}

/**
 * Retorna array de imagens válidas com fallback
 */
export function getImagensArray(
  imagens?: string[],
  capa?: string,
  fallback: string = "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800&q=80&fit=crop"
): string[] {
  if (imagens && Array.isArray(imagens) && imagens.length > 0) {
    const filtered = imagens.filter(img => img && img.trim() !== "");
    if (filtered.length > 0) return filtered;
  }
  
  if (capa && typeof capa === 'string' && capa.trim() !== "") {
    return [capa];
  }
  
  return [fallback];
}

/**
 * Configurações otimizadas de next/image por contexto
 */
export const IMAGE_CONFIG = {
  // Imagem principal (hero, capa principal)
  primary: {
    quality: 85,
    priority: true,
    loading: "eager" as const,
    placeholder: "blur" as const,
    blurDataURL: BLUR_PLACEHOLDER_LITORAL,
  },
  
  // Cards de imóveis (listagem)
  card: {
    quality: 75,
    priority: false,
    loading: "lazy" as const,
    placeholder: "blur" as const,
    blurDataURL: BLUR_PLACEHOLDER,
    sizes: "(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw",
  },
  
  // Galeria principal (primeira imagem)
  galleryMain: {
    quality: 85,
    priority: true,
    loading: "eager" as const,
    placeholder: "blur" as const,
    blurDataURL: BLUR_PLACEHOLDER_LITORAL,
    sizes: "(max-width: 768px) 100vw, 50vw",
  },
  
  // Galeria secundária
  gallerySecondary: {
    quality: 75,
    priority: false,
    loading: "lazy" as const,
    placeholder: "blur" as const,
    blurDataURL: BLUR_PLACEHOLDER,
    sizes: "(max-width: 768px) 100vw, 25vw",
  },
  
  // Thumbnails
  thumbnail: {
    quality: 60,
    priority: false,
    loading: "lazy" as const,
    sizes: "80px",
  },
  
  // Modal de galeria
  modal: {
    quality: 85,
    priority: false,
    loading: "lazy" as const,
    placeholder: "blur" as const,
    blurDataURL: BLUR_PLACEHOLDER_LITORAL,
    sizes: "(max-width: 768px) 100vw, (max-width: 1200px) 90vw, 1920px",
  },
};


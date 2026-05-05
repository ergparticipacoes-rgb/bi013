"use client";

import { useEffect, useState } from "react";

/**
 * Hook para detectar a preferência do usuário por movimento reduzido
 * Respeita a configuração de acessibilidade do sistema operacional
 */
export function useReducedMotion(): boolean {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    // Verificar a mídia query
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    
    // Função para atualizar o estado
    const handleChange = (e: MediaQueryListEvent | MediaQueryList) => {
      setPrefersReducedMotion(e.matches);
    };

    // Definir o estado inicial
    handleChange(mediaQuery);

    // Adicionar listener para mudanças
    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener("change", handleChange);
      return () => mediaQuery.removeEventListener("change", handleChange);
    } else {
      // Fallback para navegadores mais antigos
      mediaQuery.addListener(handleChange);
      return () => mediaQuery.removeListener(handleChange);
    }
  }, []);

  return prefersReducedMotion;
}


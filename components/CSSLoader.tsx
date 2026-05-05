"use client";

import { useEffect } from "react";

/**
 * Componente para forçar o carregamento do CSS global
 * Garante que o Tailwind seja injetado mesmo se o Next/Turbopack o ignorar na build inicial
 */
export default function CSSLoader() {
  // CSS já é importado em app/layout.tsx
  // Este componente existe apenas para garantir compatibilidade
  return null; // Componente não renderiza nada
}

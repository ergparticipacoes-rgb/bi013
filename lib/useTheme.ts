"use client";

import { useEffect, useState } from "react";

export function useTheme() {
  const [theme, setTheme] = useState<"light" | "dark">("dark");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // Garantir que estamos no browser
    if (typeof window === "undefined") return;
    
    setMounted(true);
    
    try {
      const stored = localStorage.getItem("theme") as "light" | "dark" | null;
      // Padrão é dark, só muda se o usuário já escolheu light antes
      const initialTheme = stored || "dark";
      
      setTheme(initialTheme);
      
      if (typeof document !== "undefined") {
        if (initialTheme === "dark") {
          document.documentElement.classList.add("dark");
        } else {
          document.documentElement.classList.remove("dark");
        }
      }
    } catch (error) {
      console.error("Erro ao carregar tema:", error);
    }
  }, []);

  const toggleTheme = () => {
    if (typeof window === "undefined") return;
    
    const next = theme === "light" ? "dark" : "light";
    setTheme(next);
    
    try {
      localStorage.setItem("theme", next);
      
      if (typeof document !== "undefined") {
        if (next === "dark") {
          document.documentElement.classList.add("dark");
        } else {
          document.documentElement.classList.remove("dark");
        }
      }
    } catch (error) {
      console.error("Erro ao salvar tema:", error);
    }
  };

  return { theme, toggleTheme, mounted };
}

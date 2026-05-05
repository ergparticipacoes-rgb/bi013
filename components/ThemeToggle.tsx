"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/lib/useTheme";

export default function ThemeToggle() {
  const { theme, toggleTheme, mounted } = useTheme();

  if (!mounted) {
    return (
      <button
        aria-label="Alternar tema"
        className="p-2 rounded-md hover:bg-gray-100 dark:hover:bg-white/10 transition-colors duration-300"
      >
        <Sun className="w-5 h-5 text-gray-700 dark:text-white transition-colors duration-300" />
      </button>
    );
  }

  return (
    <button
      onClick={toggleTheme}
      aria-label="Alternar tema"
      className="p-2 rounded-md hover:bg-gray-100 dark:hover:bg-white/10 transition-colors duration-300"
    >
      {theme === "light" ? (
        <Moon 
          className="w-5 h-5 text-gray-700 dark:text-white transition-colors duration-300" 
        />
      ) : (
        <Sun 
          className="w-5 h-5 text-gray-700 dark:text-white transition-colors duration-300" 
        />
      )}
    </button>
  );
}

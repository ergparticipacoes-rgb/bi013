"use client";

import { useId } from "react";
import Link from "next/link";

const logoIconSizeClass = {
  /** Navbar e uso padrão (tamanho original) */
  default: "h-9 w-9 shrink-0 drop-shadow-lg sm:h-10 sm:w-10",
  /** Busca personalizada / heros onde o ícone foi ampliado de propósito */
  hero: "h-12 w-12 shrink-0 drop-shadow-lg sm:h-14 sm:w-14 md:h-16 md:w-16",
} as const;

export function Logo013Icon({
  className,
  size = "default",
}: {
  className?: string;
  size?: keyof typeof logoIconSizeClass;
}) {
  const uid = useId().replace(/:/g, "");
  const houseGradientId = `houseGradient-${uid}`;
  const logoGlowId = `logoGlow-${uid}`;

  return (
    <div
      className={className}
      aria-hidden
    >
      {/*
        Casa + lupa no mesmo <svg> para a lupa não ser cortada por overflow de ancestrais
        (ex.: section com overflow-hidden). Antes a lupa era um segundo SVG com position absolute.
      */}
      <div className="relative flex items-center justify-center">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          className={logoIconSizeClass[size]}
          aria-hidden
        >
          <defs>
            <linearGradient id={houseGradientId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#D8B77F" stopOpacity="1" />
              <stop offset="50%" stopColor="#C9A76A" stopOpacity="1" />
              <stop offset="100%" stopColor="#B8955A" stopOpacity="1" />
            </linearGradient>
            <filter id={logoGlowId}>
              <feGaussianBlur stdDeviation="1" result="coloredBlur" />
              <feMerge>
                <feMergeNode in="coloredBlur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          <path
            fill={`url(#${houseGradientId})`}
            filter={`url(#${logoGlowId})`}
            d="M12 3l9 8v10a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1V11l9-8z"
            className="transition-all duration-300 group-hover:brightness-110"
          />
          {/* Lupa no canto inferior direito (mesmo layout visual da navbar) */}
          <svg
            x="9.25"
            y="9.25"
            width="14.5"
            height="14.5"
            viewBox="0 0 24 24"
            overflow="visible"
            className="pointer-events-none"
          >
            <path
              fill="none"
              stroke="#ffffff"
              strokeWidth={2.5}
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M21 21l-4.35-4.35M10 18a8 8 0 100-16 8 8 0 000 16z"
              style={{ filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.35))" }}
            />
          </svg>
        </svg>
      </div>
    </div>
  );
}

export default function Logo013() {
  return (
    <Link
      href="/"
      prefetch
      className="group flex items-center gap-2 sm:gap-3.5 cursor-pointer shrink-0 rounded-lg outline-none transition-opacity duration-300 hover:opacity-95 focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-neutral013dark"
      aria-label="Busca Imóveis 013 — Página inicial"
    >
      <div className="relative flex items-center justify-center transition-transform duration-300 group-hover:scale-[1.03]">
        <div className="absolute inset-0 rounded-lg bg-gradient-to-br from-accent-500/20 to-accent-600/10 blur-md opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        <Logo013Icon className="relative" />
      </div>

      <div className="flex flex-col py-1 min-w-0">
        <span className="font-playfair text-xl sm:text-2xl font-bold text-gray-900 dark:text-white tracking-tight leading-[1.2]">
          <span className="inline-block transition-transform duration-300 group-hover:translate-x-0.5">
            Busca Imóveis
          </span>
          <span className="text-accent-500 ml-1.5 inline-block transition-transform duration-300 group-hover:scale-[1.02]">
            013<sup className="text-[0.65em] align-super opacity-80">®</sup>
          </span>
        </span>
        <div className="h-[2px] bg-gradient-to-r from-accent-500/60 via-accent-400/40 to-transparent mt-1 rounded-full max-w-full origin-left scale-x-100" />
      </div>
    </Link>
  );
}

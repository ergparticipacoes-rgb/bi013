"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import EncontreSeuImovel from "./EncontreSeuImovel";
import { IMAGE_CONFIG } from "@/lib/imageUtils";

export default function HeroHome() {

  return (
    <section
      className="relative w-full min-h-[80vh] flex flex-col lg:flex-row items-center justify-center lg:justify-between text-center lg:text-left px-6 md:px-10 lg:px-16 py-16 md:py-20 bg-neutral013dark overflow-visible"
      aria-label="Hero Principal - Busca Imóveis 013"
      style={{ overflow: 'visible', overflowX: 'hidden', overflowY: 'visible' }}
    >
      {/* Background Image - Otimizado para carregamento rápido */}
      <div className="absolute inset-0 z-0 bg-neutral013dark">
        <Image
          src="/images/hero-praia.webp"
          alt="Vista da Baixada Santista - Busca Imóveis 013"
          fill
          priority={IMAGE_CONFIG.primary.priority}
          fetchPriority="high"
          loading={IMAGE_CONFIG.primary.loading}
          className="object-cover object-center brightness-75 dark:brightness-60 transition-opacity duration-300"
          sizes="100vw"
          quality={IMAGE_CONFIG.primary.quality}
          placeholder={IMAGE_CONFIG.primary.placeholder}
          blurDataURL={IMAGE_CONFIG.primary.blurDataURL}
          unoptimized={false}
        />
        {/* Efeito fumaça/blur leve no background */}
        <div className="absolute inset-0 bg-gradient-to-t from-neutral013dark/80 via-neutral013dark/50 to-neutral013dark/30 backdrop-blur-[2px]"></div>
        {/* Overlay adicional para profundidade */}
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-neutral013dark/40"></div>
      </div>

      {/* Container principal com texto e módulo de busca */}
      <div className="relative z-10 w-full max-w-7xl mx-auto flex flex-col lg:flex-row items-center justify-between gap-10">
        {/* Conteúdo de texto - PRESERVADO 100% */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ 
            duration: 0.6, 
            ease: [0.25, 0.1, 0.25, 1],
          }}
          className="flex flex-col items-center justify-center text-center lg:text-left lg:w-2/3 w-full space-y-6 md:space-y-8"
          style={{ willChange: 'transform, opacity' }}
        >
          {/* Headline principal (h1) */}
          <motion.h1 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ 
              duration: 0.6, 
              delay: 0,
              ease: [0.25, 0.1, 0.25, 1],
            }}
            className="text-5xl sm:text-6xl font-extrabold tracking-tight text-white leading-tight"
            style={{
              textShadow: "0 4px 12px rgba(0,0,0,0.8), 0 2px 6px rgba(0,0,0,0.7), 0 0 8px rgba(0,0,0,0.5)",
            }}
          >
            Encontre seu lugar na Baixada Santista e Litoral Sul-SP
          </motion.h1>

          {/* Subheadline (p) */}
          <motion.p 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ 
              duration: 0.6, 
              delay: 0.15,
              ease: [0.25, 0.1, 0.25, 1],
            }}
            className="text-lg sm:text-xl font-medium opacity-90 text-white leading-relaxed max-w-3xl"
            style={{
              textShadow: "0 3px 8px rgba(0,0,0,0.7), 0 2px 4px rgba(0,0,0,0.6)",
            }}
          >
            Conectamos pessoas e imóveis com tecnologia e confiança
          </motion.p>

          {/* Frase final */}
          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ 
              duration: 0.6, 
              delay: 0.3,
              ease: [0.25, 0.1, 0.25, 1],
            }}
            className="text-base sm:text-lg italic text-[#D9B98E] font-medium leading-relaxed"
            style={{
              textShadow: "0 2px 6px rgba(0,0,0,0.6), 0 1px 3px rgba(0,0,0,0.5)",
            }}
          >
            Buscar ficou simples. Viver bem é o resultado.
          </motion.p>
        </motion.div>

        {/* Módulo "Encontre seu imóvel" - Compacto à direita */}
        <div className="lg:w-1/3 w-full max-w-sm lg:max-w-md">
          <EncontreSeuImovel />
        </div>
      </div>
    </section>
  );
}

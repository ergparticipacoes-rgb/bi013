"use client";

// Arquivo legado mantido apenas como backup temporario.
import { motion } from "framer-motion";
import Link from "next/link";

export default function HeroHome() {
  return (
    <section
      className="relative w-full min-h-[90vh] flex items-center justify-center text-center overflow-hidden"
      aria-label="Hero section"
      style={{
        backgroundImage: "url('/images/hero-praia.webp'), linear-gradient(135deg, #0D3B66 0%, #4784BF 100%)",
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
      }}
    >
      {/* Película fumê premium com gradiente suave */}
      <div className="absolute inset-0 bg-gradient-to-b from-primary-950/90 via-primary-900/75 to-primary-950/50 backdrop-brightness-70"></div>
      
      {/* Content */}
      <div className="relative z-10 flex flex-col items-center justify-center text-center px-6 md:px-10 py-32 md:py-48 space-y-6 max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.2, ease: "easeOut" }}
          className="flex flex-col items-center gap-6"
        >
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-playfair font-bold text-white drop-shadow-[0_4px_12px_rgba(0,0,0,0.8)] leading-tight px-2">
            Sinta a brisa da mudança.
          </h1>
          
          <p className="max-w-2xl text-lg md:text-xl text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.7)] font-medium px-2">
            Viver na praia está mais perto do que você imagina.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 mt-6 justify-center items-center">
            <Link
              href="/imoveis"
              aria-label="Buscar imóveis disponíveis"
              className="relative px-10 py-4 rounded-xl font-bold text-base sm:text-lg bg-accent-500 text-primary-900 shadow-[0_4px_14px_rgba(201,167,106,0.4)] hover:shadow-[0_6px_20px_rgba(201,167,106,0.6)] hover:scale-105 transition-all duration-300 ease-out before:absolute before:inset-0 before:rounded-xl before:bg-gradient-to-r before:from-accent-400/40 before:to-accent-500/40 before:opacity-0 hover:before:opacity-100 before:transition-opacity before:duration-300 overflow-hidden"
            >
              <span className="relative z-10">Buscar Imóveis</span>
            </Link>
            
            <Link
              href="/anunciar"
              aria-label="Anunciar imóvel agora"
              className="relative px-10 py-4 rounded-xl font-bold text-base sm:text-lg border-2 border-accent-400 text-accent-400 bg-white/5 shadow-[0_4px_14px_rgba(0,0,0,0.3)] hover:bg-accent-500 hover:text-primary-900 hover:shadow-[0_6px_20px_rgba(201,167,106,0.6)] hover:scale-105 transition-all duration-300 ease-out before:absolute before:inset-0 before:rounded-xl before:bg-gradient-to-r before:from-accent-400/30 before:to-accent-500/30 before:opacity-0 hover:before:opacity-100 before:transition-opacity before:duration-300 overflow-hidden"
            >
              <span className="relative z-10">Anunciar Agora</span>
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

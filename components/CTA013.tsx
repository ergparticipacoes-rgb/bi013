"use client";

import Link from "next/link";
import { motion } from "framer-motion";

export default function CTA013() {
  return (
    <motion.section
      initial={{ opacity: 0, y: 40, x: 30 }}
      whileInView={{ opacity: 1, y: 0, x: 0 }}
      transition={{ 
        duration: 0.9, 
        ease: [0.16, 1, 0.3, 1],
      }}
      viewport={{ once: true, amount: 0.2 }}
      className="py-16 md:py-20 bg-primary-800 text-neutral013soft transition-colors duration-500 ease-in-out" 
      aria-labelledby="cta-titulo"
      style={{ willChange: 'transform, opacity' }}
    >
      <div className="max-w-5xl mx-auto px-6 md:px-10">
        <div className="text-center">
          <h2 id="cta-titulo" className="text-3xl md:text-5xl lg:text-6xl font-playfair font-semibold mb-6 md:mb-8 text-neutral013soft leading-tight">
            Muito mais que um portal imobiliário — sua vitrine digital na região 013
          </h2>
          <p className="text-neutral013soft mb-10 md:mb-12 text-base md:text-lg lg:text-xl max-w-3xl mx-auto leading-relaxed">
            Conecte-se ao mercado da Baixada Santista e Litoral Sul-SP com a força da tecnologia e a confiança de quem entende o local
          </p>
          <Link
            href="/anunciar"
            className="inline-block px-10 md:px-12 py-4 md:py-5 bg-accent text-primary-900 font-extrabold text-base md:text-lg rounded-lg shadow-xl hover:bg-accent-600 hover:text-white hover:shadow-2xl hover:scale-105 transition-all duration-300 focus:outline-none focus:ring-4 focus:ring-accent-500/50"
            style={{ 
              fontWeight: 900, 
              textShadow: 'none',
              WebkitFontSmoothing: 'antialiased'
            }}
            aria-label="Anunciar imóvel na Busca Imóveis 013"
          >
            Quero anunciar agora →
          </Link>
        </div>
      </div>
    </motion.section>
  );
}


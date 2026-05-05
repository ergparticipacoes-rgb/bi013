"use client";

import { motion } from "framer-motion";

export default function MaisQueUmPortal() {
  return (
    <section className="w-full py-20 md:py-24 bg-gradient-to-b from-[#001A29] to-[#001F33] text-center border-t border-white/10 relative" style={{ overflow: 'visible', overflowY: 'visible', overflowX: 'hidden', height: 'auto', maxHeight: 'none', minHeight: 'auto' }}>
      {/* Efeitos decorativos visuais - blur animado */}
      <div className="absolute inset-0 opacity-10 overflow-hidden pointer-events-none" style={{ overflow: 'hidden', clipPath: 'inset(0)' }}>
        <motion.div
          animate={{
            x: [0, 50, 0],
            y: [0, 30, 0],
            scale: [1, 1.1, 1],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute top-0 left-1/4 w-96 h-96 bg-[#D9B98E] rounded-full blur-3xl"
          style={{ willChange: 'transform' }}
        />
        <motion.div
          animate={{
            x: [0, -40, 0],
            y: [0, -20, 0],
            scale: [1, 1.15, 1],
          }}
          transition={{
            duration: 25,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 0.5,
          }}
          className="absolute bottom-0 right-1/4 w-80 h-80 bg-[#D9B98E] rounded-full blur-3xl"
          style={{ willChange: 'transform' }}
        />
        <motion.div
          animate={{
            x: [0, 30, 0],
            y: [0, -40, 0],
            scale: [1, 1.2, 1],
          }}
          transition={{
            duration: 18,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 1,
          }}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-72 h-72 bg-[#D9B98E] rounded-full blur-3xl opacity-60"
          style={{ willChange: 'transform' }}
        />
      </div>

      {/* Grid pattern sutil */}
      <div className="absolute inset-0 opacity-[0.015] overflow-hidden pointer-events-none">
        <div
          className="w-full h-full"
          style={{
            backgroundImage: `
              linear-gradient(rgba(217, 185, 142, 0.08) 1px, transparent 1px),
              linear-gradient(90deg, rgba(217, 185, 142, 0.08) 1px, transparent 1px)
            `,
            backgroundSize: "50px 50px",
          }}
        />
      </div>

      {/* Conteúdo principal */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.25, 0.1, 0.25, 1] }}
        className="max-w-4xl mx-auto px-6 relative z-10"
        style={{ overflow: 'visible' }}
      >
        <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white mb-10 md:mb-12 drop-shadow-sm" style={{ lineHeight: '1.5' }}>
          <div className="mb-1.5 md:mb-2">Mais que um portal — a</div>
          <div className="mb-2 md:mb-3">
            <span
              className="relative inline-block mr-2 bg-gradient-to-r from-[#C9B896] via-[#D4C9A8] to-[#C9B896] bg-clip-text text-transparent pb-1 leading-[1.35] font-bold tracking-[0.02em]"
            >
              plataforma inteligente
            </span>
            {" "}de imóveis
          </div>
          <div>da região 013</div>
        </h2>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.15, ease: [0.25, 0.1, 0.25, 1] }}
          className="text-white/90 text-xl sm:text-2xl leading-relaxed max-w-3xl mx-auto drop-shadow-md mt-4"
        >
          A conexão inteligente que une pessoas e oportunidades imobiliárias na região 013 — simples, moderna e eficiente.
        </motion.p>
      </motion.div>
    </section>
  );
}


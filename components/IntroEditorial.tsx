"use client";

import { motion } from "framer-motion";

export default function IntroEditorial() {
  return (
    <section className="w-full py-16 md:py-20 bg-[#001F33]/40 backdrop-blur-sm relative overflow-hidden">
      {/* Efeito de transição suave */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 bg-[#D9B98E]/5 rounded-full blur-3xl"></div>
      </div>
      <div className="max-w-5xl mx-auto px-4 text-center relative z-10">
        <motion.h2
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.25, 0.1, 0.25, 1] }}
          className="text-3xl sm:text-4xl md:text-5xl font-semibold text-white mb-4 md:mb-6 leading-tight"
        >
          Encontre o imóvel ideal na Baixada Santista
        </motion.h2>
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1, ease: [0.25, 0.1, 0.25, 1] }}
          className="text-white/85 text-lg sm:text-xl md:text-2xl font-medium mb-3 md:mb-6 leading-relaxed"
        >
          Casas, apartamentos e lançamentos selecionados com critérios de excelência
        </motion.p>
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2, ease: [0.25, 0.1, 0.25, 1] }}
          className="text-[#D9B98E] font-medium text-base sm:text-lg md:text-lg leading-relaxed max-w-3xl mx-auto"
        >
          Use nossa busca inteligente e descubra as melhores oportunidades da região 013.
        </motion.p>
      </div>
    </section>
  );
}


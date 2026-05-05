"use client";

import Link from "next/link";
import { motion } from "framer-motion";

export default function BuscaInteligenteUnificada() {
  return (
    <section className="w-full py-16 md:py-24 bg-white relative overflow-hidden">
      {/* Efeitos decorativos sutis no fundo */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-[#D9B98E] rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 right-1/4 w-80 h-80 bg-[#001F33] rounded-full blur-3xl"></div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Parte Editorial */}
        <div className="text-center mb-12 md:mb-16">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.25, 0.1, 0.25, 1] }}
            className="text-3xl sm:text-4xl md:text-5xl font-bold text-gray-900 mb-4 md:mb-6 leading-tight"
          >
            Encontre o imóvel ideal na Baixada Santista
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1, ease: [0.25, 0.1, 0.25, 1] }}
            className="text-lg sm:text-xl md:text-2xl font-medium text-gray-700 mb-4 md:mb-6 leading-relaxed"
          >
            Casas, apartamentos e lançamentos selecionados com critérios de excelência
          </motion.p>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2, ease: [0.25, 0.1, 0.25, 1] }}
            className="text-base sm:text-lg text-[#D9B98E] font-semibold max-w-3xl mx-auto"
          >
            Oportunidades selecionadas para quem busca o melhor da região 013.
          </motion.p>
        </div>

        {/* Separador visual elegante */}
        <motion.div
          initial={{ opacity: 0, scaleX: 0 }}
          animate={{ opacity: 1, scaleX: 1 }}
          transition={{ duration: 0.8, delay: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
          className="w-24 h-1 bg-gradient-to-r from-transparent via-[#D9B98E] to-transparent mx-auto mb-12 md:mb-16"
        />

        {/* Busca Personalizada */}
        <div className="text-center">
          <motion.h3
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
            className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 mb-3 md:mb-4"
          >
            Busca Personalizada
          </motion.h3>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5, ease: [0.25, 0.1, 0.25, 1] }}
            className="text-gray-700 max-w-2xl mx-auto mb-8 md:mb-10 text-base sm:text-lg leading-relaxed"
          >
            Nos diga exatamente o que você procura e nós encontramos as melhores oportunidades para você — mesmo aquelas que ainda não estão anunciadas.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.6, ease: [0.25, 0.1, 0.25, 1] }}
            className="flex justify-center"
          >
            <motion.div whileHover={{ scale: 1.05, y: -2 }} whileTap={{ scale: 0.98 }}>
              <Link
                href="/busca-personalizada"
                className="inline-flex items-center justify-center bg-[#D9B98E] text-[#001A29] hover:bg-[#E2CFA4] hover:text-[#001A29] font-semibold rounded-full px-8 py-4 transition-all duration-300 shadow-lg hover:shadow-[#D9B98E]/30 focus:ring-2 focus:ring-[#D9B98E]/50 focus:outline-none whitespace-nowrap text-base sm:text-lg min-w-[160px] sm:min-w-[200px]"
              >
                Buscar meu imóvel ideal
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

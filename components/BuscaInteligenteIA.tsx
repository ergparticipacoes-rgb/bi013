"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";

export default function BuscaInteligenteIA() {
  const [query, setQuery] = useState("");

  const handleIA = () => {
    console.log("Busca IA simulada: aguardando integração real de recomendação.");
  };

  return (
    <section className="w-full py-20 bg-[#001F33]/90 backdrop-blur-xl border-t border-white/5 relative overflow-hidden">
      {/* Efeito de fumaça/gradiente sutil no fundo */}
      <div className="absolute inset-0 opacity-20">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 bg-[#D9B98E]/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 right-1/4 w-80 h-80 bg-[#D9B98E]/5 rounded-full blur-3xl"></div>
      </div>
      <div className="max-w-6xl mx-auto px-4 flex flex-col items-center text-center relative z-10">
        <motion.h2
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.25, 0.1, 0.25, 1] }}
          className="text-3xl sm:text-4xl font-bold text-white mb-3"
        >
          Buscar com auxílio da <span className="text-[#D9B98E]">IA</span>
        </motion.h2>

        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1, ease: [0.25, 0.1, 0.25, 1] }}
          className="text-white/80 max-w-2xl mb-10 text-base sm:text-lg leading-relaxed"
        >
          Descreva o tipo de imóvel, localização, valor ou característica que procura e nossa IA encontrará as melhores opções.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2, ease: [0.25, 0.1, 0.25, 1] }}
          className="w-full max-w-2xl flex flex-col sm:flex-row items-center gap-3"
        >
          <div className="relative w-full">
            <input
              type="text"
              placeholder="Ex: apartamento frente ao mar em Praia Grande até 600 mil"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyPress={(e) => {
                if (e.key === "Enter" && query.trim()) {
                  handleIA();
                }
              }}
              className="w-full bg-white/10 border border-white/20 text-white placeholder-white/60 rounded-full px-5 py-4 pr-12 focus:bg-white/15 focus:border-[#D9B98E]/50 focus:outline-none focus:ring-2 focus:ring-[#D9B98E]/30 transition-all duration-300 text-base sm:text-lg"
            />
            <div className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none">
              <Sparkles className="w-6 h-6 text-[#D9B98E]" strokeWidth={1.5} />
            </div>
          </div>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleIA}
            disabled={!query.trim()}
            className="bg-[#D9B98E] hover:bg-[#C9A974] text-[#001F33] font-semibold rounded-full px-8 py-4 transition-all duration-300 shadow-lg hover:shadow-[#D9B98E]/30 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 whitespace-nowrap text-base sm:text-lg min-w-[140px]"
          >
            Buscar IA
          </motion.button>
        </motion.div>
      </div>
    </section>
  );
}


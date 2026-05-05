"use client";

import * as LucideIcons from "lucide-react";
import { motion } from "framer-motion";

const icons = {
  ShieldCheck: LucideIcons.ShieldCheck,
  Sparkles: LucideIcons.Sparkles,
  TrendingUp: LucideIcons.TrendingUp,
  Handshake: LucideIcons.Handshake,
};

export default function Diferenciais013() {
        const items = [
          {
            icon: "ShieldCheck",
            title: "Credibilidade real",
            titleBreak: "Credibilidade<br />real",
            text: "Somos referência regional com base sólida, confiança de mercado e resultados comprovados.",
          },
    {
      icon: "Sparkles",
      title: "Destaque inteligente",
      text: "Nossos imóveis ganham visibilidade estratégica e chegam ao público certo com tecnologia.",
    },
    {
      icon: "TrendingUp",
      title: "Performance de verdade",
      text: "Dados, métricas e IA trabalham juntos para entregar resultados tangíveis aos anunciantes.",
    },
    {
      icon: "Handshake",
      title: "Parcerias exclusivas",
      text: "Conectamos incorporadoras, corretores e construtoras em um ecossistema que valoriza resultados reais.",
    },
  ];

  return (
    <section className="w-full py-20 bg-[#F2F6FB] border-t border-gray-200/50 relative overflow-hidden">
      {/* Efeitos decorativos sutis */}
      <div className="absolute inset-0 opacity-3">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-accent-300 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 right-1/4 w-80 h-80 bg-primary-200 rounded-full blur-3xl"></div>
      </div>

      <div className="max-w-6xl mx-auto px-4 text-center relative z-10">
        <motion.h2
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.25, 0.1, 0.25, 1] }}
          className="text-3xl sm:text-4xl font-bold text-gray-900 mb-12"
        >
          Por que escolher a Busca Imóveis 013?
        </motion.h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {items.map((item, i) => {
            const Icon = icons[item.icon as keyof typeof icons];
            return (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 30, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ delay: i * 0.1, duration: 0.6, ease: [0.25, 0.1, 0.25, 1] }}
                whileHover={{ y: -8, scale: 1.02 }}
                className="group relative bg-white border border-gray-200/60 rounded-2xl px-5 sm:px-6 pt-5 sm:pt-6 pb-5 sm:pb-6 hover:border-accent-500/60 hover:shadow-xl hover:shadow-accent-500/10 transition-all duration-500 shadow-lg overflow-hidden flex flex-col justify-between"
              >
                {/* Efeito de brilho animado no hover */}
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#D9B98E]/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-in-out"></div>
                
                {/* Círculo de brilho dourado no fundo */}
                <div className="absolute -top-10 -right-10 w-32 h-32 bg-[#D9B98E]/10 rounded-full blur-2xl group-hover:bg-[#D9B98E]/20 group-hover:scale-150 transition-all duration-700"></div>
                
                <div className="relative z-10 flex flex-col h-full justify-between">
                  <motion.h3 
                    className="text-xl sm:text-2xl font-bold text-gray-900 mb-5 group-hover:text-accent-600 transition-colors duration-300 leading-tight"
                    whileHover={{ scale: 1.05 }}
                    dangerouslySetInnerHTML={{ __html: item.titleBreak || item.title }}
                  />
                  
                  <p className="text-gray-700 leading-relaxed text-base sm:text-lg group-hover:text-gray-900 transition-colors duration-300">
                    {item.text}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

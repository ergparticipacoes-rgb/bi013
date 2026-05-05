"use client";

import Link from "next/link";
import { Home, Briefcase, Building2 } from "lucide-react";
import { motion } from "framer-motion";

export default function AnuncieNa013Section() {
  const cards = [
    {
      title: "Sou Particular",
      description:
        "Anuncie gratuitamente seu imóvel e alcance compradores reais em poucos minutos.",
      icon: Home,
      link: "/anunciar/particular",
      cta: "Anunciar gratuitamente →",
      gradient: "from-[#D9B98E]/20 via-[#D9B98E]/10 to-transparent",
    },
    {
      title: "Sou Corretor ou Imobiliária",
      description:
        "Tenha visibilidade premium com planos profissionais, relatórios e selo verificado.",
      icon: Briefcase,
      link: "/planos",
      cta: "Começar como profissional →",
      gradient: "from-[#D9B98E]/20 via-[#D9B98E]/10 to-transparent",
    },
    {
      title: "Sou Construtora / Incorporadora",
      description:
        "Condições especiais para lançamentos, API de integração e espaço institucional premium.",
      icon: Building2,
      link:
        "https://wa.me/5513982259477?text=" +
        encodeURIComponent(
          "Olá, tenho interesse nas soluções para construtoras e incorporadoras do Busca Imóveis 013."
        ),
      cta: "Falar com consultor →",
      gradient: "from-[#D9B98E]/20 via-[#D9B98E]/10 to-transparent",
    },
  ];

  return (
    <section className="relative pt-8 pb-20 md:pt-16 md:pb-24 bg-gradient-to-b from-[#001F33] via-[#001A29] to-[#001F33] text-white overflow-hidden">
      {/* Efeitos decorativos de fundo */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-[#D9B98E] rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 right-1/4 w-80 h-80 bg-[#D9B98E] rounded-full blur-3xl"></div>
      </div>

      {/* Padrão de grade sutil */}
      <div className="absolute inset-0 opacity-5" style={{
        backgroundImage: `linear-gradient(rgba(217, 185, 142, 0.1) 1px, transparent 1px),
                          linear-gradient(90deg, rgba(217, 185, 142, 0.1) 1px, transparent 1px)`,
        backgroundSize: '50px 50px'
      }}></div>

      <div className="max-w-7xl mx-auto px-6 md:px-10 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ 
            duration: 0.8, 
            ease: [0.25, 0.1, 0.25, 1],
          }}
          viewport={{ once: true, amount: 0.3 }}
          className="text-center mb-16 md:mb-20"
        >
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            viewport={{ once: true }}
            className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 md:mb-8 text-white drop-shadow-lg"
          >
            Quer vender ou alugar
          </motion.h2>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            viewport={{ once: true }}
            className="text-white/95 text-lg md:text-xl max-w-3xl mx-auto leading-relaxed drop-shadow-md"
          >
            A <span className="font-semibold text-[#D9B98E]">Busca Imóveis 013</span> é o lugar certo para destacar seus imóveis.
            <br className="hidden md:block" />
            <span className="md:hidden"> </span>Se você é proprietário, corretor ou imobiliária, temos a solução ideal para o seu perfil.
          </motion.p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-10">
          {cards.map((card, index) => {
            const IconComponent = card.icon;
            return (
              <motion.div
                key={card.title}
                initial={{ opacity: 0, y: 40, scale: 0.95 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ 
                  delay: index * 0.15, 
                  duration: 0.7, 
                  ease: [0.25, 0.1, 0.25, 1],
                }}
                viewport={{ once: true, amount: 0.2 }}
                whileHover={{ y: -8, scale: 1.02 }}
                className="group relative bg-gradient-to-br from-white/15 via-white/8 to-white/5 border border-white/30 rounded-3xl p-8 md:p-10 text-center hover:border-[#D9B98E]/70 hover:from-white/20 hover:via-white/12 hover:to-white/8 transition-all duration-500 shadow-2xl hover:shadow-[#D9B98E]/30 overflow-hidden flex flex-col h-full"
              >
                {/* Efeito de brilho animado no hover */}
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#D9B98E]/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-in-out z-0"></div>
                
                {/* Círculo de brilho dourado no fundo */}
                <div className={`absolute -top-10 -right-10 w-32 h-32 bg-gradient-to-br ${card.gradient} rounded-full blur-2xl group-hover:bg-[#D9B98E]/20 group-hover:scale-150 transition-all duration-700 z-0`}></div>

                {/* Ícone acima do título */}
                <div className="relative z-30 mb-4 flex items-center justify-center" style={{ minHeight: '40px', position: 'relative' }}>
                  {index === 0 && (
                    <Home 
                      className="w-10 h-10 transition-transform hover:scale-105 drop-shadow-lg" 
                      strokeWidth={2.5}
                      aria-hidden="true"
                      style={{ 
                        display: 'block', 
                        opacity: 1, 
                        position: 'relative', 
                        zIndex: 30,
                        color: '#EAB308',
                        fill: 'none'
                      }}
                    />
                  )}
                  {index === 1 && (
                    <Briefcase 
                      className="w-10 h-10 transition-transform hover:scale-105 drop-shadow-lg" 
                      strokeWidth={2.5}
                      aria-hidden="true"
                      style={{ 
                        display: 'block', 
                        opacity: 1, 
                        position: 'relative', 
                        zIndex: 30,
                        color: '#EAB308',
                        fill: 'none'
                      }}
                    />
                  )}
                  {index === 2 && (
                    <Building2 
                      className="w-10 h-10 transition-transform hover:scale-105 drop-shadow-lg" 
                      strokeWidth={2.5}
                      aria-hidden="true"
                      style={{ 
                        display: 'block', 
                        opacity: 1, 
                        position: 'relative', 
                        zIndex: 30,
                        color: '#EAB308',
                        fill: 'none'
                      }}
                    />
                  )}
                </div>

                <h3 className="relative z-10 text-2xl md:text-3xl font-bold mb-4 text-white group-hover:text-[#D9B98E] transition-colors duration-300">
                  {card.title}
                </h3>
                
                <p className="relative z-10 text-white/90 mb-8 leading-relaxed text-base md:text-lg flex-grow group-hover:text-white transition-colors duration-300">
                  {card.description}
                </p>
                
                {card.link.startsWith("https://") ? (
                  <a
                    href={card.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="relative z-10 inline-flex items-center justify-center gap-2 bg-gradient-to-r from-[#D9B98E] to-[#C9A974] text-[#001A29] font-semibold rounded-full px-6 py-3 hover:from-[#E2CFA4] hover:to-[#D9B98E] transition-all duration-300 shadow-lg hover:shadow-[#D9B98E]/30 hover:scale-105 group/link"
                  >
                    <span>{card.cta}</span>
                  </a>
                ) : (
                  <Link
                    href={card.link}
                    className="relative z-10 inline-flex items-center justify-center gap-2 bg-gradient-to-r from-[#D9B98E] to-[#C9A974] text-[#001A29] font-semibold rounded-full px-6 py-3 hover:from-[#E2CFA4] hover:to-[#D9B98E] transition-all duration-300 shadow-lg hover:shadow-[#D9B98E]/30 hover:scale-105 group/link"
                  >
                    <span>{card.cta}</span>
                  </Link>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}


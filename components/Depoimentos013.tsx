"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { ChevronRight } from "lucide-react";
import Image from "next/image";

export default function Depoimentos013() {
  const [showCount, setShowCount] = useState(3);

  const depoimentos = [
    {
      nome: "Ana Beatriz Moraes",
      cargo: "Corretora de Imóveis - Santos/SP",
      texto: "A plataforma trouxe um fluxo constante de leads qualificados. A visibilidade é realmente diferenciada.",
      avatar: "https://randomuser.me/api/portraits/women/12.jpg",
    },
    {
      nome: "Rafael Teixeira",
      cargo: "Proprietário - Praia Grande/SP",
      texto: "Anunciei meu apartamento e em poucos dias já estava recebendo contatos reais e interessados.",
      avatar: "https://randomuser.me/api/portraits/men/34.jpg",
    },
    {
      nome: "Luciana Prado",
      cargo: "Gestora Comercial - Construtora Costa Sul",
      texto: "Integramos nossa base de lançamentos e tivemos aumento imediato na performance digital.",
      avatar: "https://randomuser.me/api/portraits/women/9.jpg",
    },
    {
      nome: "Marcos Silva",
      cargo: "Investidor - Baixada Santista",
      texto: "Encontrei excelentes oportunidades de investimento através da plataforma. A interface é intuitiva e os resultados são reais.",
      avatar: "https://randomuser.me/api/portraits/men/27.jpg",
    },
    {
      nome: "Patrícia Costa",
      cargo: "Corretora - Guarujá/SP",
      texto: "Aumentei significativamente meu portfólio de clientes. A Busca Imóveis 013 é essencial para quem trabalha com imóveis na região.",
      avatar: "https://randomuser.me/api/portraits/women/18.jpg",
    },
    {
      nome: "João Santos",
      cargo: "Proprietário - São Vicente/SP",
      texto: "Processo muito simples e eficiente. Consegui alugar minha propriedade rapidamente com contatos qualificados.",
      avatar: "https://randomuser.me/api/portraits/men/23.jpg",
    },
    {
      nome: "Fernanda Oliveira",
      cargo: "Compradora - Mongaguá/SP",
      texto: "Encontrei minha casa dos sonhos em poucas semanas. A busca foi fácil e os resultados superaram minhas expectativas.",
      avatar: "https://randomuser.me/api/portraits/women/41.jpg",
    },
    {
      nome: "Carlos Mendes",
      cargo: "Corretor - Itanhaém/SP",
      texto: "A plataforma revolucionou meu trabalho. Os leads são qualificados e a conversão aumentou consideravelmente.",
      avatar: "https://randomuser.me/api/portraits/men/17.jpg",
    },
    {
      nome: "Juliana Ferreira",
      cargo: "Proprietária - Bertioga/SP",
      texto: "Vendi meu imóvel em tempo recorde. A exposição na plataforma foi fundamental para encontrar o comprador ideal.",
      avatar: "https://randomuser.me/api/portraits/women/6.jpg",
    },
  ];

  const depoimentosVisiveis = depoimentos.slice(0, showCount);
  const temMais = showCount < depoimentos.length;

  const handleVerMais = () => {
    if (showCount === 3) {
      setShowCount(6);
    } else if (showCount === 6) {
      setShowCount(9);
    }
  };

  const handleVerMenos = () => {
    setShowCount(3);
  };

  return (
    <section className="w-full py-20 bg-gradient-to-b from-blue-100/80 to-blue-200/60 border-t border-blue-300/30 relative overflow-hidden">
      {/* Efeitos decorativos sutis */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-200 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 right-1/4 w-80 h-80 bg-accent-200 rounded-full blur-3xl"></div>
      </div>

      <div className="max-w-6xl mx-auto px-4 text-center relative z-10">
        <motion.h2
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, ease: [0.25, 0.1, 0.25, 1] }}
          className="text-3xl sm:text-4xl font-bold text-gray-900 mb-12 drop-shadow-sm"
        >
          O que dizem sobre a Busca Imóveis 013
        </motion.h2>

        <div className="relative">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 text-left">
            {/* Depoimentos visíveis */}
            <AnimatePresence mode="popLayout">
              {depoimentosVisiveis.map((depo, i) => (
                <motion.div
                  key={`${depo.nome}-${i}`}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ delay: i * 0.05, duration: 0.5, ease: [0.25, 0.1, 0.25, 1] }}
                  whileHover={{ y: -4 }}
                  className="group bg-white/95 backdrop-blur-sm border border-white/80 rounded-2xl p-8 hover:border-accent-500/50 hover:bg-white hover:shadow-xl hover:shadow-accent-500/20 transition-all duration-500 shadow-lg flex flex-col justify-between"
                >
                  {/* Avatar com foto */}
                  <div className="flex items-center gap-4 mb-5">
                    <div className="relative w-12 h-12 rounded-full overflow-hidden shadow-lg border-2 border-white/10 group-hover:border-[#D9B98E]/30 transition-colors duration-300 flex-shrink-0">
                      <Image
                        src={depo.avatar}
                        alt={depo.nome}
                        fill
                        className="rounded-full object-cover"
                        sizes="48px"
                        loading="lazy"
                        quality={75}
                        placeholder="blur"
                        blurDataURL="data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAAIAAoDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAhEAACAQMDBQAAAAAAAAAAAAABAgMABAUGIWGRkqGx0f/EABUBAQEAAAAAAAAAAAAAAAAAAAMF/8QAGhEAAgIDAAAAAAAAAAAAAAAAAAECEgMRkf/aAAwDAQACEQMRAD8AltJagyeH0AthI5xdrLcNM91BF5pX2HaH9bcfaSXWGaRmknyJckliyjqTzSlT54b6bk+h0R//2Q=="
                      />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-gray-900 font-semibold text-base group-hover:text-accent-600 transition-colors duration-300">
                        {depo.nome}
                      </h3>
                      <p className="text-gray-600 text-sm mt-1">{depo.cargo}</p>
                    </div>
                  </div>

                  <p className="text-gray-700 leading-relaxed text-sm mb-3 flex-grow">
                    "{depo.texto}"
                  </p>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {/* Indicação de mais conteúdo embaixo */}
          {temMais && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.6 }}
              className="mt-12 text-center"
            >
              <motion.button
                onClick={handleVerMais}
                className="group mx-auto px-8 py-4 bg-white/90 backdrop-blur-sm border border-gray-300/60 rounded-full text-gray-900 hover:bg-white hover:border-accent-500/50 transition-all duration-300 flex items-center justify-center gap-3 shadow-lg hover:shadow-accent-500/20 min-w-[200px] font-semibold"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                aria-label="Ver mais depoimentos"
              >
                <span className="text-sm font-medium whitespace-nowrap">Ver mais depoimentos</span>
                <motion.div
                  animate={{ x: [0, 5, 0] }}
                  transition={{
                    duration: 1.5,
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                  className="flex items-center justify-center flex-shrink-0"
                >
                  <ChevronRight 
                    className="w-5 h-5 text-accent-600 group-hover:text-accent-700 transition-colors duration-300" 
                    strokeWidth={2.5}
                    fill="none"
                  />
                </motion.div>
              </motion.button>
            </motion.div>
          )}

          {/* Botão para ver menos (quando expandido) */}
          {showCount > 3 && (
            <motion.button
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              onClick={handleVerMenos}
              className="mt-6 mx-auto px-6 py-3 bg-white/90 backdrop-blur-sm border border-gray-300/60 rounded-full text-gray-900 hover:bg-white hover:border-accent-500/50 transition-all duration-300 flex items-center gap-2 font-semibold"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <span className="text-sm font-medium">Ver menos</span>
            </motion.button>
          )}
        </div>
      </div>
    </section>
  );
}

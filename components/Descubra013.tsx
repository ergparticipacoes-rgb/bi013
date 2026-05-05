"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import Image from "next/image";
import { IMAGE_CONFIG } from "@/lib/imageUtils";

export default function Descubra013() {
  const posts = [
    {
      titulo: "Os bairros mais valorizados da Baixada Santista em 2025",
      resumo:
        "Saiba onde investir e como o mercado imobiliário da região 013 está se transformando com tecnologia e novos empreendimentos.",
      img: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800&q=80&fit=crop",
      alt: "Fachadas modernas de prédios à beira-mar na Baixada Santista",
    },
    {
      titulo: "Tendências do mercado imobiliário no litoral paulista",
      resumo:
        "Inteligência artificial, sustentabilidade e urbanismo inteligente estão moldando a nova geração de imóveis na região.",
      img: "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?w=800&q=80&fit=crop",
      alt: "Orla urbana ao entardecer com arquitetura litorânea moderna",
    },
    {
      titulo: "Como escolher o imóvel ideal para morar ou investir",
      resumo:
        "Especialistas da região 013 explicam os fatores que realmente importam na decisão de compra ou locação.",
      img: "https://images.unsplash.com/photo-1600585154084-4e5fe7c39198?w=800&q=80&fit=crop",
      alt: "Vista aérea de prédios e casas modernas no litoral paulista",
    },
  ];

  return (
    <section className="w-full py-20 bg-gradient-to-b from-blue-50 to-blue-100/50 border-t border-blue-200/30 relative overflow-hidden">
      {/* Efeitos decorativos sutis */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-blue-200 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-1/4 w-80 h-80 bg-accent-200 rounded-full blur-3xl"></div>
      </div>

      <div className="max-w-6xl mx-auto px-4 relative z-10">
        <motion.h2
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, ease: [0.25, 0.1, 0.25, 1] }}
          className="text-3xl sm:text-4xl font-bold text-gray-900 text-center mb-4"
        >
          Descubra o Litoral
        </motion.h2>

        <motion.p
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.1, ease: [0.25, 0.1, 0.25, 1] }}
          className="text-gray-700 text-center max-w-2xl mx-auto mb-12"
        >
          Conteúdos selecionados para quem quer investir, morar ou se inspirar na região 013
        </motion.p>

        {/* GRID DE CONTEÚDOS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {posts.map((post, i) => (
            <motion.a
              key={i}
              href="#"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1, duration: 0.6, ease: [0.25, 0.1, 0.25, 1] }}
              whileHover={{ y: -4 }}
              className="group bg-white border border-gray-200/60 rounded-2xl overflow-hidden hover:border-accent-500/50 hover:shadow-xl hover:shadow-accent-500/10 transition-all duration-500 shadow-lg flex flex-col"
            >
              <div className="relative w-full h-56 overflow-hidden">
                <Image
                  src={post.img}
                  alt={post.alt || post.titulo}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                  quality={IMAGE_CONFIG.card.quality}
                  loading={i < 2 ? "eager" : IMAGE_CONFIG.card.loading}
                  placeholder={IMAGE_CONFIG.card.placeholder}
                  blurDataURL={IMAGE_CONFIG.card.blurDataURL}
                  sizes={IMAGE_CONFIG.card.sizes}
                />
                <div className="absolute inset-0 bg-black/30 group-hover:bg-black/20 transition-all duration-500" />
              </div>

              <div className="p-6 flex flex-col gap-3 flex-grow">
                <h3 className="text-gray-900 font-semibold text-lg leading-tight group-hover:text-accent-600 transition-colors duration-300">
                  {post.titulo.replace(/\.$/, "")}
                </h3>
                <p className="text-gray-600 text-sm leading-relaxed flex-grow">
                  {post.resumo}
                </p>
                <span className="text-[#D9B98E] font-medium mt-2 group-hover:text-[#E2CFA4] transition-colors duration-300 inline-flex items-center gap-1">
                  Ler matéria →
                </span>
              </div>
            </motion.a>
          ))}
        </div>

        {/* Link "Ler mais" centralizado */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
          className="flex justify-center mt-12"
        >
          <Link
            href="/descubra013"
            className="inline-flex items-center gap-2 text-[#D9B98E] font-semibold text-lg hover:text-[#E2CFA4] transition-colors duration-300 hover:gap-3"
          >
            Ler mais
            <span className="text-xl">→</span>
          </Link>
        </motion.div>
      </div>
    </section>
  );
}

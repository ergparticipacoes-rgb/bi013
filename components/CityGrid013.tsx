"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { IMAGE_CONFIG } from "@/lib/imageUtils";

const cities = [
  { 
    nome: "Santos", 
    slug: "santos", 
    img: "/img/cidades/santos.jpg",
    alt: "Vista aérea de Santos, litoral paulista com praia e prédios modernos"
  },
  { 
    nome: "São Vicente", 
    slug: "sao-vicente", 
    img: "/img/cidades/sao-vicente.jpg",
    alt: "Orla de São Vicente com mar azul e prédios à beira-mar"
  },
  { 
    nome: "Praia Grande", 
    slug: "praia-grande", 
    img: "/img/cidades/praia-grande.jpg",
    alt: "Praia Grande litoral paulista em dia ensolarado com prédios à beira-mar"
  },
  { 
    nome: "Guarujá", 
    slug: "guaruja", 
    img: "/img/cidades/guaruja.jpg",
    alt: "Guarujá Enseada com mar turquesa claro e barcos"
  },
  { 
    nome: "Mongaguá", 
    slug: "mongagua", 
    img: "/img/cidades/mongagua.jpg",
    alt: "Passarela de Mongaguá e ondas suaves do litoral paulista"
  },
  { 
    nome: "Itanhaém", 
    slug: "itanhaem", 
    img: "/img/cidades/itanhaem.jpg",
    alt: "Centro histórico de Itanhaém e orla ao fundo"
  },
  { 
    nome: "Peruíbe", 
    slug: "peruibe", 
    img: "/img/cidades/peruibe.jpg",
    alt: "Praia de Peruíbe com vegetação e montanhas ao fundo"
  },
  { 
    nome: "Cubatão", 
    slug: "cubatao", 
    img: "/img/cidades/cubatao.jpg",
    alt: "Cubatão com serra ao fundo e cidade ao entardecer"
  },
  { 
    nome: "Bertioga", 
    slug: "bertioga", 
    img: "/img/cidades/bertioga.jpg",
    alt: "Praia e marina de Bertioga ao pôr do sol"
  },
];

function CityCard({
  cidade,
  index,
  isLastOrphanSm,
}: {
  cidade: (typeof cities)[0];
  index: number;
  /** Só em sm (2 col): o 9º card fica sozinho na linha — centralizar. Em md+ (3 col) o 9º ocupa 1 célula como os demais. */
  isLastOrphanSm: boolean;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1, duration: 0.6, ease: [0.25, 0.1, 0.25, 1] }}
      className={
        isLastOrphanSm
          ? "sm:col-span-2 sm:flex sm:justify-center sm:px-0 md:col-span-1 md:block md:w-full"
          : undefined
      }
    >
      <Link 
        href={`/imoveis?cidade=${encodeURIComponent(cidade.nome)}`} 
        className={`block relative group rounded-xl overflow-hidden shadow-lg border border-white/10 hover:border-[#D9B98E]/50 transition-all duration-500 hover:shadow-xl hover:shadow-[#D9B98E]/20 ${
          isLastOrphanSm ? "w-full max-w-md sm:max-w-lg md:max-w-none" : "w-full"
        }`}
      >
        {/*
          Altura antes: h-64 fixo (256px) em todo viewport → cards altos demais no mobile.
          Agora: alturas menores no mobile/tablet; desktop um pouco abaixo do antigo.
          object-[center_38%]: enquadra melhor horizonte/cidade em fotos de orla.
        */}
        <div className="relative w-full h-40 sm:h-44 md:h-48 lg:h-52 overflow-hidden bg-gradient-to-br from-[#001A29] to-[#0A2F4F]">
          <Image
            src={cidade.img}
            alt={cidade.alt || `Vista de ${cidade.nome}, litoral paulista`}
            fill
            className="object-cover object-[center_38%] group-hover:scale-[1.04] transition-transform duration-500 ease-out"
            quality={IMAGE_CONFIG.card.quality}
            loading={index < 3 ? "eager" : IMAGE_CONFIG.card.loading}
            placeholder={IMAGE_CONFIG.card.placeholder}
            blurDataURL={IMAGE_CONFIG.card.blurDataURL}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          />
          {/* Gradiente escuro: base legível; no hover afrouxa (foto permanece visível). */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-black/18 to-black/0 transition-all duration-500 group-hover:from-black/42 group-hover:via-black/8 group-hover:to-transparent" />
          {/* Realce dourado só no hover: opacidade baixa — evita véu que “apagava” a imagem (antes opacity-100 em tela cheia). */}
          <div className="pointer-events-none absolute inset-0 opacity-0 bg-gradient-to-t from-[#D9B98E]/14 via-[#D9B98E]/4 to-transparent transition-opacity duration-500 group-hover:opacity-[0.5]" />
        </div>

        <span 
          className="absolute bottom-3 left-4 right-4 sm:bottom-3.5 sm:left-5 text-left text-white text-base sm:text-lg md:text-xl font-semibold drop-shadow-lg tracking-wide z-10 leading-tight"
          style={{
            textShadow: "0 2px 8px rgba(0,0,0,0.85), 0 1px 3px rgba(0,0,0,0.75)"
          }}
        >
          {cidade.nome}
        </span>
      </Link>
    </motion.div>
  );
}

export default function CityGrid013() {
  const lastIdx = cities.length - 1;
  return (
    <section className="w-full pt-10 sm:pt-14 md:pt-20 pb-5 sm:pb-9 md:pb-12 bg-[#001A29] border-t border-white/10 relative overflow-hidden">
      {/* Efeitos decorativos sutis */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-[#D9B98E] rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-1/4 w-80 h-80 bg-[#D9B98E] rounded-full blur-3xl"></div>
      </div>

      <div className="max-w-6xl mx-auto px-4 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.25, 0.1, 0.25, 1] }}
        >
          <h2 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold text-white text-center mb-6 sm:mb-8 md:mb-10 drop-shadow-lg px-1 leading-snug">
            Descubra imóveis nas principais cidades da região 013
          </h2>
        </motion.div>

        {/* 1 col mobile · 2 col sm (último centralizado) · 3 col md+ */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4 md:gap-6 lg:gap-7">
          {cities.map((cidade, i) => (
            <CityCard
              key={cidade.slug}
              cidade={cidade}
              index={i}
              isLastOrphanSm={i === lastIdx}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

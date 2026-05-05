import HeroHome from "@/components/HeroHome";
import BuscaInteligenteUnificada from "@/components/BuscaInteligenteUnificada";
import dynamic from "next/dynamic";
import Link from "next/link";
import type { Metadata } from "next";

// Componentes abaixo do fold - carregados dinamicamente para melhorar LCP
// Dynamic imports otimizam carregamento progressivo (Next.js 16 + React Server Components)
const CityGrid013 = dynamic(() => import("@/components/CityGrid013"), {
  loading: () => (
    <section className="py-16 md:py-20 bg-white">
      <div className="max-w-7xl mx-auto px-6 md:px-10">
        <div className="h-40 animate-pulse bg-neutral013soft rounded-lg" />
      </div>
    </section>
  ),
});

const FeaturedPropertiesSection = dynamic(() => import("@/components/FeaturedPropertiesSection"), {
  loading: () => (
    <section className="py-4 md:py-20 bg-neutral013soft">
      <div className="max-w-7xl mx-auto px-6 md:px-10">
        {/* Mobile: altura baixa para não reservar ~256px até o JS carregar */}
        <div className="h-14 md:h-64 animate-pulse bg-white/50 rounded-lg" />
      </div>
    </section>
  ),
});

const AnuncieNa013Section = dynamic(() => import("@/components/AnuncieNa013Section"), {
  loading: () => (
    <section className="py-16 md:py-20 bg-primary">
      <div className="max-w-7xl mx-auto px-6 md:px-10">
        <div className="h-48 animate-pulse bg-white/10 rounded-lg" />
      </div>
    </section>
  ),
});

const Diferenciais013 = dynamic(() => import("@/components/Diferenciais013"), {
  loading: () => (
    <section className="py-16 md:py-20 bg-white">
      <div className="max-w-7xl mx-auto px-6 md:px-10">
        <div className="h-56 animate-pulse bg-neutral013soft rounded-lg" />
      </div>
    </section>
  ),
});

const Descubra013 = dynamic(() => import("@/components/Descubra013"), {
  loading: () => (
    <section className="py-16 md:py-20 bg-white">
      <div className="max-w-7xl mx-auto px-6 md:px-10">
        <div className="h-64 animate-pulse bg-neutral013soft rounded-lg" />
      </div>
    </section>
  ),
});

const Depoimentos013 = dynamic(() => import("@/components/Depoimentos013"), {
  loading: () => (
    <section className="py-16 md:py-20 bg-neutral013soft">
      <div className="max-w-6xl mx-auto px-6 md:px-10">
        <div className="h-48 animate-pulse bg-white/50 rounded-lg" />
      </div>
    </section>
  ),
});

const MaisQueUmPortal = dynamic(() => import("@/components/MaisQueUmPortal"), {
  loading: () => (
    <section className="py-28 bg-gradient-to-b from-[#001A29] to-[#001F33]">
      <div className="max-w-4xl mx-auto px-6">
        <div className="h-64 animate-pulse bg-white/5 rounded-lg" />
      </div>
    </section>
  ),
});

const FAQ013 = dynamic(() => import("@/components/FAQ013"), {
  loading: () => (
    <section className="py-16 md:py-20 bg-white">
      <div className="max-w-7xl mx-auto px-6 md:px-10">
        <div className="h-96 animate-pulse bg-neutral013soft rounded-lg" />
      </div>
    </section>
  ),
});



export const metadata: Metadata = {

  title: "Busca Imóveis 013 — A inteligência imobiliária da Baixada Santista",

  description: "A plataforma premium de imóveis da Baixada Santista. Encontre, anuncie e viva sua melhor experiência imobiliária com tecnologia, confiança e design.",

  alternates: {

    canonical: "/",

  },

  openGraph: {

    title: "Busca Imóveis 013 — A inteligência imobiliária da Baixada Santista",

    description: "A plataforma premium de imóveis da Baixada Santista. Encontre, anuncie e viva sua melhor experiência imobiliária.",

    url: "https://buscaimoveis013.com.br",

    type: "website",

  },

};



export default function HomePage() {

  return (

    <main className="overflow-visible w-full max-w-full" style={{ overflowX: 'hidden', overflowY: 'visible', height: 'auto' }}>

      <HeroHome />

      {/* BLOCO UNIFICADO — INTRO EDITORIAL + BUSCA IA */}
      <BuscaInteligenteUnificada />

      {/* BLOCO 2 — CIDADES */}

      <CityGrid013 />



      {/* BLOCO 4 — IMÓVEIS DESTAQUE */}

      <FeaturedPropertiesSection />

      {/* Recomendação contextual Fase 1: não na home inicial (UX); ver /imoveis e detalhe do imóvel. */}

      {/* BLOCO 5 — ANUNCIANTES */}

      <AnuncieNa013Section />



      {/* BLOCO 6 — DIFERENCIAIS */}

      <Diferenciais013 />



      {/* BLOCO 8/12 — DESCUBRA O LITORAL */}

      <Descubra013 />



      {/* BLOCO 9/12 — DEPOIMENTOS */}

      <Depoimentos013 />



      {/* BLOCO 10/12 — MAIS QUE UM PORTAL */}

      <MaisQueUmPortal />


      {/* BLOCO 12/12 — FAQ */}

      <FAQ013 />

    </main>

  );

}

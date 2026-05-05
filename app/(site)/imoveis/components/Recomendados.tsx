// app/(site)/imoveis/components/Recomendados.tsx
"use client";

import { useMemo, useState, useEffect } from "react";
import { motion } from "framer-motion";
import { MapPin } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import type { Imovel } from "@/data/imoveis-demo-expanded";
import { generateRecommendations } from "@/lib/recommendationEngine";
import DemoCoverBadge from "./DemoCoverBadge";
import PropertyRecencyBadge from "./PropertyRecencyBadge";

function RecommendedCardImage({ src, alt }: { src: string; alt: string }) {
  const [imgSrc, setImgSrc] = useState(src);
  return (
    <Image
      src={imgSrc}
      alt={alt}
      fill
      loading="lazy"
      placeholder="empty"
      className="object-cover object-center group-hover:scale-110 transition-transform duration-500"
      unoptimized={imgSrc.startsWith("/img/") || imgSrc.startsWith("data:")}
      sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
      onError={() => setImgSrc("/placeholder-imovel.jpg")}
    />
  );
}

interface RecomendadosProps {
  imovelAtual: Imovel;
}

export default function Recomendados({ imovelAtual }: RecomendadosProps) {
  const [todosImoveis, setTodosImoveis] = useState<Imovel[]>([]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/imoveis?limit=400", { credentials: "include" });
        const data = await res.json();
        if (!cancelled && data.success && Array.isArray(data.results)) {
          setTodosImoveis(data.results as Imovel[]);
        }
      } catch {
        if (!cancelled) setTodosImoveis([]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const recomendados = useMemo(() => {
    if (todosImoveis.length === 0) return [];
    return generateRecommendations(
      todosImoveis,
      imovelAtual.id,
      imovelAtual.cidade,
      imovelAtual.tipo,
      6
    );
  }, [todosImoveis, imovelAtual]);

  if (recomendados.length === 0) {
    return null;
  }

  const badgeColors = {
    venda: "bg-green-500",
    locacao: "bg-blue-500",
    temporada: "bg-amber-500",
  };

  const badgeText = {
    venda: "Venda",
    locacao: "Aluguel",
    temporada: "Temporada",
  };

  return (
    <section className="w-full mt-8 sm:mt-10 pt-6 sm:pt-8 border-t border-gray-100">
      <div className="max-w-7xl mx-auto px-0 sm:px-0 md:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="space-y-4"
        >
          <div className="text-left sm:text-center space-y-1 mb-5 sm:mb-6">
            <p className="text-[11px] font-medium uppercase tracking-wider text-gray-500">Sugestões</p>
            <h3 className="text-base sm:text-lg md:text-xl font-medium text-gray-800">Imóveis semelhantes</h3>
            <p className="text-xs sm:text-sm text-gray-500 max-w-lg sm:mx-auto">
              Localização, tipo e o que você já viu aqui — de forma leve, sem cadastro.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 md:gap-5">
            {recomendados.map((imovel, index) => (
              <motion.div
                key={String(imovel.id)}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="flex"
              >
                <Link href={`/imoveis/${imovel.id}`} className="w-full flex">
                  <motion.div
                    whileHover={{ y: -2 }}
                    className="bg-white rounded-xl shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden flex flex-col border border-gray-100/90 w-full h-full"
                    style={{ minHeight: "100%" }}
                  >
                    <div className="relative w-full h-40 sm:h-44 overflow-hidden group flex-shrink-0">
                      <RecommendedCardImage src={imovel.capa} alt={imovel.titulo} />
                      <div
                        className={`absolute top-3 left-3 px-3 py-1.5 rounded-full text-xs font-bold text-white shadow-lg ${badgeColors[imovel.tipo_negocio as keyof typeof badgeColors]}`}
                      >
                        {badgeText[imovel.tipo_negocio as keyof typeof badgeText]}
                      </div>
                      {imovel.isDemo && <DemoCoverBadge className="absolute right-3 top-3 z-20" />}
                      <PropertyRecencyBadge createdAt={imovel.createdAt} updatedAt={imovel.updatedAt} />
                    </div>

                    <div className="p-5 flex flex-col flex-1" style={{ minHeight: "160px" }}>
                      <h3
                        className="font-semibold text-gray-900 mb-2 text-base leading-snug line-clamp-2"
                        style={{ minHeight: "3.5rem", maxHeight: "3.5rem" }}
                      >
                        {imovel.titulo}
                      </h3>
                      <p
                        className="text-sm text-gray-600 mb-4 font-medium flex items-center gap-1"
                        style={{ minHeight: "1.5rem" }}
                      >
                        <MapPin className="w-4 h-4 flex-shrink-0" />
                        <span className="truncate">
                          {imovel.cidade}
                          {imovel.bairro && ` • ${imovel.bairro}`}
                        </span>
                      </p>
                      <div className="mt-auto pt-3 border-t border-gray-100">
                        <p className="text-xl font-bold text-[#0E3A59]">{imovel.preco}</p>
                      </div>
                    </div>
                  </motion.div>
                </Link>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}

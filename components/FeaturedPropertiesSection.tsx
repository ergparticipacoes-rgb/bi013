"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { MapPin } from "lucide-react";
import { motion } from "framer-motion";
import type { Imovel } from "@/data/imoveis-demo-expanded";
import { IMAGE_CONFIG } from "@/lib/imageUtils";
import DemoCoverBadge from "@/app/(site)/imoveis/components/DemoCoverBadge";

function badgeClass(tipoNeg: string) {
  if (tipoNeg === "temporada") return "bg-amber-500";
  if (tipoNeg === "venda") return "bg-green-500";
  return "bg-blue-500";
}

function badgeLabel(tipoNeg: string) {
  if (tipoNeg === "temporada") return "Temporada";
  if (tipoNeg === "venda") return "Venda";
  return "Aluguel";
}

export default function FeaturedPropertiesSection() {
  const [items, setItems] = useState<Imovel[]>([]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/imoveis?limit=40", { credentials: "include" });
        const data = await res.json();
        if (!cancelled && data.success && Array.isArray(data.results) && data.results.length > 0) {
          const sorted = [...data.results].sort((a: Imovel, b: Imovel) => {
            const ad = a.destaque ? 1 : 0;
            const bd = b.destaque ? 1 : 0;
            return bd - ad;
          });
          setItems(sorted.slice(0, 4));
          return;
        }
      } catch {
        /* silencioso */
      }
      if (!cancelled) {
        setItems([]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const hasItems = items.length > 0;

  return (
    <motion.section
      initial={{ opacity: 0, y: 40, x: -30 }}
      whileInView={{ opacity: 1, y: 0, x: 0 }}
      transition={{
        duration: 0.9,
        ease: [0.16, 1, 0.3, 1],
      }}
      viewport={{ once: true, amount: 0.2 }}
      className={[
        hasItems
          ? "py-16 md:py-20 bg-white transition-colors duration-500 ease-in-out"
          : "py-8 md:py-10 bg-white transition-colors duration-500 ease-in-out",
        !hasItems ? "max-md:hidden" : "",
      ]
        .filter(Boolean)
        .join(" ")}
      aria-labelledby="destaques-titulo"
      style={{ willChange: "transform, opacity" }}
    >
      <div className="max-w-7xl mx-auto px-6 md:px-10 text-center">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.25, 0.1, 0.25, 1] }}
          id="destaques-titulo"
          className={
            hasItems
              ? "text-3xl md:text-5xl font-extrabold text-center text-gray-900 mb-3 leading-tight"
              : "text-2xl sm:text-3xl md:text-4xl font-extrabold text-center text-gray-900 mb-2 leading-tight"
          }
          style={{ willChange: "transform, opacity" }}
        >
          Imóveis selecionados com destaque
        </motion.h2>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1, ease: [0.25, 0.1, 0.25, 1] }}
          className={
            hasItems
              ? "text-lg md:text-xl text-gray-700 text-center max-w-2xl mx-auto leading-relaxed mb-6 md:mb-12"
              : "text-base md:text-lg text-gray-600 text-center max-w-2xl mx-auto leading-relaxed mb-3 md:mb-4"
          }
          style={{ willChange: "transform, opacity" }}
        >
          Encontre o seu agora
        </motion.p>
        {!hasItems ? (
          <p className="text-center text-gray-500 text-sm md:text-base mb-4 max-w-lg mx-auto">
            Nenhum imóvel publicado no momento. Assim que houver anúncios aprovados, eles aparecerão aqui.
          </p>
        ) : null}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
          {items.map((imovel, index) => {
            const imageUrl =
              imovel.capa ||
              (imovel.imagens?.[0] as string) ||
              "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800&q=80&fit=crop";

            return (
              <motion.div
                key={String(imovel.id)}
                initial={{ opacity: 0, scale: 0.98 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{
                  delay: index * 0.1,
                  duration: 0.7,
                  ease: [0.16, 1, 0.3, 1],
                }}
                viewport={{ once: true, amount: 0.2 }}
                style={{ willChange: "transform, opacity" }}
              >
                <Link
                  href={`/imoveis/${imovel.id}`}
                  className="group bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 border border-gray-200/60 hover:border-accent-500/80 hover:-translate-y-1 hover:scale-[1.02] focus:outline-none focus:ring-2 focus:ring-accent-500 focus:ring-offset-2 block"
                  aria-label={`Ver detalhes de ${imovel.titulo} em ${imovel.cidade}`}
                >
                  <div className="relative w-full h-56 md:h-64 overflow-hidden">
                    <Image
                      src={imageUrl}
                      alt={`${imovel.titulo} em ${imovel.cidade}`}
                      fill
                      className="object-cover group-hover:scale-110 transition-transform duration-500 ease-out"
                      quality={IMAGE_CONFIG.card.quality}
                      loading={index < 4 ? "eager" : IMAGE_CONFIG.card.loading}
                      priority={index < 4}
                      placeholder={IMAGE_CONFIG.card.placeholder}
                      blurDataURL={IMAGE_CONFIG.card.blurDataURL}
                      sizes={IMAGE_CONFIG.card.sizes}
                      unoptimized={
                        imageUrl.startsWith("/img/") ||
                        imageUrl.startsWith("data:") ||
                        imageUrl.startsWith("https://via.placeholder.com")
                      }
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/50 to-transparent opacity-85 group-hover:opacity-75 transition-opacity duration-300" />

                    <div
                      className={`absolute top-4 left-4 px-3 py-1 rounded-full text-xs font-bold shadow-lg text-white ${badgeClass(
                        imovel.tipo_negocio
                      )}`}
                    >
                      {badgeLabel(imovel.tipo_negocio)}
                    </div>

                    {imovel.destaque && (
                      <div className="absolute top-4 right-4 z-10 px-3 py-1 bg-gradient-to-r from-amber-500 to-amber-600 text-white rounded-full text-xs font-bold shadow-lg">
                        Destaque
                      </div>
                    )}
                    {imovel.isDemo && (
                      <DemoCoverBadge
                        className={
                          imovel.destaque
                            ? "!top-14 !right-4 z-20"
                            : "!top-4 !right-4 z-20"
                        }
                      />
                    )}
                    <div className="absolute bottom-4 left-4 right-4 text-left">
                      <h3 className="text-lg md:text-xl font-semibold text-white mb-2 drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)] line-clamp-2">
                        {imovel.titulo}
                      </h3>
                      <p className="text-white text-sm flex items-center gap-1.5">
                        <MapPin size={16} className="text-white" aria-hidden="true" />
                        {imovel.cidade}
                      </p>
                    </div>
                  </div>
                  <div className="p-5 md:p-6 text-left bg-white">
                    <p className="text-gray-900 font-bold text-xl md:text-2xl">{imovel.preco}</p>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
        <div className={hasItems ? "mt-12 md:mt-16" : "mt-5 md:mt-6"}>
          <Link
            href="/imoveis"
            className="inline-block px-8 md:px-10 py-3 md:py-4 bg-accent text-white font-extrabold text-base md:text-lg rounded-lg shadow-lg hover:bg-primary hover:shadow-xl hover:scale-105 transition-all duration-300 focus:outline-none focus:ring-4 focus:ring-accent-500/50"
            style={{ fontWeight: 900, textShadow: "none", WebkitFontSmoothing: "antialiased" }}
            aria-label="Ver todos os imóveis disponíveis"
          >
            Ver todos os imóveis →
          </Link>
        </div>
      </div>
    </motion.section>
  );
}

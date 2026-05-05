"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { MapPin } from "lucide-react";
import type { Imovel } from "@/data/imoveis-demo-expanded";
import { loadRecommendationHistory } from "@/lib/recommendation-history";
import { rankForListingRegion } from "@/lib/recommendation-score";
import DemoCoverBadge from "./DemoCoverBadge";
import PropertyRecencyBadge from "./PropertyRecencyBadge";

function RegionCardImage({ src, alt }: { src: string; alt: string }) {
  const [imgSrc, setImgSrc] = useState(src);
  return (
    <Image
      src={imgSrc}
      alt={alt}
      fill
      loading="lazy"
      placeholder="empty"
      className="object-cover object-center hover:scale-105 transition-transform duration-500"
      unoptimized={imgSrc.startsWith("/img/") || imgSrc.startsWith("data:")}
      sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
      onError={() => setImgSrc("/placeholder-imovel.jpg")}
    />
  );
}

type Props = {
  cidade: string;
  tipo: string;
  negocio: string;
  /** Usado só para título contextual (discreto). */
  query?: string;
};

export default function MaisOpcoesNessaRegiao({ cidade, tipo, negocio, query = "" }: Props) {
  const [lista, setLista] = useState<Imovel[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (cidade === "todas") {
      setLista([]);
      setReady(true);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/imoveis?limit=400", { credentials: "include" });
        const data = await res.json();
        if (!cancelled && data.success && Array.isArray(data.results)) {
          setLista(data.results as Imovel[]);
        }
      } catch {
        if (!cancelled) setLista([]);
      } finally {
        if (!cancelled) setReady(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [cidade]);

  const itens = useMemo(() => {
    if (!ready || cidade === "todas" || lista.length === 0) return [];
    const history = loadRecommendationHistory();
    return rankForListingRegion(lista, history, { cidade, tipo, negocio }, 6);
  }, [lista, ready, cidade, tipo, negocio]);

  if (cidade === "todas" || !ready || itens.length === 0) return null;

  const tituloDiscreto =
    query.trim().length >= 2
      ? "Mais opções parecidas com sua busca"
      : "Imóveis alinhados ao que você procura";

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
    <section className="w-full mt-10 sm:mt-12 pt-6 sm:pt-8 border-t border-gray-100 bg-gray-50/40 -mx-6 px-6 sm:mx-0 sm:px-0 sm:bg-transparent">
      <div className="max-w-7xl mx-auto">
        <p className="text-[11px] font-medium uppercase tracking-wider text-gray-500 mb-1">Sugestões</p>
        <h3 className="text-base sm:text-lg font-medium text-gray-800 mb-1">{tituloDiscreto}</h3>
        <p className="text-xs text-gray-500 mb-4 sm:mb-5 max-w-2xl">
          Com base nos filtros e no que você explorou neste aparelho — sem cadastro.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 md:gap-5">
          {itens.map((imovel, index) => (
            <motion.div
              key={String(imovel.id)}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.05 }}
            >
              <Link href={`/imoveis/${imovel.id}`} className="w-full flex">
                <article className="bg-white rounded-xl shadow-sm hover:shadow-md border border-gray-100/90 overflow-hidden flex flex-col w-full h-full transition-shadow">
                  <div className="relative w-full h-36 sm:h-40 overflow-hidden">
                    <RegionCardImage src={imovel.capa} alt={imovel.titulo} />
                    <div
                      className={`absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-bold text-white ${badgeColors[imovel.tipo_negocio]}`}
                    >
                      {badgeText[imovel.tipo_negocio]}
                    </div>
                    {imovel.isDemo && <DemoCoverBadge className="absolute right-3 top-3 z-20" />}
                    <PropertyRecencyBadge createdAt={imovel.createdAt} updatedAt={imovel.updatedAt} />
                  </div>
                  <div className="p-4 flex flex-col flex-1">
                    <h4 className="font-semibold text-gray-900 line-clamp-2 text-base mb-2">{imovel.titulo}</h4>
                    <p className="text-sm text-gray-600 flex items-center gap-1 mb-3">
                      <MapPin className="w-4 h-4 flex-shrink-0" />
                      <span className="truncate">
                        {imovel.cidade}
                        {imovel.bairro && ` • ${imovel.bairro}`}
                      </span>
                    </p>
                    <p className="mt-auto text-lg font-bold text-[#0E3A59]">{imovel.preco}</p>
                  </div>
                </article>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

// app/(site)/imoveis/components/PropertyCard.tsx
"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { useState } from "react";
import { Imovel } from "@/data/imoveis-demo-expanded";
import PropertyIcons from "./PropertyIcons";
import DemoCoverBadge from "./DemoCoverBadge";
import PropertyRecencyBadge from "./PropertyRecencyBadge";

interface PropertyCardProps {
  imovel: Imovel;
  index?: number;
}

export default function PropertyCard({ imovel, index = 0 }: PropertyCardProps) {
  const [coverSrc, setCoverSrc] = useState(imovel.capa);
  const badgeColors = {
    venda: "bg-green-500",
    locacao: "bg-blue-500",
    temporada: "bg-amber-500"
  };

  const badgeText = {
    venda: "Venda",
    locacao: "Aluguel",
    temporada: "Temporada"
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      whileHover={{ y: -8, rotateY: 2 }}
      className="group perspective-1000"
    >
      <Link href={`/imoveis/${imovel.id}`}>
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-2xl transition-all duration-300 h-full flex flex-col transform-gpu">
          {/* Imagem de Capa */}
          <div className="relative w-full h-64 overflow-hidden">
            <Image
              src={coverSrc}
              alt={imovel.titulo}
              fill
              className="object-cover group-hover:scale-110 transition-transform duration-500"
              unoptimized={
                coverSrc.startsWith("/img/") ||
                coverSrc.startsWith("data:") ||
                coverSrc.startsWith("https://via.placeholder.com")
              }
              loading="lazy"
              placeholder="empty"
              onError={() => setCoverSrc("/placeholder-imovel.jpg")}
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            />
            {/* Badges topo */}
            <div className="absolute left-3 top-3 z-20 flex max-w-[calc(100%-5rem)] flex-col gap-1.5">
              <div className={`w-fit px-3 py-1 rounded-full text-xs font-bold text-white ${badgeColors[imovel.tipo_negocio]}`}>
                {badgeText[imovel.tipo_negocio]}
              </div>
              {imovel.destaque ? (
                <span className="inline-flex w-fit items-center gap-0.5 rounded-full bg-amber-500/95 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-white shadow-sm">
                  <span aria-hidden>⭐</span> Destaque
                </span>
              ) : null}
            </div>
            {imovel.isDemo && <DemoCoverBadge className="absolute right-3 top-3 z-20" />}
            <PropertyRecencyBadge createdAt={imovel.createdAt} updatedAt={imovel.updatedAt} />
            {/* Overlay no hover */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          </div>

          {/* Conteúdo */}
          <div className="p-5 flex-1 flex flex-col">
            <h3 className="text-lg font-bold text-gray-900 mb-2 line-clamp-2 group-hover:text-[#0E3A59] transition-colors">
              {imovel.titulo}
            </h3>
            
            <p className="text-sm text-gray-600 mb-3 flex items-center gap-1">
              <span>{imovel.cidade}</span>
              {imovel.bairro && (
                <>
                  <span>•</span>
                  <span>{imovel.bairro}</span>
                </>
              )}
            </p>

            {/* Ícones */}
            <PropertyIcons
              dormitorios={imovel.dormitorios}
              banheiros={imovel.banheiros}
              vagas={imovel.vagas}
              area={imovel.area}
              className="mb-4"
            />

            {/* Preço */}
            <div className="mt-auto pt-4 border-t border-gray-200">
              <p className="text-xl font-bold text-[#0E3A59]">
                {imovel.preco}
              </p>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}


"use client";

import { motion } from "framer-motion";
import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { MapPin, Bed, Bath, Car, TrendingUp, Home } from "lucide-react";
import { IMAGE_CONFIG } from "@/lib/imageUtils";

export interface Property {
  id: string | number;
  title: string;
  city: string;
  price: string;
  image: string;
  slug?: string;
  bairro?: string;
  dormitorios?: number;
  banheiros?: number;
  vagas?: number;
  area?: number;
  finalidade?: "venda" | "aluguel" | "temporada";
  isDemo?: boolean;
  isTrending?: boolean;
  valorDiaria?: number;
  minimoDiarias?: number;
}

export default function PropertyCard({ property }: { property: Property }) {
  // Validar e normalizar a URL da imagem
  const getValidImageSrc = (img: string | undefined | null): string => {
    const fallback = "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800&q=80&fit=crop";
    
    if (!img || typeof img !== 'string' || img.trim() === "") {
      if (typeof window !== 'undefined') {
        console.warn(`⚠️ PropertyCard [${property.id}]: Imagem vazia ou inválida`);
      }
      return fallback;
    }
    
    // Garantir que a URL seja válida
    const trimmed = img.trim();
    // Aceitar URLs http/https ou paths locais que começam com /
    if (trimmed.startsWith('http://') || trimmed.startsWith('https://') || trimmed.startsWith('/')) {
      // Log para debug em desenvolvimento
      if (typeof window !== 'undefined' && trimmed.startsWith('/img/')) {
        console.log(`✅ PropertyCard [${property.id}]: Imagem local = ${trimmed}`);
      }
      return trimmed;
    }
    
    if (typeof window !== 'undefined') {
      console.warn(`⚠️ PropertyCard [${property.id}]: Formato inválido = ${trimmed}`);
    }
    return fallback;
  };

  const [imageSrc, setImageSrc] = useState(() => {
    const validSrc = getValidImageSrc(property.image);
    // Garantir que sempre comece com uma URL válida
    return validSrc;
  });
  const [imageLoadError, setImageLoadError] = useState(false);

  // Função para formatar número com ponto como separador de milhares
  const formatNumber = (num: number | string): string => {
    if (typeof num === "string") {
      // Se já é string, tentar converter para número
      const numValue = parseFloat(num.replace(/[^\d]/g, ""));
      if (isNaN(numValue)) return num;
      return numValue.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    }
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  };

  const formatPrice = () => {
    if (property.finalidade === "temporada" && property.valorDiaria) {
      return `R$ ${formatNumber(property.valorDiaria)}/noite`;
    }
    if (property.finalidade === "aluguel") {
      const price = typeof property.price === "string" ? property.price : property.price;
      return `R$ ${formatNumber(price)}/mês`;
    }
    const price = typeof property.price === "string" ? property.price : property.price;
    return `R$ ${formatNumber(price)}`;
  };

  const getFinalidadeBadge = () => {
    if (property.finalidade === "temporada") {
      return { text: "Temporada", color: "bg-amber-500" };
    }
    if (property.finalidade === "venda") {
      return { text: "Venda", color: "bg-green-500" };
    }
    return { text: "Aluguel", color: "bg-blue-500" };
  };

  const finalidadeBadge = getFinalidadeBadge();
  const href = property.id ? `/imoveis/${property.id}` : "#";

  return (
    <motion.div
      whileHover={{ scale: 1.02, y: -4 }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
      className={`group relative border rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 bg-white border-gray-200/60 flex flex-col h-full ${
        property.isDemo ? "hover:shadow-amber-500/20" : ""
      }`}
    >
      {/* Badge Finalidade - sempre no canto superior esquerdo */}
      {property.finalidade && (
        <div className={`absolute top-3 left-3 z-10 px-3 py-1.5 ${finalidadeBadge.color} text-white rounded-full text-xs font-bold shadow-lg`}>
          {finalidadeBadge.text}
        </div>
      )}

      {/* Badge Tendência - canto superior direito quando aplicável */}
      {property.isTrending && (
        <div className="absolute top-3 right-3 z-10 px-3 py-1.5 bg-gradient-to-r from-amber-500 to-amber-600 text-white rounded-full text-xs font-bold shadow-xl flex items-center gap-1.5">
          <TrendingUp className="w-3.5 h-3.5" />
          <span>🔥 Tendência</span>
        </div>
      )}

      <Link href={href}>
        <div className="relative w-full h-56 md:h-64 overflow-hidden bg-gradient-to-br from-gray-200 to-gray-300">
          {imageLoadError ? (
            <div className="absolute inset-0 bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center">
              <Home className="w-12 h-12 text-gray-400" />
            </div>
          ) : (
            <Image
              src={imageSrc}
              alt={`${property.title} em ${property.city}`}
              fill
              className="object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
              quality={IMAGE_CONFIG.card.quality}
              loading={IMAGE_CONFIG.card.loading}
              placeholder={IMAGE_CONFIG.card.placeholder}
              blurDataURL={IMAGE_CONFIG.card.blurDataURL}
              sizes={IMAGE_CONFIG.card.sizes}
              unoptimized={imageSrc.startsWith('/img/')}
              onError={(e) => {
                console.error(`❌ Erro ao carregar imagem do card ${property.id} (${property.title}):`, imageSrc);
                console.error(`   URL completa: http://localhost:3000${imageSrc}`);
                console.error(`   Evento:`, e);
                if (!imageLoadError) {
                  setImageLoadError(true);
                  // Tentar fallback
                  const fallback = "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800&q=80&fit=crop";
                  if (imageSrc !== fallback) {
                    // Tentar novamente com fallback após um pequeno delay
                    setTimeout(() => {
                      setImageSrc(fallback);
                      setImageLoadError(false);
                    }, 100);
                  }
                }
              }}
              onLoad={() => {
                // Se a imagem carregou com sucesso, garantir que não está em estado de erro
                if (imageLoadError) {
                  setImageLoadError(false);
                }
              }}
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
        </div>
      </Link>

      <div className="p-5 md:p-6 flex flex-col flex-grow">
        <Link href={href}>
          <h3 className="font-bold text-lg md:text-xl text-gray-900 mb-2 leading-tight line-clamp-2 group-hover:text-accent-600 transition-colors duration-300 min-h-[3.5rem]">
            {property.title}
          </h3>
        </Link>

        <div className="flex items-center gap-2 text-sm text-gray-600 mb-3">
          <MapPin className="w-4 h-4 text-gray-400 flex-shrink-0" />
          <span className="truncate">{property.city}</span>
          {property.bairro && <span className="truncate">• {property.bairro}</span>}
        </div>

        {(property.dormitorios || property.banheiros || property.vagas) && (
          <div className="flex items-center gap-4 text-sm text-gray-500 mb-4 flex-wrap">
            {property.dormitorios && (
              <div className="flex items-center gap-1.5">
                <Bed className="w-4 h-4 text-gray-400" />
                <span>{property.dormitorios}</span>
              </div>
            )}
            {property.banheiros && (
              <div className="flex items-center gap-1.5">
                <Bath className="w-4 h-4 text-gray-400" />
                <span>{property.banheiros}</span>
              </div>
            )}
            {property.vagas && (
              <div className="flex items-center gap-1.5">
                <Car className="w-4 h-4 text-gray-400" />
                <span>{property.vagas}</span>
              </div>
            )}
            {property.area && (
              <span className="text-gray-500">{property.area}m²</span>
            )}
          </div>
        )}

        <div className="mb-5 mt-auto">
          <p className="text-2xl md:text-3xl font-bold text-gray-900 mb-1">
            {formatPrice()}
          </p>
          {property.finalidade === "temporada" && property.minimoDiarias && (
            <p className="text-sm font-medium text-gray-600">
              Mínimo de {property.minimoDiarias} diárias
            </p>
          )}
        </div>

        <Link
          href={href}
          className="inline-flex items-center justify-center w-full px-5 py-3.5 bg-gradient-to-r from-accent-500 to-accent-600 text-white font-bold rounded-lg hover:from-accent-600 hover:to-accent-700 transition-all duration-300 shadow-md hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] mt-auto"
          style={{ fontWeight: 700 }}
        >
          Ver detalhes →
        </Link>
      </div>
    </motion.div>
  );
}

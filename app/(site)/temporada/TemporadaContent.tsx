"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, Calendar } from "lucide-react";
import PropertyCard from "@/components/PropertyCard";
import type { Imovel } from "@/data/imoveis-demo-expanded";
import type { Property } from "@/components/PropertyCard";

export default function TemporadaContent() {
  const searchParams = useSearchParams();
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [selectedCidade, setSelectedCidade] = useState<string>("todas");
  const [temporadaProperties, setTemporadaProperties] = useState<Property[]>([]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/imoveis?limit=300", { credentials: "include" });
        const data = await res.json();
        if (!cancelled && data.success && Array.isArray(data.results)) {
          const t = (data.results as Imovel[]).filter((p) => p.tipo_negocio === "temporada");
          setTemporadaProperties(
            t.map((property) => ({
              id: property.id,
              title: property.titulo,
              city: property.cidade || "Não informado",
              price: property.preco || "0",
              image:
                property.imagens && property.imagens.length > 0
                  ? property.imagens[0]
                  : property.capa ||
                    "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800&q=80&fit=crop",
              slug: property.slug,
              bairro: property.bairro,
              dormitorios: property.dormitorios,
              banheiros: property.banheiros,
              vagas: property.vagas,
              area: property.area,
              finalidade: "temporada",
              isDemo: Boolean(property.isDemo),
              isTrending: false,
              valorDiaria: undefined,
              minimoDiarias: undefined,
            }))
          );
          return;
        }
      } catch {
        /* silencioso */
      }
      if (!cancelled) {
        setTemporadaProperties([]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const filteredProperties =
    selectedCidade === "todas"
      ? temporadaProperties
      : temporadaProperties.filter(
          (p) => p.city && p.city.toLowerCase() === selectedCidade.toLowerCase()
        );

  const cidades = [
    "todas",
    "Santos",
    "Guarujá",
    "Praia Grande",
    "São Vicente",
    "Itanhaém",
    "Peruíbe",
    "Bertioga",
    "Cubatão",
    "Mongaguá",
  ];

  useEffect(() => {
    const checkInParam = searchParams.get("checkin");
    const checkOutParam = searchParams.get("checkout");
    if (checkInParam) setCheckIn(checkInParam);
    if (checkOutParam) setCheckOut(checkOutParam);
  }, [searchParams]);

  return (
    <main className="min-h-screen bg-white transition-colors duration-500 ease-in-out">
      <section className="bg-gradient-to-b from-neutral013soft via-white to-neutral013bg py-16 md:py-20 border-b border-gray-200/50">
        <div className="max-w-7xl mx-auto px-6 md:px-10 lg:px-20">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.25, 0.1, 0.25, 1] }}
            className="text-center"
          >
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-playfair font-bold text-gray-900 mb-6 leading-tight">
              Encontre imóveis para temporada na Baixada Santista e Litoral Sul-SP
            </h1>
            <p className="text-lg md:text-xl text-gray-600 max-w-3xl mx-auto mb-10">
              Chalés, casas e apartamentos para suas férias com o padrão Busca Imóveis 013.
            </p>
            <div className="flex flex-col md:flex-row gap-4 justify-center items-center max-w-2xl mx-auto">
              <div className="w-full md:flex-1">
                <label className="block text-sm font-medium text-gray-700 mb-2 text-left">
                  Check-in
                </label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="date"
                    value={checkIn}
                    onChange={(e) => setCheckIn(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-accent-500 focus:border-accent-500"
                  />
                </div>
              </div>
              <div className="w-full md:flex-1">
                <label className="block text-sm font-medium text-gray-700 mb-2 text-left">
                  Check-out
                </label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="date"
                    value={checkOut}
                    onChange={(e) => setCheckOut(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-accent-500 focus:border-accent-500"
                  />
                </div>
              </div>
              <div className="w-full md:flex-1">
                <label className="block text-sm font-medium text-gray-700 mb-2 text-left">
                  Cidade
                </label>
                <select
                  value={selectedCidade}
                  onChange={(e) => setSelectedCidade(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-white focus:ring-2 focus:ring-accent-500 focus:border-accent-500"
                >
                  {cidades.map((cidade) => (
                    <option key={cidade} value={cidade}>
                      {cidade === "todas" ? "Todas as cidades" : cidade}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="py-16 md:py-24 px-6 md:px-10 lg:px-20 bg-gradient-to-b from-white to-neutral013soft">
        <div className="max-w-7xl mx-auto">
          <div className="mb-8">
            <h2 className="text-2xl md:text-3xl font-playfair font-semibold text-gray-900">
              {filteredProperties.length}{" "}
              {filteredProperties.length === 1 ? "imóvel encontrado" : "imóveis encontrados"}
            </h2>
          </div>
          <div className="grid gap-8 md:gap-10 md:grid-cols-2 lg:grid-cols-3 items-stretch">
            {filteredProperties.map((property, index) => (
              <motion.div
                key={String(property.id)}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{
                  delay: index * 0.05,
                  duration: 0.6,
                  ease: [0.25, 0.1, 0.25, 1],
                }}
                viewport={{ once: true, amount: 0.2 }}
              >
                <PropertyCard property={property} />
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-8 px-6 md:px-10 lg:px-20 bg-white">
        <div className="max-w-7xl mx-auto">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-gray-700 hover:text-primary-700 transition-colors duration-300 text-sm md:text-base font-medium"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Voltar para Home</span>
          </Link>
        </div>
      </section>
    </main>
  );
}

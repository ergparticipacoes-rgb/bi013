"use client";

// Arquivo legado mantido apenas como backup temporario.
import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Calendar } from "lucide-react";
import Image from "next/image";

export default function HeroHome() {
  const router = useRouter();
  const [finalidade, setFinalidade] = useState<"venda" | "aluguel" | "temporada" | null>(null);
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [cidade, setCidade] = useState("");
  const [tipoImovel, setTipoImovel] = useState("");
  const [faixaPreco, setFaixaPreco] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (finalidade === "temporada") {
      router.push(`/temporada?finalidade=temporada${cidade ? `&cidade=${cidade}` : ""}${checkIn ? `&checkin=${checkIn}` : ""}${checkOut ? `&checkout=${checkOut}` : ""}`);
    } else if (finalidade === "venda") {
      router.push(`/imoveis?finalidade=venda${cidade ? `&cidade=${cidade}` : ""}${tipoImovel ? `&tipo=${tipoImovel}` : ""}${faixaPreco ? `&preco=${faixaPreco}` : ""}`);
    } else if (finalidade === "aluguel") {
      router.push(`/imoveis?finalidade=aluguel${cidade ? `&cidade=${cidade}` : ""}${tipoImovel ? `&tipo=${tipoImovel}` : ""}${faixaPreco ? `&preco=${faixaPreco}` : ""}`);
    } else {
      router.push(`/imoveis${cidade ? `?cidade=${cidade}` : ""}`);
    }
  };

  return (
    <section
      className="relative w-full min-h-[85vh] md:min-h-[90vh] flex flex-col md:flex-row items-center justify-center md:justify-between text-center md:text-left overflow-hidden px-6 md:px-10 lg:px-16 py-16 md:py-20 lg:py-24 bg-neutral013dark transition-colors duration-500 ease-in-out"
      aria-label="Hero section - Busca Imóveis 013"
    >
      {/* Background Image */}
      <div className="absolute inset-0 z-0">
        <Image
          src="/images/hero-praia.webp"
          alt="Vista da Baixada Santista - Busca Imóveis 013"
          fill
          priority
          className="object-cover object-center brightness-75 dark:brightness-60"
          sizes="100vw"
          quality={85}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-neutral013dark/70 via-neutral013dark/40 to-transparent"></div>
      </div>

      {/* Conteúdo de texto */}
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ 
          duration: 0.8, 
          ease: [0.25, 0.1, 0.25, 1],
        }}
        className="relative z-10 flex flex-col justify-center items-center md:items-center md:justify-center md:w-1/2 md:pl-8 lg:pl-16 xl:pl-24 md:pr-4 text-center space-y-6"
        style={{ willChange: 'transform, opacity' }}
      >
        <h1 className="text-4xl sm:text-5xl md:text-6xl font-playfair font-bold text-white leading-tight tracking-tight drop-shadow-lg">
          Sinta a brisa da mudança.
        </h1>

        <p className="text-xl md:text-2xl text-white font-medium leading-relaxed mt-8 drop-shadow-lg">
          A experiência premium em imóveis da região 013
        </p>

        <div className="inline-block px-5 py-2 rounded-full bg-accent-500/15 backdrop-blur-sm border border-accent-400/40 mt-8">
          <p
            className="text-lg md:text-xl text-white font-semibold leading-relaxed"
            style={{
              textShadow: "0 2px 6px rgba(0,0,0,0.7), 0 1px 3px rgba(0,0,0,0.6)"
            }}
          >
            Encontre o imóvel ideal na Baixada Santista e Litoral Sul-SP
          </p>
        </div>

        <p
          className="italic text-white font-medium mt-8 text-lg md:text-xl"
          style={{
            textShadow: "0 2px 6px rgba(0,0,0,0.7), 0 1px 3px rgba(0,0,0,0.6)"
          }}
        >
          Busque com tecnologia. Viva com propósito.
        </p>
      </motion.div>

      {/* BLOCO DE BUSCA */}
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ 
          delay: 0.2, 
          duration: 0.8, 
          ease: [0.25, 0.1, 0.25, 1],
        }}
        className="hero-search-card relative z-10 mt-10 md:mt-0 md:w-1/2 bg-white/20 backdrop-blur-md rounded-2xl border border-accent-500/40 shadow-[0_6px_24px_rgba(0,0,0,0.35)] p-6 md:p-8 max-w-md mx-auto md:mx-0"
        style={{ willChange: 'transform, opacity' }}
      >
        <h3 
          className="text-white text-xl md:text-2xl font-bold mb-4 tracking-wide text-center" 
          style={{ 
            textShadow: "0 3px 8px rgba(0,0,0,0.8), 0 2px 4px rgba(0,0,0,0.7), 0 0 6px rgba(0,0,0,0.5)",
            fontWeight: 700,
            color: "#FFFFFF"
          }}
        >
          Encontre seu imóvel agora
        </h3>
        
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {/* Botões de Finalidade */}
          <div className="flex gap-2 mb-2">
            <button
              type="button"
              onClick={() => setFinalidade("venda")}
              className={`flex-1 py-2.5 px-4 rounded-lg font-bold text-sm md:text-base transition-all duration-300 ease-out ${
                finalidade === "venda"
                  ? "bg-accent-600 shadow-xl scale-105"
                  : "bg-white hover:bg-gray-50 shadow-xl border-2 border-gray-300"
              }`}
              style={{
                fontWeight: 700,
                backgroundColor: finalidade === "venda" ? "#B8955A" : "#FFFFFF",
                color: finalidade === "venda" ? "#FFFFFF" : "#111827",
                WebkitTextFillColor: finalidade === "venda" ? "#FFFFFF" : "#111827",
                textShadow: finalidade === "venda" ? "none" : "0 1px 2px rgba(0,0,0,0.15)"
              }}
            >
              <span style={{ color: finalidade === "venda" ? "#FFFFFF" : "#111827" }}>Comprar</span>
            </button>
            <button
              type="button"
              onClick={() => setFinalidade("aluguel")}
              className={`flex-1 py-2.5 px-4 rounded-lg font-bold text-sm md:text-base transition-all duration-300 ease-out ${
                finalidade === "aluguel"
                  ? "bg-accent-600 shadow-xl scale-105"
                  : "bg-white hover:bg-gray-50 shadow-xl border-2 border-gray-300"
              }`}
              style={{
                fontWeight: 700,
                backgroundColor: finalidade === "aluguel" ? "#B8955A" : "#FFFFFF",
                color: finalidade === "aluguel" ? "#FFFFFF" : "#111827",
                WebkitTextFillColor: finalidade === "aluguel" ? "#FFFFFF" : "#111827",
                textShadow: finalidade === "aluguel" ? "none" : "0 1px 2px rgba(0,0,0,0.15)"
              }}
            >
              <span style={{ color: finalidade === "aluguel" ? "#FFFFFF" : "#111827" }}>Alugar</span>
            </button>
            <button
              type="button"
              onClick={() => setFinalidade("temporada")}
              className={`flex-1 py-2.5 px-4 rounded-lg font-bold text-sm md:text-base transition-all duration-300 ease-out ${
                finalidade === "temporada"
                  ? "bg-accent-600 shadow-xl scale-105"
                  : "bg-white hover:bg-gray-50 shadow-xl border-2 border-gray-300"
              }`}
              style={{
                fontWeight: 700,
                backgroundColor: finalidade === "temporada" ? "#B8955A" : "#FFFFFF",
                color: finalidade === "temporada" ? "#FFFFFF" : "#111827",
                WebkitTextFillColor: finalidade === "temporada" ? "#FFFFFF" : "#111827",
                textShadow: finalidade === "temporada" ? "none" : "0 1px 2px rgba(0,0,0,0.15)"
              }}
            >
              <span style={{ color: finalidade === "temporada" ? "#FFFFFF" : "#111827" }}>Temporada</span>
            </button>
          </div>

          {/* Campos de Check-in/Check-out (apenas para Temporada) */}
          <AnimatePresence>
            {finalidade === "temporada" && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3, ease: "easeOut" }}
                className="grid grid-cols-2 gap-3 mb-2"
              >
                <div>
                  <label className="block text-xs font-medium text-white mb-1.5" style={{ textShadow: "0 1px 3px rgba(0,0,0,0.5)" }}>
                    Check-in
                  </label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="date"
                      value={checkIn}
                      onChange={(e) => setCheckIn(e.target.value)}
                      className="w-full pl-10 pr-3 py-2.5 rounded-lg bg-white text-gray-900 font-medium text-sm focus:outline-none focus:ring-2 focus:ring-accent-500"
                      min={new Date().toISOString().split('T')[0]}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-white mb-1.5" style={{ textShadow: "0 1px 3px rgba(0,0,0,0.5)" }}>
                    Check-out
                  </label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="date"
                      value={checkOut}
                      onChange={(e) => setCheckOut(e.target.value)}
                      min={checkIn || new Date().toISOString().split('T')[0]}
                      className="w-full pl-10 pr-3 py-2.5 rounded-lg bg-white text-gray-900 font-medium text-sm focus:outline-none focus:ring-2 focus:ring-accent-500"
                    />
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <select
            value={cidade}
            onChange={(e) => setCidade(e.target.value)}
            className="hero-select p-3 rounded-lg bg-white text-gray-900 font-bold text-base focus:outline-none focus:ring-2 focus:ring-accent-500 transition-all cursor-pointer"
            aria-label="Selecione a cidade"
            style={{ 
              color: "#111827 !important",
              fontWeight: 600,
              WebkitAppearance: 'none',
              MozAppearance: 'none',
              appearance: 'none',
              WebkitTextFillColor: '#111827'
            }}
          >
            <option value="" style={{ color: "#6B7280", fontWeight: 600, backgroundColor: "#FFFFFF" }}>Selecione a cidade</option>
            <option value="santos" style={{ color: "#111827", fontWeight: 600, backgroundColor: "#FFFFFF" }}>Santos</option>
            <option value="sao-vicente" style={{ color: "#111827", fontWeight: 600, backgroundColor: "#FFFFFF" }}>São Vicente</option>
            <option value="guaruja" style={{ color: "#111827", fontWeight: 600, backgroundColor: "#FFFFFF" }}>Guarujá</option>
            <option value="praia-grande" style={{ color: "#111827", fontWeight: 600, backgroundColor: "#FFFFFF" }}>Praia Grande</option>
            <option value="mongagua" style={{ color: "#111827", fontWeight: 600, backgroundColor: "#FFFFFF" }}>Mongaguá</option>
            <option value="itanhaem" style={{ color: "#111827", fontWeight: 600, backgroundColor: "#FFFFFF" }}>Itanhaém</option>
            <option value="peruibe" style={{ color: "#111827", fontWeight: 600, backgroundColor: "#FFFFFF" }}>Peruíbe</option>
            <option value="bertioga" style={{ color: "#111827", fontWeight: 600, backgroundColor: "#FFFFFF" }}>Bertioga</option>
            <option value="cubatao" style={{ color: "#111827", fontWeight: 600, backgroundColor: "#FFFFFF" }}>Cubatão</option>
          </select>
          
          {finalidade !== "temporada" && (
            <>
              <select 
                value={tipoImovel}
                onChange={(e) => setTipoImovel(e.target.value)}
                className="hero-select p-3 rounded-lg bg-white text-gray-900 font-bold text-base focus:outline-none focus:ring-2 focus:ring-accent-500 transition-all cursor-pointer"
                aria-label="Selecione o tipo de imóvel"
                style={{ 
                  color: "#111827 !important",
                  fontWeight: 600,
                  WebkitAppearance: 'none',
                  MozAppearance: 'none',
                  appearance: 'none',
                  WebkitTextFillColor: '#111827'
                }}
              >
                <option value="" style={{ color: "#6B7280", fontWeight: 600, backgroundColor: "#FFFFFF" }}>Tipo de imóvel</option>
                <option value="casa" style={{ color: "#111827", fontWeight: 600, backgroundColor: "#FFFFFF" }}>Casa</option>
                <option value="apartamento" style={{ color: "#111827", fontWeight: 600, backgroundColor: "#FFFFFF" }}>Apartamento</option>
                <option value="cobertura" style={{ color: "#111827", fontWeight: 600, backgroundColor: "#FFFFFF" }}>Cobertura</option>
                <option value="terreno" style={{ color: "#111827", fontWeight: 600, backgroundColor: "#FFFFFF" }}>Terreno</option>
              </select>
              
              <select 
                value={faixaPreco}
                onChange={(e) => setFaixaPreco(e.target.value)}
                className="hero-select p-3 rounded-lg bg-white text-gray-900 font-bold text-base focus:outline-none focus:ring-2 focus:ring-accent-500 transition-all cursor-pointer"
                aria-label="Selecione a faixa de preço"
                style={{ 
                  color: "#111827 !important",
                  fontWeight: 600,
                  WebkitAppearance: 'none',
                  MozAppearance: 'none',
                  appearance: 'none',
                  WebkitTextFillColor: '#111827'
                }}
              >
                <option value="" style={{ color: "#6B7280", fontWeight: 600, backgroundColor: "#FFFFFF" }}>Faixa de preço</option>
                <option value="ate-300" style={{ color: "#111827", fontWeight: 600, backgroundColor: "#FFFFFF" }}>Até R$ 300.000</option>
                <option value="300-800" style={{ color: "#111827", fontWeight: 600, backgroundColor: "#FFFFFF" }}>R$ 300.000 a R$ 800.000</option>
                <option value="acima-800" style={{ color: "#111827", fontWeight: 600, backgroundColor: "#FFFFFF" }}>Acima de R$ 800.000</option>
              </select>
            </>
          )}
          
          <button
            type="submit"
            className="mt-2 bg-accent-500 text-white font-extrabold py-3 px-6 rounded-lg shadow-lg hover:bg-accent-600 hover:shadow-xl hover:scale-[1.03] transition-all duration-300 ease-out focus:outline-none focus:ring-4 focus:ring-accent-500/50"
            style={{ 
              fontWeight: 900, 
              textShadow: 'none', 
              WebkitFontSmoothing: 'antialiased',
              color: "#FFFFFF"
            }}
            aria-label="Buscar imóveis na Baixada Santista"
          >
            Buscar Imóveis
          </button>
        </form>
      </motion.div>
    </section>
  );
}


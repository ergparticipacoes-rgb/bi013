"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Search, Home } from "lucide-react";

type Finalidade = "venda" | "locacao" | "temporada" | "";

interface EncontreSeuImovelFilters {
  finalidade: Finalidade;
  cidade: string;
  tipo: string;
  faixaValor: string;
}


const CIDADES = [
  "Santos",
  "São Vicente",
  "Praia Grande",
  "Guarujá",
  "Cubatão",
  "Mongaguá",
  "Itanhaém",
  "Peruíbe",
  "Bertioga",
];

const TIPOS_IMOVEL = [
  "Apartamento",
  "Casa",
  "Sobrado",
  "Cobertura",
  "Kitnet",
  "Terreno",
  "Comercial",
];

// Faixas de valor baseadas na finalidade
const FAIXAS_VENDA = [
  "Até 300 mil",
  "300 mil - 600 mil",
  "600 mil - 1 milhão",
  "Acima de 1 milhão",
];

const FAIXAS_LOCACAO = [
  "Até 2 mil",
  "2 mil - 4 mil",
  "4 mil - 8 mil",
  "Acima de 8 mil",
];

const FAIXAS_TEMPORADA = [
  "Até 300/dia",
  "300/dia - 600/dia",
  "600/dia - 1000/dia",
  "Acima de 1000/dia",
];


export default function EncontreSeuImovel() {
  const router = useRouter();
  const [filters, setFilters] = useState<EncontreSeuImovelFilters>({
    finalidade: "venda", // Inicia com "venda" mas pode ficar vazio
    cidade: "",
    tipo: "",
    faixaValor: "",
  });

  // Removido: não precisamos mais de results, isLoading e hasSearched
  // pois sempre redirecionaremos para /imoveis

  const handleFinalidadeChange = (finalidade: Finalidade | "") => {
    setFilters((prev) => ({
      ...prev,
      finalidade: finalidade || "",
      faixaValor: "", // Reset faixa de valor ao mudar finalidade
    }));
  };

  const getFaixasValor = () => {
    if (!filters.finalidade) return [];
    switch (filters.finalidade) {
      case "venda":
        return FAIXAS_VENDA;
      case "locacao":
        return FAIXAS_LOCACAO;
      case "temporada":
        return FAIXAS_TEMPORADA;
      default:
        return [];
    }
  };

  const handleBuscar = () => {
    // Construir query params com os filtros preenchidos
    const params = new URLSearchParams();

    if (filters.cidade && filters.cidade !== "") {
      params.append("cidade", filters.cidade);
    }
    if (filters.tipo && filters.tipo !== "") {
      params.append("tipo", filters.tipo);
    }
    if (filters.finalidade) {
      params.append("finalidade", filters.finalidade);
    }
    if (filters.faixaValor && filters.faixaValor !== "") {
      params.append("faixa", filters.faixaValor);
    }

    // Redirecionar para /imoveis com os filtros na query string
    const queryString = params.toString();
    router.push(`/imoveis${queryString ? `?${queryString}` : ""}`);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0, 0, 0.58, 1] }}
      className="w-full"
    >
      <div className="bg-[#001F33]/70 backdrop-blur-xl border border-white/10 p-4 sm:p-5 rounded-2xl shadow-2xl transition-all duration-300">
        {/* Título - Centralizado */}
        <div className="flex items-center justify-center gap-2 mb-4">
          <Home className="w-5 h-5 text-[#D9B98E]" strokeWidth={1.5} />
          <h3 className="text-lg sm:text-xl font-semibold text-white text-center">
            Encontre seu imóvel
          </h3>
        </div>

        {/* Formulário */}
        <div className="grid grid-cols-1 gap-2">
          {/* 1. Finalidade */}
          <div className="flex flex-col gap-1.5 text-sm sm:text-base text-white/95">
            <label className="font-medium text-xs sm:text-sm">Selecione</label>
            <div className="flex flex-row gap-1.5">
              <button
                type="button"
                onClick={() => handleFinalidadeChange(filters.finalidade === "venda" ? "" : "venda")}
                className={`flex-1 px-3 py-1.5 rounded-lg font-medium transition-all duration-300 ease-[0.25,0.1,0.25,1] text-sm sm:text-base ${
                  filters.finalidade === "venda"
                    ? "bg-[#001F33] text-white shadow-md hover:shadow-lg hover:bg-[#001F33]/90 hover:ring-2 hover:ring-[#D9B98E]/40"
                    : "bg-white/10 text-white/80 hover:bg-white/20 hover:text-white border border-white/10 hover:border-[#D9B98E]/30"
                }`}
              >
                Venda
              </button>
              <button
                type="button"
                onClick={() => handleFinalidadeChange(filters.finalidade === "locacao" ? "" : "locacao")}
                className={`flex-1 px-3 py-1.5 rounded-lg font-medium transition-all duration-300 ease-[0.25,0.1,0.25,1] text-sm sm:text-base ${
                  filters.finalidade === "locacao"
                    ? "bg-[#001F33] text-white shadow-md hover:shadow-lg hover:bg-[#001F33]/90 hover:ring-2 hover:ring-[#D9B98E]/40"
                    : "bg-white/10 text-white/80 hover:bg-white/20 hover:text-white border border-white/10 hover:border-[#D9B98E]/30"
                }`}
              >
                Locação
              </button>
              <button
                type="button"
                onClick={() => handleFinalidadeChange(filters.finalidade === "temporada" ? "" : "temporada")}
                className={`flex-1 px-3 py-1.5 rounded-lg font-medium transition-all duration-300 ease-[0.25,0.1,0.25,1] text-sm sm:text-base ${
                  filters.finalidade === "temporada"
                    ? "bg-[#001F33] text-white shadow-md hover:shadow-lg hover:bg-[#001F33]/90 hover:ring-2 hover:ring-[#D9B98E]/40"
                    : "bg-white/10 text-white/80 hover:bg-white/20 hover:text-white border border-white/10 hover:border-[#D9B98E]/30"
                }`}
              >
                Temporada
              </button>
            </div>
          </div>

          {/* 2. Cidade */}
          <div className="flex flex-col gap-1.5 text-sm sm:text-base text-white/95">
            <label className="font-medium text-xs sm:text-sm">Cidade</label>
            <select
              value={filters.cidade}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, cidade: e.target.value }))
              }
              className="w-full h-10 sm:h-11 px-3 py-2 rounded-lg bg-white/20 backdrop-blur-sm border border-white/20 text-white text-sm placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-[#D9B98E]/50 focus:border-[#D9B98E] focus:bg-white/25 transition-all hover:bg-white/25 hover:border-[#D9B98E]/40"
            >
              <option value="" className="bg-[#001F33] text-white">
                Selecione...
              </option>
              {CIDADES.map((cidade) => (
                <option
                  key={cidade}
                  value={cidade}
                  className="bg-[#001F33] text-white"
                >
                  {cidade}
                </option>
              ))}
            </select>
          </div>

          {/* 3. Tipo de Imóvel */}
          <div className="flex flex-col gap-1.5 text-sm sm:text-base text-white/95">
            <label className="font-medium text-xs sm:text-sm">Tipo de imóvel</label>
            <select
              value={filters.tipo}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, tipo: e.target.value }))
              }
              className="w-full h-10 sm:h-11 px-3 py-2 rounded-lg bg-white/20 backdrop-blur-sm border border-white/20 text-white text-sm placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-[#D9B98E]/50 focus:border-[#D9B98E] focus:bg-white/25 transition-all hover:bg-white/25 hover:border-[#D9B98E]/40"
            >
              <option value="" className="bg-[#001F33] text-white">
                Selecione...
              </option>
              {TIPOS_IMOVEL.map((tipo) => (
                <option
                  key={tipo}
                  value={tipo}
                  className="bg-[#001F33] text-white"
                >
                  {tipo}
                </option>
              ))}
            </select>
          </div>

          {/* 4. Faixa de Valor */}
          <div className="flex flex-col gap-1.5 text-sm sm:text-base text-white/95">
            <label className="font-medium text-xs sm:text-sm">Faixa de valor</label>
            <select
              value={filters.faixaValor}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, faixaValor: e.target.value }))
              }
              disabled={!filters.finalidade}
              className="w-full h-10 sm:h-11 px-3 py-2 rounded-lg bg-white/20 backdrop-blur-sm border border-white/20 text-white text-sm placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-[#D9B98E]/50 focus:border-[#D9B98E] focus:bg-white/25 transition-all hover:bg-white/25 hover:border-[#D9B98E]/40 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <option value="" className="bg-[#001F33] text-white">
                {filters.finalidade ? "Selecione..." : "Selecione a finalidade"}
              </option>
              {getFaixasValor().map((faixa) => (
                <option
                  key={faixa}
                  value={faixa}
                  className="bg-[#001F33] text-white"
                >
                  {faixa}
                </option>
              ))}
            </select>
          </div>

          {/* 5. Botão CTA */}
          <div className="flex flex-col gap-1.5 mt-1">
            <motion.button
              type="button"
              onClick={handleBuscar}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="w-full h-10 sm:h-11 px-4 py-2 rounded-lg font-semibold text-sm text-white flex items-center justify-center gap-2 transition-all duration-300 ease-[0.25,0.1,0.25,1] bg-white hover:bg-[#D9B98E] text-[#001F33] hover:text-white shadow-md hover:shadow-lg hover:shadow-[#D9B98E]/40 cursor-pointer"
            >
              <Search className="w-4 h-4" />
              <span>Buscar Imóveis</span>
            </motion.button>
          </div>
        </div>
      </div>

    </motion.div>
  );
}

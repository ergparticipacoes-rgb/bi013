"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Calendar, ChevronDown } from "lucide-react";

interface PesquisaRapidaProps {
  onSuggestDetailed?: () => void;
  initialCidade?: string;
  initialTipo?: string;
  initialFinalidade?: string;
  initialFaixa?: string;
}

// Mapeamento de cidades do Hero para PesquisaRapida
const mapCidadeToSlug = (cidade: string): string => {
  const map: Record<string, string> = {
    "Santos": "santos",
    "São Vicente": "sao-vicente",
    "Praia Grande": "praia-grande",
    "Guarujá": "guaruja",
    "Cubatão": "cubatao",
    "Mongaguá": "mongagua",
    "Itanhaém": "itanhaem",
    "Peruíbe": "peruibe",
    "Bertioga": "bertioga",
  };
  return map[cidade] || "";
};

// Mapeamento de tipos do Hero para PesquisaRapida
const mapTipoToSlug = (tipo: string): string => {
  const map: Record<string, string> = {
    "Casa": "casa",
    "Apartamento": "apartamento",
    "Cobertura": "cobertura",
    "Terreno": "terreno",
    "Sobrado": "casa",
    "Kitnet": "apartamento",
    "Comercial": "casa",
  };
  return map[tipo] || "";
};

// Mapeamento de faixa de valor do Hero para PesquisaRapida
const mapFaixaToSlug = (faixa: string, finalidade: string): string => {
  if (finalidade === "venda" || finalidade === null) {
    // Faixas de venda do Hero: "Até 300 mil", "300 mil - 600 mil", "600 mil - 1 milhão", "Acima de 1 milhão"
    if (faixa.includes("Até 300") || faixa.includes("Até 300 mil")) return "ate-300";
    if (faixa.includes("300 mil - 600 mil")) return "300-800";
    if (faixa.includes("600 mil - 1 milhão") || faixa.includes("600 mil - 1 milhao")) return "800-1500";
    if (faixa.includes("Acima de 1 milhão") || faixa.includes("Acima de 1 milhao")) return "acima-1500";
  } else if (finalidade === "locacao" || finalidade === "aluguel") {
    // Faixas de locação do Hero: "Até 2 mil", "2 mil - 4 mil", "4 mil - 8 mil", "Acima de 8 mil"
    if (faixa.includes("Até 2") || faixa.includes("Até 2 mil")) return "ate-1500";
    if (faixa.includes("2 mil - 4 mil")) return "1500-3000";
    if (faixa.includes("4 mil - 8 mil")) return "3000-5000";
    if (faixa.includes("Acima de 8") || faixa.includes("Acima de 8 mil")) return "acima-10000";
  }
  return "";
};

export default function PesquisaRapida({ 
  onSuggestDetailed, 
  initialCidade, 
  initialTipo, 
  initialFinalidade, 
  initialFaixa 
}: PesquisaRapidaProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [finalidade, setFinalidade] = useState<"venda" | "aluguel" | "temporada" | null>("venda");
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [cidade, setCidade] = useState("");
  const [tipoImovel, setTipoImovel] = useState("");
  const [faixaPreco, setFaixaPreco] = useState("");

  // Ler query params e pré-preencher campos quando vier do Hero
  useEffect(() => {
    const cidadeParam = initialCidade || searchParams.get("cidade");
    const tipoParam = initialTipo || searchParams.get("tipo");
    const finalidadeParam = initialFinalidade || searchParams.get("finalidade");
    const faixaParam = initialFaixa || searchParams.get("faixa");

    if (finalidadeParam) {
      // Mapear "locacao" para "aluguel"
      if (finalidadeParam === "locacao") {
        setFinalidade("aluguel");
      } else if (finalidadeParam === "venda" || finalidadeParam === "aluguel" || finalidadeParam === "temporada") {
        setFinalidade(finalidadeParam);
      }
    }

    if (cidadeParam) {
      // Mapear cidade do Hero para formato do PesquisaRapida
      const cidadeSlug = mapCidadeToSlug(cidadeParam);
      if (cidadeSlug) {
        setCidade(cidadeSlug);
      } else {
        // Se não encontrar mapeamento, tentar usar direto
        setCidade(cidadeParam.toLowerCase().replace(/\s+/g, "-").normalize("NFD").replace(/[\u0300-\u036f]/g, ""));
      }
    }

    if (tipoParam) {
      // Mapear tipo do Hero para formato do PesquisaRapida
      const tipoSlug = mapTipoToSlug(tipoParam);
      if (tipoSlug) {
        setTipoImovel(tipoSlug);
      }
    }

    if (faixaParam && finalidadeParam) {
      // Mapear faixa de valor do Hero para formato do PesquisaRapida
      const faixaSlug = mapFaixaToSlug(faixaParam, finalidadeParam);
      if (faixaSlug) {
        setFaixaPreco(faixaSlug);
      }
    }
  }, [searchParams, initialCidade, initialTipo, initialFinalidade, initialFaixa]);

  const handleFinalidadeChange = (novaFinalidade: "venda" | "aluguel" | "temporada") => {
    setFinalidade(novaFinalidade);
    setFaixaPreco("");
  };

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
    <div className="w-full">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4 w-full">
        {/* Botões de Finalidade */}
        <div className="flex gap-2">
          <motion.button
            type="button"
            onClick={() => handleFinalidadeChange("venda")}
            whileHover={{ scale: finalidade === "venda" ? 1.05 : 1.02 }}
            whileTap={{ scale: 0.98 }}
            className={`flex-1 py-3 px-4 rounded-xl font-semibold text-sm transition-all duration-300 ${
              finalidade === "venda"
                ? "bg-gradient-to-r from-accent-500 to-accent-600 text-white shadow-lg"
                : "bg-white text-gray-900 hover:bg-gray-50 border border-gray-300"
            }`}
          >
            Comprar
          </motion.button>
          <motion.button
            type="button"
            onClick={() => handleFinalidadeChange("aluguel")}
            whileHover={{ scale: finalidade === "aluguel" ? 1.05 : 1.02 }}
            whileTap={{ scale: 0.98 }}
            className={`flex-1 py-3 px-4 rounded-xl font-semibold text-sm transition-all duration-300 ${
              finalidade === "aluguel"
                ? "bg-gradient-to-r from-accent-500 to-accent-600 text-white shadow-lg"
                : "bg-white text-gray-900 hover:bg-gray-50 border border-gray-300"
            }`}
          >
            Alugar
          </motion.button>
          <motion.button
            type="button"
            onClick={() => handleFinalidadeChange("temporada")}
            whileHover={{ scale: finalidade === "temporada" ? 1.05 : 1.02 }}
            whileTap={{ scale: 0.98 }}
            className={`flex-1 py-3 px-4 rounded-xl font-semibold text-sm transition-all duration-300 ${
              finalidade === "temporada"
                ? "bg-gradient-to-r from-accent-500 to-accent-600 text-white shadow-lg"
                : "bg-white text-gray-900 hover:bg-gray-50 border border-gray-300"
            }`}
          >
            Temporada
          </motion.button>
        </div>

        {/* Campos de Check-in/Check-out (apenas para Temporada) */}
        <AnimatePresence>
          {finalidade === "temporada" && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
              className="grid grid-cols-2 gap-3"
            >
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 z-10" />
                <input
                  type="date"
                  value={checkIn}
                  onChange={(e) => setCheckIn(e.target.value)}
                  className="w-full pl-10 pr-3 py-2.5 rounded-lg bg-white text-gray-900 text-sm border border-gray-300 focus:ring-2 focus:ring-accent-500 focus:border-accent-500"
                  min={new Date().toISOString().split('T')[0]}
                />
              </div>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 z-10" />
                <input
                  type="date"
                  value={checkOut}
                  onChange={(e) => setCheckOut(e.target.value)}
                  min={checkIn || new Date().toISOString().split('T')[0]}
                  className="w-full pl-10 pr-3 py-2.5 rounded-lg bg-white text-gray-900 text-sm border border-gray-300 focus:ring-2 focus:ring-accent-500 focus:border-accent-500"
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Cidade */}
        <div className="relative">
          <select
            value={cidade}
            onChange={(e) => setCidade(e.target.value)}
            className="w-full p-3 pr-10 rounded-lg bg-white text-gray-900 text-sm border border-gray-300 focus:ring-2 focus:ring-accent-500 focus:border-accent-500 appearance-none cursor-pointer"
          >
            <option value="">Selecione a cidade</option>
            <option value="santos">Santos</option>
            <option value="sao-vicente">São Vicente</option>
            <option value="guaruja">Guarujá</option>
            <option value="praia-grande">Praia Grande</option>
            <option value="mongagua">Mongaguá</option>
            <option value="itanhaem">Itanhaém</option>
            <option value="peruibe">Peruíbe</option>
            <option value="bertioga">Bertioga</option>
            <option value="cubatao">Cubatão</option>
          </select>
          <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-500 pointer-events-none" />
        </div>
        
        {finalidade !== "temporada" && (
          <>
            {/* Tipo de Imóvel */}
            <div className="relative">
              <select 
                value={tipoImovel}
                onChange={(e) => setTipoImovel(e.target.value)}
                className="w-full p-3 pr-10 rounded-lg bg-white text-gray-900 text-sm border border-gray-300 focus:ring-2 focus:ring-accent-500 focus:border-accent-500 appearance-none cursor-pointer"
              >
                <option value="">Tipo de imóvel</option>
                <option value="casa">Casa</option>
                <option value="apartamento">Apartamento</option>
                <option value="cobertura">Cobertura</option>
                <option value="terreno">Terreno</option>
              </select>
              <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-500 pointer-events-none" />
            </div>
            
            {/* Faixa de Preço */}
            <div className="relative">
              <select 
                value={faixaPreco}
                onChange={(e) => setFaixaPreco(e.target.value)}
                className="w-full p-3 pr-10 rounded-lg bg-white text-gray-900 text-sm border border-gray-300 focus:ring-2 focus:ring-accent-500 focus:border-accent-500 appearance-none cursor-pointer"
              >
                <option value="">Faixa de preço</option>
                {finalidade === "aluguel" ? (
                  <>
                    <option value="ate-1500">Até R$ 1.500/mês</option>
                    <option value="1500-3000">R$ 1.500 a R$ 3.000/mês</option>
                    <option value="3000-5000">R$ 3.000 a R$ 5.000/mês</option>
                    <option value="5000-10000">R$ 5.000 a R$ 10.000/mês</option>
                    <option value="acima-10000">Acima de R$ 10.000/mês</option>
                  </>
                ) : (
                  <>
                    <option value="ate-300">Até R$ 300.000</option>
                    <option value="300-800">R$ 300.000 a R$ 800.000</option>
                    <option value="800-1500">R$ 800.000 a R$ 1.500.000</option>
                    <option value="acima-1500">Acima de R$ 1.500.000</option>
                  </>
                )}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-500 pointer-events-none" />
            </div>
          </>
        )}
        
        <button
          type="submit"
          className="w-full bg-accent-500 text-white font-bold py-3.5 px-6 rounded-lg shadow-lg hover:bg-accent-600 hover:shadow-xl transition-all duration-300 focus:outline-none focus:ring-4 focus:ring-accent-500/50"
        >
          Buscar Imóveis
        </button>

        {onSuggestDetailed && (
          <button
            type="button"
            onClick={onSuggestDetailed}
            className="text-sm text-gray-600 hover:text-accent-600 transition-colors underline"
          >
            Ou use a busca detalhada para mais opções →
          </button>
        )}
      </form>
    </div>
  );
}

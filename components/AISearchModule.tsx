"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Brain, Loader2, Sparkles, Home } from "lucide-react";

interface AISearchModuleProps {
  variant?: "home" | "listagem";
  onSearch?: (filters: AISearchFilters) => void;
}

export interface AISearchFilters {
  cidade?: string;
  tipo?: string;
  finalidade?: "venda" | "aluguel" | "temporada";
  precoMax?: number;
  precoMin?: number;
  dormitorios?: number;
  searchTerm?: string;
}

const cidades = ["Santos", "Guarujá", "Praia Grande", "São Vicente", "Itanhaém", "Peruíbe", "Bertioga", "Cubatão", "Mongaguá"];

export default function AISearchModule({ variant = "home", onSearch }: AISearchModuleProps) {
  const router = useRouter();
  const [queryIA, setQueryIA] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [feedback, setFeedback] = useState("");

  // Carregar última busca do localStorage
  useEffect(() => {
    if (typeof window !== "undefined") {
      const lastSearch = localStorage.getItem("lastAISearch");
      if (lastSearch && variant === "listagem") {
        setQueryIA(lastSearch);
      }
    }
  }, [variant]);

  // Função para extrair palavras-chave e aplicar filtros
  const applyAISearchFilters = (query: string): AISearchFilters => {
    const queryLower = query.toLowerCase();
    const filters: AISearchFilters = {};

    // Detectar cidade
    for (const cidade of cidades) {
      if (queryLower.includes(cidade.toLowerCase())) {
        filters.cidade = cidade;
        break;
      }
    }

    // Detectar tipo de imóvel
    if (queryLower.includes("apartamento") || queryLower.includes("apto") || queryLower.includes("ap")) {
      filters.tipo = "Apartamento";
    } else if (queryLower.includes("casa")) {
      filters.tipo = "Casa";
    } else if (queryLower.includes("cobertura")) {
      filters.tipo = "Cobertura";
    } else if (queryLower.includes("chalé") || queryLower.includes("chale")) {
      filters.tipo = "Chalé";
    }

    // Detectar finalidade
    if (queryLower.includes("alugar") || queryLower.includes("aluguel") || queryLower.includes("locação") || queryLower.includes("locacao")) {
      filters.finalidade = "aluguel";
    } else if (queryLower.includes("vender") || queryLower.includes("venda") || queryLower.includes("comprar") || queryLower.includes("compra")) {
      filters.finalidade = "venda";
    } else if (queryLower.includes("temporada") || queryLower.includes("ferias") || queryLower.includes("férias")) {
      filters.finalidade = "temporada";
    }

    // Detectar preço - várias variações: "até 600 mil", "600k", "até R$ 600.000", "casa 400 mil", etc
    // Primeiro, detectar preço máximo (com palavras-chave como "até")
    const precoMaxPatterns = [
      /(?:até|ate|max|máximo|maximo|menor que|menos de)\s*(?:r\$?\s*)?(\d+(?:[.,]\d+)?)\s*(?:mil|k|milhões?|milhoes?)?/i,
      /(\d+(?:[.,]\d+)?)\s*(?:mil|k)\s*(?:reais)?\s*(?:até|max|máximo)?/i,
      /(?:até|ate)\s*(\d+(?:[.,]\d+)?)\s*(?:mil|k)/i,
    ];
    
    for (const pattern of precoMaxPatterns) {
      const precoMatch = queryLower.match(pattern);
      if (precoMatch) {
        let valor = parseFloat(precoMatch[1].replace(/\./g, "").replace(",", "."));
        const matchText = precoMatch[0].toLowerCase();
        if (matchText.includes("mil") || matchText.includes("k")) {
          valor = valor * 1000;
        } else if (matchText.includes("milhão") || matchText.includes("milhao")) {
          valor = valor * 1000000;
        }
        filters.precoMax = valor;
        break;
      }
    }

    // Se não encontrou preço máximo com palavras-chave, tentar detectar qualquer valor mencionado como máximo
    if (!filters.precoMax) {
      const genericPriceMatch = queryLower.match(/(\d+(?:[.,]\d+)?)\s*(?:mil|k|milhões?|milhoes?)/);
      if (genericPriceMatch) {
        let valor = parseFloat(genericPriceMatch[1].replace(/\./g, "").replace(",", "."));
        const matchText = genericPriceMatch[0].toLowerCase();
        if (matchText.includes("mil") || matchText.includes("k")) {
          valor = valor * 1000;
        } else if (matchText.includes("milhão") || matchText.includes("milhao")) {
          valor = valor * 1000000;
        }
        // Se o valor for razoável para imóveis (entre 100k e 10M), considerar como máximo
        if (valor >= 100000 && valor <= 10000000) {
          filters.precoMax = valor;
        }
      }
    }

    // Detectar preço mínimo - várias variações
    const precoMinPatterns = [
      /(?:a partir de|desde|min|mínimo|minimo|maior que|mais de)\s*(?:r\$?\s*)?(\d+(?:[.,]\d+)?)\s*(?:mil|k|milhões?|milhoes?)?/i,
      /(\d+(?:[.,]\d+)?)\s*(?:mil|k)\s*(?:reais)?\s*(?:a partir|desde|min)?/i,
    ];
    
    for (const pattern of precoMinPatterns) {
      const precoMinMatch = queryLower.match(pattern);
      if (precoMinMatch) {
        let valor = parseFloat(precoMinMatch[1].replace(/\./g, "").replace(",", "."));
        const matchText = precoMinMatch[0].toLowerCase();
        if (matchText.includes("mil") || matchText.includes("k")) {
          valor = valor * 1000;
        } else if (matchText.includes("milhão") || matchText.includes("milhao")) {
          valor = valor * 1000000;
        }
        filters.precoMin = valor;
        break;
      }
    }

    // Detectar número de quartos/dormitórios
    const quartosMatch = queryLower.match(/(\d+)\s*(?:quartos?|dormitórios?|dormitorios?|dorms?)/);
    if (quartosMatch) {
      filters.dormitorios = parseInt(quartosMatch[1]);
    }

    // Adicionar termo de busca para características especiais
    if (queryLower.includes("piscina") || queryLower.includes("praia") || queryLower.includes("vista mar") || queryLower.includes("beira-mar") || queryLower.includes("beira mar")) {
      filters.searchTerm = query;
    }

    return filters;
  };

  const handleIASearch = async () => {
    const trimmedQuery = queryIA.trim();
    
    if (trimmedQuery.length < 10) {
      setFeedback('Digite pelo menos 10 caracteres para que a IA entenda o que você procura');
      return;
    }

    if (trimmedQuery.length > 300) {
      setFeedback('Por favor, limite sua busca a 300 caracteres');
      return;
    }

    setIsProcessing(true);
    setFeedback("");

    // Simular processamento da IA
    await new Promise(resolve => setTimeout(resolve, 1500));

    const filters = applyAISearchFilters(trimmedQuery);
    
    setIsProcessing(false);
    setFeedback("IA encontrou resultados com base na sua descrição");

    // Salvar busca no localStorage
    if (typeof window !== "undefined") {
      localStorage.setItem("lastAISearch", trimmedQuery);
    }

    // Se há callback personalizado, usar ele (página de listagem)
    if (onSearch) {
      onSearch(filters);
    } else {
      // Se não há callback, navegar para página de listagem com parâmetros
      const params = new URLSearchParams();
      
      if (filters.finalidade) {
        params.append("finalidade", filters.finalidade);
      }
      if (filters.cidade) {
        params.append("cidade", filters.cidade);
      }
      if (filters.tipo) {
        params.append("tipo", filters.tipo);
      }
      if (filters.precoMax) {
        params.append("precoMax", filters.precoMax.toString());
      }
      if (filters.precoMin) {
        params.append("precoMin", filters.precoMin.toString());
      }
      if (filters.dormitorios) {
        params.append("dormitorios", filters.dormitorios.toString());
      }
      if (filters.searchTerm) {
        params.append("search", filters.searchTerm);
      }

      router.push(`/imoveis?${params.toString()}`);
    }

    // Limpar feedback após 3 segundos
    setTimeout(() => {
      setFeedback("");
    }, 3000);
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !isProcessing && queryIA.trim().length >= 10) {
      handleIASearch();
    }
  };

  if (variant === "home") {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0, 0, 0.58, 1] }}
        className="relative w-full rounded-3xl shadow-2xl"
        style={{ overflow: 'visible' }}
      >
        {/* Background com gradiente sofisticado */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary-700 via-primary-800 to-primary-900"></div>
        
        {/* Overlay com padrão sutil */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0" style={{
            backgroundImage: `radial-gradient(circle at 2px 2px, rgba(255,255,255,0.15) 1px, transparent 0)`,
            backgroundSize: '40px 40px'
          }}></div>
        </div>
        
        {/* Efeito de brilho animado */}
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent" style={{
          animation: 'shimmer 3s ease-in-out infinite'
        }}></div>
        
        {/* Conteúdo */}
        <div className="relative z-10 p-8 md:p-12" style={{ overflow: 'visible' }}>
        <div className="mb-10 text-center" style={{ overflow: 'visible' }}>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1, ease: [0, 0, 0.58, 1] }}
            className="inline-flex items-center justify-center gap-3 mb-3"
            style={{ overflow: 'visible' }}
          >
            {/* Ícone moderno - Casa + IA */}
            <div
              className="relative flex items-center justify-center transition-all duration-200 ease-in-out hover:scale-105 hover:opacity-95 z-10"
              role="presentation"
              aria-hidden="true"
              style={{ overflow: 'visible', minHeight: '40px', minWidth: '40px' }}
            >
              <Home className="w-10 h-10 text-white drop-shadow-lg" strokeWidth={1.75} style={{ display: 'block' }} />
              <div className="absolute bottom-0 right-0" style={{ overflow: 'visible', zIndex: 20 }}>
                <Sparkles className="w-4 h-4 text-[#C7A465] drop-shadow-md" strokeWidth={2} style={{ display: 'block' }} />
              </div>
            </div>
            <h3 className="text-xl md:text-2xl font-semibold text-white drop-shadow-lg">
              Buscar com auxílio da IA
            </h3>
          </motion.div>
          <p className="text-lg md:text-xl text-gray-100 max-w-3xl mx-auto leading-relaxed font-medium drop-shadow-md">
            Descreva o tipo de imóvel, localização, valor ou característica que procura e nossa IA encontrará as melhores opções
          </p>
        </div>

        <div>
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative">
              <input
                type="text"
                className="w-full rounded-2xl border-2 border-white/20 bg-white/95 backdrop-blur-sm p-6 text-gray-900 text-lg focus:border-accent-400 focus:ring-accent-400 focus:ring-4 focus:ring-opacity-30 transition-all shadow-xl hover:shadow-2xl placeholder:text-gray-400 font-medium"
                placeholder="Ex: apartamento frente ao mar em Praia Grande até 600 mil"
                value={queryIA}
                onChange={(e) => setQueryIA(e.target.value)}
                onKeyPress={handleKeyPress}
                disabled={isProcessing}
                maxLength={300}
              />
              {queryIA.trim().length > 0 && (
                <div className="absolute right-5 top-1/2 -translate-y-1/2">
                  <span className="text-sm text-gray-500 font-semibold bg-white/80 px-2 py-1 rounded-md">
                    {queryIA.trim().length}/300
                  </span>
                </div>
              )}
            </div>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="relative bg-[#0D3B66] text-white px-12 py-6 rounded-2xl hover:bg-[#0b2f53] transition-all duration-250 font-bold disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 shadow-sm hover:shadow-lg disabled:transform-none text-lg group min-w-[200px]"
              onClick={handleIASearch}
              disabled={isProcessing || queryIA.trim().length < 10}
              style={{
                fontWeight: 700,
                color: '#FFFFFF'
              }}
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-6 h-6 animate-spin" />
                  <span>Analisando...</span>
                </>
              ) : (
                <>
                  <Brain className="w-7 h-7 group-hover:animate-pulse" />
                  <span>Buscar IA</span>
                </>
              )}
            </motion.button>
          </div>

          {queryIA.trim().length > 0 && queryIA.trim().length < 10 && (
            <motion.div
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-5 p-4 bg-white/95 backdrop-blur-sm border-2 border-amber-300 rounded-xl shadow-lg"
            >
              <p className="text-sm text-amber-800 flex items-center gap-2 font-semibold">
                <span className="text-lg">⚠️</span>
                Digite pelo menos {10 - queryIA.trim().length} caracteres restantes
              </p>
            </motion.div>
          )}

          {queryIA.trim().length >= 300 && (
            <motion.div
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-5 p-4 bg-white/95 backdrop-blur-sm border-2 border-red-300 rounded-xl shadow-lg"
            >
              <p className="text-sm text-red-800 flex items-center gap-2 font-semibold">
                <span className="text-lg">⚠️</span>
                Limite de 300 caracteres atingido
              </p>
            </motion.div>
          )}

          {feedback && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-5 p-6 bg-white/95 backdrop-blur-sm border-2 border-accent-400 rounded-2xl shadow-2xl"
            >
              <p className="text-base text-gray-900 flex items-center gap-3 font-bold">
                <div className="p-2.5 bg-gradient-to-br from-accent-500 to-accent-600 rounded-xl shadow-lg">
                  <Brain className="w-6 h-6 text-white animate-pulse" />
                </div>
                {feedback}
              </p>
            </motion.div>
          )}
        </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0, 0, 0.58, 1] }}
      className="w-full py-6 md:py-8 px-6 md:px-10 lg:px-20 bg-gradient-to-b from-white via-accent-50/30 to-white border-b border-gray-200/50"
    >
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-6">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1, ease: [0, 0, 0.58, 1] }}
            className="inline-flex items-center justify-center gap-2 mb-3"
          >
            {/* Ícone moderno - Casa + IA */}
            <div className="relative flex items-center justify-center" role="presentation" aria-hidden="true">
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4, delay: 0.1 }}
              >
                <Home className="w-6 h-6 text-[#0D3B66]" strokeWidth={2} />
              </motion.div>
              <motion.div
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3, delay: 0.2 }}
                className="absolute -bottom-0.5 -right-0.5"
              >
                <Sparkles className="w-3 h-3 text-[#C7A465]" strokeWidth={2.5} />
              </motion.div>
            </div>
            <h3 className="text-xl md:text-2xl font-playfair font-bold text-gray-900">
              Buscar com auxílio da IA
            </h3>
          </motion.div>
          <p className="text-sm md:text-base text-gray-600 max-w-2xl mx-auto leading-relaxed font-medium">
            Descreva o tipo de imóvel, localização, valor ou característica que procura e nossa IA encontrará as melhores opções
          </p>
        </div>

        <div className="max-w-3xl mx-auto">
          <div className="flex flex-col gap-3">
            <div className="relative">
              <input
                type="text"
                className="w-full rounded-xl border-2 border-gray-300 p-4 text-gray-900 text-base focus:border-accent-500 focus:ring-accent-500 focus:ring-4 focus:ring-opacity-20 transition-all shadow-md hover:shadow-lg bg-white placeholder:text-gray-400"
                placeholder="Ex: apartamento frente ao mar em Praia Grande até 600 mil"
                value={queryIA}
                onChange={(e) => setQueryIA(e.target.value)}
                onKeyPress={handleKeyPress}
                disabled={isProcessing}
                maxLength={300}
              />
              {queryIA.trim().length > 0 && (
                <div className="absolute right-4 top-1/2 -translate-y-1/2">
                  <span className="text-xs text-gray-400 font-medium">
                    {queryIA.trim().length}/300
                  </span>
                </div>
              )}
            </div>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="w-full sm:w-auto bg-[#0D3B66] text-white px-8 py-4 rounded-xl hover:bg-[#0b2f53] transition-all duration-250 font-bold disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 shadow-sm hover:shadow-lg text-base group"
              onClick={handleIASearch}
              disabled={isProcessing || queryIA.trim().length < 10}
              style={{
                fontWeight: 700,
                color: '#FFFFFF'
              }}
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Analisando...</span>
                </>
              ) : (
                <>
                  <Brain className="w-5 h-5 group-hover:animate-pulse" />
                  <span>Buscar IA</span>
                </>
              )}
            </motion.button>
          </div>

          {queryIA.trim().length > 0 && queryIA.trim().length < 10 && (
            <motion.div
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-3 p-3 bg-amber-50 border border-amber-200 rounded-lg"
            >
              <p className="text-sm text-amber-700 flex items-center gap-2 font-medium">
                <span className="text-base">⚠️</span>
                Digite pelo menos {10 - queryIA.trim().length} caracteres restantes
              </p>
            </motion.div>
          )}

          {queryIA.trim().length >= 300 && (
            <motion.div
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg"
            >
              <p className="text-sm text-red-700 flex items-center gap-2 font-medium">
                <span className="text-base">⚠️</span>
                Limite de 300 caracteres atingido
              </p>
            </motion.div>
          )}

          {feedback && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4 p-4 bg-gradient-to-r from-accent-50 via-accent-100 to-accent-50 border-2 border-accent-300 rounded-xl shadow-lg"
            >
              <p className="text-sm text-gray-800 flex items-center gap-3 font-semibold">
                <div className="p-1.5 bg-accent-500 rounded-lg">
                  <Brain className="w-4 h-4 text-white animate-pulse" />
                </div>
                {feedback}
              </p>
            </motion.div>
          )}
        </div>
      </div>
    </motion.section>
  );
}

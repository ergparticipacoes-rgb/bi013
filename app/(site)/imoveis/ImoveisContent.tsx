// app/(site)/imoveis/ImoveisContent.tsx
"use client";

import { useState, useMemo, useEffect, useCallback, useLayoutEffect, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Imovel } from "@/data/imoveis-demo-expanded";
import PropertyCard from "./components/PropertyCard";
import MaisOpcoesNessaRegiao from "./components/MaisOpcoesNessaRegiao";
import PersonalizedListingLeadCta from "./components/PersonalizedListingLeadCta";
import { Search, Filter, X } from "lucide-react";
import { getUserProfile, getPersonalizedMessage } from "@/lib/userProfile";
import { trackFilter, trackSearch } from "@/lib/dataLayerNeural";
import { getTitle } from "@/lib/copyABTest";
import { recordSearchContext, hasRecommendationIntentForListing, loadRecommendationHistory } from "@/lib/recommendation-history";
import { IMOVEL_LOCAL_CIDADES } from "@/lib/seo/imoveis-local-cidades";
import { CARACTERISTICAS_OPCOES, sanitizeCaracteristicas } from "@/lib/property-caracteristicas";
import { CIDADES_013 } from "@/lib/cidades-013";
import {
  buildImoveisSearchParams,
  getActiveFilters,
  type ActiveFilterChip,
  type ImoveisFilterSnapshot,
} from "@/lib/imoveis-smart-search";
import ActiveFiltersBar from "./components/ActiveFiltersBar";

const USE_ENHANCED_IMOVEIS_HERO = true;

/** Smart Search (URL + barra de chips). `false` desliga sem remover o código. */
const ENABLE_SMART_SEARCH = true;

type FaixaPrecoOption = {
  value: string;
  label: string;
  min?: number;
  max?: number;
};

export type ImoveisLocalSeoProps = {
  cidadeNome: string;
  cidadeSlug: string;
};

interface ImoveisContentProps {
  imoveis: Imovel[];
  /** Listagem focada em uma cidade (rota canônica `/imoveis/{slug}`). */
  localSeo?: ImoveisLocalSeoProps;
  /** Listagem focada via query string (`/imoveis?cidade=Nome`). */
  cidadeFiltro?: string;
  /** Filtro inicial via query string (`/imoveis?caracteristicas=a,b`). */
  caracteristicasFiltro?: string[];
  /** Demais chaves da query (Smart Search / SSR). */
  initialQuery?: Record<string, string>;
}

type InitialQuery = Record<string, string>;

function parseFinalidadeFromQuery(v: string | undefined): string {
  if (v === "venda" || v === "locacao" || v === "temporada") return v;
  return "todos";
}

function parseQuartosFromQuery(v: string | undefined): string {
  if (v === "1" || v === "2" || v === "3" || v === "4") return v;
  return "todos";
}

function parseBanheirosVagasFromQuery(v: string | undefined): string {
  if (v === "1" || v === "2" || v === "3") return v;
  return "todos";
}

function parseAreaMinFromQuery(v: string | undefined): string {
  if (v === "40" || v === "60" || v === "100" || v === "150") return v;
  return "0";
}

export default function ImoveisContent({
  imoveis,
  localSeo,
  cidadeFiltro,
  caracteristicasFiltro = [],
  initialQuery = {},
}: ImoveisContentProps) {
  const cidadeAtiva = localSeo?.cidadeNome ?? cidadeFiltro?.trim() ?? null;
  const isCidadeFocada = Boolean(cidadeAtiva);
  const iq: InitialQuery = initialQuery;

  const [searchTerm, setSearchTerm] = useState(() => iq.busca?.trim() ?? "");
  const [selectedCidade, setSelectedCidade] = useState<string>(
    () => cidadeAtiva ?? (iq.cidade?.trim() ? iq.cidade.trim() : "todas")
  );
  const [selectedTipo, setSelectedTipo] = useState<string>(() => (iq.tipo?.trim() ? iq.tipo.trim() : "todos"));
  const [selectedNegocio, setSelectedNegocio] = useState<string>(() => parseFinalidadeFromQuery(iq.finalidade));
  const [selectedFaixaPreco, setSelectedFaixaPreco] = useState<string>(() =>
    iq.faixa?.trim() ? iq.faixa.trim() : "todas"
  );
  const [selectedDormitorios, setSelectedDormitorios] = useState<string>(() =>
    parseQuartosFromQuery(iq.quartos)
  );
  const [selectedBanheiros, setSelectedBanheiros] = useState<string>(() =>
    parseBanheirosVagasFromQuery(iq.banheiros)
  );
  const [selectedVagas, setSelectedVagas] = useState<string>(() => parseBanheirosVagasFromQuery(iq.vagas));
  const [selectedAreaMin, setSelectedAreaMin] = useState<string>(() => parseAreaMinFromQuery(iq.area));
  const [selectedCaracteristicas, setSelectedCaracteristicas] = useState<string[]>(() =>
    sanitizeCaracteristicas(caracteristicasFiltro)
  );

  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const urlEmittedRef = useRef<string>("");

  useLayoutEffect(() => {
    urlEmittedRef.current = searchParams.toString();
  }, [searchParams]);
  const [showFilters, setShowFilters] = useState(false);
  const [showAdvancedFiltersMobile, setShowAdvancedFiltersMobile] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [userProfile, setUserProfile] = useState(getUserProfile());
  const [personalizedMessage, setPersonalizedMessage] = useState("");
  /** Re-lê histórico local após recordSearchContext (debounce) para liberar bloco contextual. */
  const [intentTick, setIntentTick] = useState(0);
  const ITEMS_PER_PAGE = 12;

  useEffect(() => {
    const profile = getUserProfile();
    setUserProfile(profile);
    setPersonalizedMessage(getPersonalizedMessage(profile));
  }, []);

  useEffect(() => {
    if (cidadeAtiva) setSelectedCidade(cidadeAtiva);
  }, [cidadeAtiva]);

  useEffect(() => {
    setSelectedCaracteristicas(sanitizeCaracteristicas(caracteristicasFiltro));
  }, [caracteristicasFiltro]);

  useEffect(() => {
    if (selectedNegocio === "todos") {
      setSelectedFaixaPreco("todas");
      return;
    }
    const faixaValida = getFaixasPreco(selectedNegocio).some((faixa) => faixa.value === selectedFaixaPreco);
    if (!faixaValida) setSelectedFaixaPreco("todas");
  }, [selectedNegocio, selectedFaixaPreco]);

  useEffect(() => {
    const bump = () => setIntentTick((n) => n + 1);
    window.addEventListener("focus", bump);
    return () => window.removeEventListener("focus", bump);
  }, []);

  const cidades = [...CIDADES_013];
  const tipos = Array.from(new Set(imoveis.map(i => i.tipo))).sort();
  const parsePreco = (preco: string) => {
    const match = preco.match(/\d{1,3}(?:\.\d{3})*(?:,\d+)?/);
    if (!match) return 0;
    const normalizado = match[0].replace(/\./g, "").replace(",", ".");
    const valor = Number(normalizado);
    return Number.isFinite(valor) ? valor : 0;
  };
  const getFaixasPreco = (finalidade: string): FaixaPrecoOption[] => {
    if (finalidade === "venda") {
      return [
        { value: "venda_ate_300000", label: "Até R$ 300 mil", max: 300000 },
        { value: "venda_ate_500000", label: "Até R$ 500 mil", max: 500000 },
        { value: "venda_ate_800000", label: "Até R$ 800 mil", max: 800000 },
        { value: "venda_acima_1000000", label: "Acima de R$ 1 milhão", min: 1000000.01 },
      ];
    }
    if (finalidade === "locacao") {
      return [
        { value: "locacao_ate_1500", label: "Até R$ 1.500/mês", max: 1500 },
        { value: "locacao_ate_2500", label: "Até R$ 2.500/mês", max: 2500 },
        { value: "locacao_ate_4000", label: "Até R$ 4.000/mês", max: 4000 },
        { value: "locacao_acima_4000", label: "Acima de R$ 4.000/mês", min: 4000.01 },
      ];
    }
    if (finalidade === "temporada") {
      return [
        { value: "temporada_ate_300", label: "Até R$ 300/dia", max: 300 },
        { value: "temporada_ate_600", label: "Até R$ 600/dia", max: 600 },
        { value: "temporada_ate_1000", label: "Até R$ 1.000/dia", max: 1000 },
        { value: "temporada_acima_1000", label: "Acima de R$ 1.000/dia", min: 1000.01 },
      ];
    }
    return [{ value: "todas", label: "Qualquer valor" }];
  };
  const faixasPrecoOptions = getFaixasPreco(selectedNegocio);

  const faixaPrecoLabelForBar =
    selectedFaixaPreco === "todas"
      ? undefined
      : faixasPrecoOptions.find((f) => f.value === selectedFaixaPreco)?.label;

  const filterSnapshot: ImoveisFilterSnapshot = useMemo(
    () => ({
      isCidadeFocada,
      cidadeAtiva: cidadeAtiva ?? "",
      selectedCidade,
      selectedTipo,
      selectedNegocio,
      selectedFaixaPreco,
      selectedDormitorios,
      selectedBanheiros,
      selectedVagas,
      selectedAreaMin,
      selectedCaracteristicas,
      searchTerm,
      faixaPrecoLabel: faixaPrecoLabelForBar,
    }),
    [
      isCidadeFocada,
      cidadeAtiva,
      selectedCidade,
      selectedTipo,
      selectedNegocio,
      selectedFaixaPreco,
      selectedDormitorios,
      selectedBanheiros,
      selectedVagas,
      selectedAreaMin,
      selectedCaracteristicas,
      searchTerm,
      faixaPrecoLabelForBar,
    ]
  );

  const activeChips = useMemo(() => getActiveFilters(filterSnapshot), [filterSnapshot]);

  const urlSyncBootRef = useRef(false);

  useEffect(() => {
    if (!ENABLE_SMART_SEARCH) return;
    const sp = buildImoveisSearchParams(filterSnapshot);
    const serialized = sp.toString();
    if (urlEmittedRef.current === serialized) return;

    const prev = new URLSearchParams(urlEmittedRef.current);
    const prevCidade = prev.get("cidade");
    const prevCar = prev.get("caracteristicas");
    const nextCidade = sp.get("cidade");
    const nextCar = sp.get("caracteristicas");

    urlEmittedRef.current = serialized;
    const href = serialized ? `${pathname}?${serialized}` : pathname;
    router.replace(href, { scroll: false });

    const serverChanged = prevCidade !== nextCidade || prevCar !== nextCar;
    if (urlSyncBootRef.current && serverChanged) {
      router.refresh();
    }
    urlSyncBootRef.current = true;
  }, [filterSnapshot, pathname, router]);

  const filteredImoveis = useMemo(() => {
    return imoveis.filter(imovel => {
      const matchSearch = imovel.titulo.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         imovel.cidade.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         imovel.bairro?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchCidade = selectedCidade === "todas" || imovel.cidade === selectedCidade;
      const matchTipo = selectedTipo === "todos" || imovel.tipo === selectedTipo;
      const matchNegocio = selectedNegocio === "todos" || imovel.tipo_negocio === selectedNegocio;
      const precoNumerico = parsePreco(imovel.preco);
      const matchFaixaPreco =
        selectedFaixaPreco === "todas" ||
        (() => {
          const faixaSelecionada = faixasPrecoOptions.find((faixa) => faixa.value === selectedFaixaPreco);
          if (!faixaSelecionada) return false;
          if (faixaSelecionada.min !== undefined && precoNumerico < faixaSelecionada.min) return false;
          if (faixaSelecionada.max !== undefined && precoNumerico > faixaSelecionada.max) return false;
          return true;
        })();
      const matchDormitorios =
        selectedDormitorios === "todos" || imovel.dormitorios >= Number(selectedDormitorios);
      const matchBanheiros =
        selectedBanheiros === "todos" || imovel.banheiros >= Number(selectedBanheiros);
      const matchVagas = selectedVagas === "todos" || imovel.vagas >= Number(selectedVagas);
      const matchAreaMin = selectedAreaMin === "0" || imovel.area >= Number(selectedAreaMin);
      const caracteristicasImovel = imovel.caracteristicas ?? [];
      const matchCaracteristicas = selectedCaracteristicas.every((slug) =>
        caracteristicasImovel.includes(slug)
      );

      return (
        matchSearch &&
        matchCidade &&
        matchTipo &&
        matchNegocio &&
        matchFaixaPreco &&
        matchDormitorios &&
        matchBanheiros &&
        matchVagas &&
        matchAreaMin &&
        matchCaracteristicas
      );
    });
  }, [
    imoveis,
    searchTerm,
    selectedCidade,
    selectedTipo,
    selectedNegocio,
    selectedFaixaPreco,
    selectedDormitorios,
    selectedBanheiros,
    selectedVagas,
    selectedAreaMin,
    selectedCaracteristicas,
    faixasPrecoOptions,
  ]);

  const { listPage, totalPages } = useMemo(() => {
    const totalPages = Math.max(1, Math.ceil(filteredImoveis.length / ITEMS_PER_PAGE));
    const listPage = Math.min(Math.max(1, currentPage), totalPages);
    return { listPage, totalPages };
  }, [filteredImoveis.length, currentPage]);

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [
    searchTerm,
    selectedCidade,
    selectedTipo,
    selectedNegocio,
    selectedFaixaPreco,
    selectedDormitorios,
    selectedBanheiros,
    selectedVagas,
    selectedAreaMin,
    selectedCaracteristicas,
  ]);

  useEffect(() => {
    const t = window.setTimeout(() => {
      const meaningful =
        (searchTerm && searchTerm.trim().length >= 2) ||
        selectedCidade !== "todas" ||
        selectedTipo !== "todos" ||
        selectedNegocio !== "todos" ||
        selectedFaixaPreco !== "todas" ||
        selectedDormitorios !== "todos" ||
        selectedBanheiros !== "todos" ||
        selectedVagas !== "todos" ||
        selectedAreaMin !== "0" ||
        selectedCaracteristicas.length > 0;
      if (!meaningful) return;
      recordSearchContext({
        query: searchTerm.trim() || undefined,
        cidade: selectedCidade !== "todas" ? selectedCidade : undefined,
        tipo: selectedTipo !== "todos" ? selectedTipo : undefined,
        finalidade: selectedNegocio !== "todos" ? selectedNegocio : undefined,
      });
      setIntentTick((n) => n + 1);
    }, 750);
    return () => window.clearTimeout(t);
  }, [
    searchTerm,
    selectedCidade,
    selectedTipo,
    selectedNegocio,
    selectedFaixaPreco,
    selectedDormitorios,
    selectedBanheiros,
    selectedVagas,
    selectedAreaMin,
    selectedCaracteristicas,
  ]);

  const listingRecommendationIntent = useMemo(() => {
    return hasRecommendationIntentForListing(
      {
        cidade: selectedCidade,
        tipo: selectedTipo,
        negocio: selectedNegocio,
        query: searchTerm,
      },
      loadRecommendationHistory()
    );
  }, [searchTerm, selectedCidade, selectedTipo, selectedNegocio, intentTick]);

  const hasActiveFilters = isCidadeFocada
    ? selectedTipo !== "todos" ||
      selectedNegocio !== "todos" ||
      selectedFaixaPreco !== "todas" ||
      selectedDormitorios !== "todos" ||
      selectedBanheiros !== "todos" ||
      selectedVagas !== "todos" ||
      selectedAreaMin !== "0" ||
      selectedCaracteristicas.length > 0 ||
      Boolean(searchTerm.trim())
    : selectedCidade !== "todas" ||
      selectedTipo !== "todos" ||
      selectedNegocio !== "todos" ||
      selectedFaixaPreco !== "todas" ||
      selectedDormitorios !== "todos" ||
      selectedBanheiros !== "todos" ||
      selectedVagas !== "todos" ||
      selectedAreaMin !== "0" ||
      selectedCaracteristicas.length > 0;

  const filterFieldClass =
    "min-h-[44px] w-full rounded-xl border border-gray-300 bg-white px-3 text-sm text-[#1B3D4B] shadow-sm transition focus:outline-none focus:ring-2 focus:ring-[#E8C96A]/30 focus:border-[#E8C96A]";
  const filterInputWithIconClass = `${filterFieldClass} pl-10 pr-3`;

  const clearAllFilters = () => {
    if (!isCidadeFocada) setSelectedCidade("todas");
    setSelectedTipo("todos");
    setSelectedNegocio("todos");
    setSelectedFaixaPreco("todas");
    setSelectedDormitorios("todos");
    setSelectedBanheiros("todos");
    setSelectedVagas("todos");
    setSelectedAreaMin("0");
    setSelectedCaracteristicas([]);
    setSearchTerm("");
    setCurrentPage(1);
  };

  const handleBuscarImoveis = () => {
    setCurrentPage(1);

    window.setTimeout(() => {
      const el = document.getElementById("results-section");
      if (!el) return;
      const targetTop = el.getBoundingClientRect().top + window.scrollY - 16;
      const currentTop = window.scrollY;

      if (targetTop > currentTop) {
        window.scrollTo({ top: targetTop, behavior: "smooth" });
      }
    }, 100);
  };

  const scrollToFiltrosHero = useCallback(() => {
    document.getElementById("imoveis-filtros-hero")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  const handleChipRemove = useCallback(
    (chip: ActiveFilterChip) => {
      setCurrentPage(1);
      switch (chip.key) {
        case "cidade":
          setSelectedCidade("todas");
          break;
        case "finalidade":
          setSelectedNegocio("todos");
          break;
        case "tipo":
          setSelectedTipo("todos");
          break;
        case "faixa":
          setSelectedFaixaPreco("todas");
          break;
        case "quartos":
          setSelectedDormitorios("todos");
          break;
        case "banheiros":
          setSelectedBanheiros("todos");
          break;
        case "vagas":
          setSelectedVagas("todos");
          break;
        case "area":
          setSelectedAreaMin("0");
          break;
        case "busca":
          setSearchTerm("");
          break;
        case "caracteristica":
          if (chip.slug) {
            setSelectedCaracteristicas((prev) => prev.filter((s) => s !== chip.slug));
          }
          break;
        default:
          break;
      }
    },
    []
  );

  const toggleCaracteristica = (value: string) => {
    setSelectedCaracteristicas((prev) =>
      prev.includes(value) ? prev.filter((item) => item !== value) : [...prev, value]
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      {USE_ENHANCED_IMOVEIS_HERO ? (
        <section className="w-full bg-gradient-to-b from-[#08263d] via-[#0E3A59] to-[#0a2d47] py-12 text-white md:py-16">
          <div className="mx-auto max-w-[1100px] px-4 sm:px-6">
            <h1 className="text-center text-2xl font-bold leading-tight sm:text-3xl md:text-4xl">
              Encontre o imóvel certo na região 013
            </h1>
            <p className="mx-auto mt-4 max-w-3xl text-center text-sm text-gray-200 sm:text-base">
              Busque por cidade, finalidade, preço e características para encontrar opções alinhadas ao seu perfil.
            </p>
            {userProfile.perfil && (
              <div className="mt-3 inline-block rounded-full bg-white/10 px-4 py-2 text-xs backdrop-blur-sm sm:text-sm">
                ✨ Experiência personalizada ativada
              </div>
            )}

            <div
              id="imoveis-filtros-hero"
              className="mt-8 rounded-2xl border border-white/20 bg-white p-5 text-gray-900 shadow-xl md:mt-10 md:p-6"
            >
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase text-gray-500">Cidade</label>
                  <select
                    value={selectedCidade}
                    onChange={(e) => {
                      setSelectedCidade(e.target.value);
                      if (e.target.value !== "todas") trackFilter("cidade", e.target.value);
                    }}
                    className={filterFieldClass}
                  >
                    <option value="todas">Todas as cidades</option>
                    {cidades.map((cidade) => (
                      <option key={cidade} value={cidade}>
                        {cidade}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase text-gray-500">Finalidade</label>
                  <select
                    value={selectedNegocio}
                    onChange={(e) => {
                      setSelectedNegocio(e.target.value);
                      if (e.target.value !== "todos") trackFilter("negocio", e.target.value);
                    }}
                    className={filterFieldClass}
                  >
                    <option value="todos">Todas</option>
                    <option value="venda">Comprar</option>
                    <option value="locacao">Alugar</option>
                    <option value="temporada">Temporada</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase text-gray-500">Tipo de imóvel</label>
                  <select
                    value={selectedTipo}
                    onChange={(e) => {
                      setSelectedTipo(e.target.value);
                      if (e.target.value !== "todos") trackFilter("tipo", e.target.value);
                    }}
                    className={filterFieldClass}
                  >
                    <option value="todos">Todos os tipos</option>
                    {tipos.map((tipo) => (
                      <option key={tipo} value={tipo}>
                        {tipo.charAt(0).toUpperCase() + tipo.slice(1)}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="xl:col-span-1">
                  <label className="mb-1.5 block text-xs font-semibold uppercase text-gray-500">Busca livre</label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Título, cidade ou bairro"
                      value={searchTerm}
                      onChange={(e) => {
                        setSearchTerm(e.target.value);
                        if (e.target.value.length > 2) trackSearch(e.target.value);
                      }}
                      className={filterInputWithIconClass}
                    />
                  </div>
                </div>
              </div>

              <div className="mt-3 md:hidden">
                <button
                  type="button"
                  onClick={() => setShowAdvancedFiltersMobile((prev) => !prev)}
                  className="flex w-full items-center justify-center gap-2 rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-[#0E3A59]"
                >
                  <Filter className="h-4 w-4" />
                  {showAdvancedFiltersMobile ? "Ocultar refinamentos" : "Mostrar refinamentos"}
                </button>
              </div>

              <div
                className={`mt-3 grid grid-cols-2 gap-3 md:grid-cols-5 ${
                  showAdvancedFiltersMobile ? "grid" : "hidden md:grid"
                }`}
              >
                <div className="col-span-2 md:col-span-1">
                  <label className="mb-1.5 block text-xs font-semibold uppercase text-gray-500">Faixa de preço</label>
                  <select
                    value={selectedFaixaPreco}
                    onChange={(e) => setSelectedFaixaPreco(e.target.value)}
                    className={filterFieldClass}
                  >
                    <option value="todas">Qualquer valor</option>
                    {faixasPrecoOptions
                      .filter((faixa) => faixa.value !== "todas")
                      .map((faixa) => (
                        <option key={faixa.value} value={faixa.value}>
                          {faixa.label}
                        </option>
                      ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase text-gray-500">Quartos</label>
                  <select
                    value={selectedDormitorios}
                    onChange={(e) => setSelectedDormitorios(e.target.value)}
                    className={filterFieldClass}
                  >
                    <option value="todos">Qualquer</option>
                    <option value="1">1+</option>
                    <option value="2">2+</option>
                    <option value="3">3+</option>
                    <option value="4">4+</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase text-gray-500">Banheiros</label>
                  <select
                    value={selectedBanheiros}
                    onChange={(e) => setSelectedBanheiros(e.target.value)}
                    className={filterFieldClass}
                  >
                    <option value="todos">Qualquer</option>
                    <option value="1">1+</option>
                    <option value="2">2+</option>
                    <option value="3">3+</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase text-gray-500">Vagas</label>
                  <select
                    value={selectedVagas}
                    onChange={(e) => setSelectedVagas(e.target.value)}
                    className={filterFieldClass}
                  >
                    <option value="todos">Qualquer</option>
                    <option value="1">1+</option>
                    <option value="2">2+</option>
                    <option value="3">3+</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase text-gray-500">Área mínima</label>
                  <select
                    value={selectedAreaMin}
                    onChange={(e) => setSelectedAreaMin(e.target.value)}
                    className={filterFieldClass}
                  >
                    <option value="0">Qualquer</option>
                    <option value="40">40m²+</option>
                    <option value="60">60m²+</option>
                    <option value="100">100m²+</option>
                    <option value="150">150m²+</option>
                  </select>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-4">
                <button
                  type="button"
                  onClick={handleBuscarImoveis}
                  className="min-w-[180px] rounded-lg bg-primary px-6 py-3 text-sm font-medium text-white shadow transition hover:opacity-90"
                >
                  Buscar imóveis
                </button>
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="min-w-[180px] rounded-lg border border-gray-300 px-6 py-3 text-sm font-medium text-gray-700 transition hover:bg-gray-100"
                >
                  Limpar filtros
                </button>
              </div>

              <div className="mt-4">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
                  Características
                </p>
                <div className="-mx-1 flex flex-wrap gap-2 px-1">
                  {CARACTERISTICAS_OPCOES.map((item) => {
                    const active = selectedCaracteristicas.includes(item.value);
                    return (
                      <button
                        key={item.value}
                        type="button"
                        onClick={() => toggleCaracteristica(item.value)}
                        className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors sm:text-sm ${
                          active
                            ? "border-[#D8B34A] bg-[#E8C96A]/35 text-gray-900"
                            : "border-gray-300 bg-white text-gray-700 hover:border-[#D8B34A]/60 hover:bg-[#E8C96A]/10"
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {hasActiveFilters && (
                <button
                  onClick={clearAllFilters}
                  className="mt-3 flex items-center gap-2 text-sm text-[#0E3A59] hover:underline"
                >
                  <X className="h-4 w-4" />
                  <span>Limpar filtros</span>
                </button>
              )}
            </div>
          </div>
        </section>
      ) : (
        <>
          {/* Header (modo antigo) */}
          <section className="w-full py-16 md:py-20 text-center bg-gradient-to-b from-[#0E3A59] via-[#0E3A59] to-[#0a2d47] text-white">
            <div className="max-w-7xl mx-auto px-6">
              <nav className="mb-4 text-sm text-white/80">
                <Link href="/imoveis" className="hover:text-white hover:underline">
                  Imóveis
                </Link>
                {isCidadeFocada && (
                  <>
                    <span className="mx-2" aria-hidden>
                      /
                    </span>
                    <span className="text-white">{cidadeAtiva}</span>
                  </>
                )}
              </nav>
              <h1 className="text-4xl md:text-5xl font-bold mb-4">
                {isCidadeFocada
                  ? `Imóveis em ${cidadeAtiva}`
                  : getTitle("imoveisPage", { count: imoveis.length.toString() })}
              </h1>
              <p className="text-lg md:text-xl text-gray-200 max-w-2xl mx-auto">
                {isCidadeFocada
                  ? `${imoveis.length} anúncio${imoveis.length === 1 ? "" : "s"} publicado${imoveis.length === 1 ? "" : "s"} em ${cidadeAtiva}. Compare opções de venda, aluguel e temporada na Busca Imóveis 013.`
                  : personalizedMessage ||
                    `${imoveis.length} imóveis disponíveis na Baixada Santista e Litoral Sul-SP`}
              </p>
            </div>
          </section>

          {/* Filtros (modo antigo) */}
          <section className="w-full py-6 px-6 bg-white border-b border-gray-200 sticky top-0 z-40 shadow-sm">
            <div id="imoveis-filtros-hero" className="max-w-7xl mx-auto">
              <div className="flex flex-col md:flex-row gap-4 items-center">
                <div className="flex-1 w-full md:w-auto">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Buscar por título, cidade ou bairro..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className={filterInputWithIconClass}
                    />
                  </div>
                </div>
                <button
                  onClick={() => setShowFilters(!showFilters)}
                  className="md:hidden flex items-center gap-2 px-4 py-3 bg-[#0E3A59] text-white rounded-lg"
                >
                  <Filter className="w-5 h-5" />
                  <span>Filtros</span>
                </button>
                <div className="hidden md:flex gap-3 flex-wrap">
                  <select
                    value={selectedCidade}
                    onChange={(e) => setSelectedCidade(e.target.value)}
                    className={filterFieldClass}
                  >
                    <option value="todas">Todas as cidades</option>
                    {cidades.map((cidade) => (
                      <option key={cidade} value={cidade}>
                        {cidade}
                      </option>
                    ))}
                  </select>
                  <select
                    value={selectedTipo}
                    onChange={(e) => setSelectedTipo(e.target.value)}
                    className={filterFieldClass}
                  >
                    <option value="todos">Todos os tipos</option>
                    {tipos.map((tipo) => (
                      <option key={tipo} value={tipo}>
                        {tipo}
                      </option>
                    ))}
                  </select>
                  <select
                    value={selectedNegocio}
                    onChange={(e) => setSelectedNegocio(e.target.value)}
                    className={filterFieldClass}
                  >
                    <option value="todos">Todos</option>
                    <option value="venda">Venda</option>
                    <option value="locacao">Aluguel</option>
                    <option value="temporada">Temporada</option>
                  </select>
                </div>
              </div>
              {showFilters && (
                <div className="mt-4 space-y-3 md:hidden">
                  <select
                    value={selectedCidade}
                    onChange={(e) => setSelectedCidade(e.target.value)}
                    className={filterFieldClass}
                  >
                    <option value="todas">Todas as cidades</option>
                    {cidades.map((cidade) => (
                      <option key={cidade} value={cidade}>
                        {cidade}
                      </option>
                    ))}
                  </select>
                  <select
                    value={selectedTipo}
                    onChange={(e) => setSelectedTipo(e.target.value)}
                    className={filterFieldClass}
                  >
                    <option value="todos">Todos os tipos</option>
                    {tipos.map((tipo) => (
                      <option key={tipo} value={tipo}>
                        {tipo}
                      </option>
                    ))}
                  </select>
                  <select
                    value={selectedNegocio}
                    onChange={(e) => setSelectedNegocio(e.target.value)}
                    className={filterFieldClass}
                  >
                    <option value="todos">Todos</option>
                    <option value="venda">Venda</option>
                    <option value="locacao">Aluguel</option>
                    <option value="temporada">Temporada</option>
                  </select>
                </div>
              )}
              {hasActiveFilters && (
                <button onClick={clearAllFilters} className="mt-3 flex items-center gap-2 text-sm text-[#0E3A59]">
                  <X className="w-4 h-4" />
                  <span>Limpar filtros</span>
                </button>
              )}
            </div>
          </section>
        </>
      )}

      {ENABLE_SMART_SEARCH ? (
        <ActiveFiltersBar chips={activeChips} onRemove={handleChipRemove} onEditarBusca={scrollToFiltrosHero} />
      ) : null}

      {/* Resultados — pb extra no mobile quando há CTA fixo nos filtros (hero melhorado) */}
      <section
        id="results-section"
        className={`px-6 py-12 ${USE_ENHANCED_IMOVEIS_HERO ? "pb-24 md:pb-12" : ""}`}
      >
        <div className="max-w-7xl mx-auto">
          {filteredImoveis.length > 0 && (
            <div className="mb-6">
              <p className="text-gray-600">
                Mostrando {Math.min((listPage - 1) * ITEMS_PER_PAGE + 1, filteredImoveis.length)} a{" "}
                {Math.min(listPage * ITEMS_PER_PAGE, filteredImoveis.length)} de {filteredImoveis.length} imóveis
                encontrados
              </p>
            </div>
          )}

          {filteredImoveis.length === 0 ? (
            <>
              <div className="py-12 text-center sm:py-16">
                <p className="mb-2 text-lg text-gray-500">
                  {isCidadeFocada ? `Nenhum imóvel encontrado em ${cidadeAtiva}` : "Nenhum imóvel encontrado"}
                </p>
                <p className="text-gray-400">
                  {isCidadeFocada ? "Tente outra cidade ou ajuste os filtros de busca" : "Tente ajustar os filtros de busca"}
                </p>
                {isCidadeFocada && (
                  <Link
                    href="/imoveis"
                    className="mt-4 inline-flex rounded-lg border border-[#0E3A59]/20 px-4 py-2 text-sm font-medium text-[#0E3A59] transition-colors hover:bg-[#0E3A59] hover:text-white"
                  >
                    Ver todos os imóveis
                  </Link>
                )}
              </div>
              <PersonalizedListingLeadCta variant="empty" />
            </>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {filteredImoveis
                  .slice((listPage - 1) * ITEMS_PER_PAGE, listPage * ITEMS_PER_PAGE)
                  .map((imovel, index) => (
                    <PropertyCard key={imovel.id} imovel={imovel} index={index} />
                  ))}
              </div>

              {/* Paginação */}
              {filteredImoveis.length > ITEMS_PER_PAGE && (
                <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
                  <button
                    onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                    disabled={listPage === 1}
                    className="rounded-lg border border-gray-300 px-4 py-2 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Anterior
                  </button>

                  {Array.from({ length: totalPages }, (_, i) => i + 1)
                    .filter((page) => {
                      return (
                        page === 1 ||
                        page === totalPages ||
                        Math.abs(page - listPage) <= 1
                      );
                    })
                    .map((page, index, array) => (
                      <div key={page} className="flex items-center gap-2">
                        {index > 0 && array[index - 1] !== page - 1 && (
                          <span className="px-2 text-gray-400">...</span>
                        )}
                        <button
                          onClick={() => setCurrentPage(page)}
                          className={`rounded-lg px-4 py-2 transition-colors ${
                            listPage === page
                              ? "bg-[#0E3A59] text-white"
                              : "border border-gray-300 hover:bg-gray-50"
                          }`}
                        >
                          {page}
                        </button>
                      </div>
                    ))}

                  <button
                    onClick={() =>
                      setCurrentPage((prev) =>
                        Math.min(totalPages, prev + 1)
                      )
                    }
                    disabled={listPage === totalPages}
                    className="rounded-lg border border-gray-300 px-4 py-2 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Próxima
                  </button>
                </div>
              )}

              <PersonalizedListingLeadCta variant="footer" />
            </>
          )}

          {listingRecommendationIntent && (isCidadeFocada || selectedCidade !== "todas") && (
            <MaisOpcoesNessaRegiao
              cidade={cidadeAtiva ?? selectedCidade}
              tipo={selectedTipo}
              negocio={selectedNegocio}
              query={searchTerm}
            />
          )}

          {localSeo && (
            <div className="mt-12 rounded-xl border border-gray-200 bg-white px-5 py-6">
              <h2 className="text-base font-semibold text-gray-900">Outras cidades</h2>
              <p className="mt-1 text-sm text-gray-600">
                Páginas dedicadas com anúncios publicados — ajuda a navegação e buscas locais.
              </p>
              <ul className="mt-4 flex flex-wrap gap-2">
                {IMOVEL_LOCAL_CIDADES.filter((c) => c.slug !== localSeo.cidadeSlug).map((c) => (
                  <li key={c.slug}>
                    <Link
                      href={`/imoveis/${c.slug}`}
                      className="inline-flex rounded-lg border border-gray-200 bg-gray-50 px-3 py-1.5 text-sm font-medium text-gray-800 hover:border-[#0E3A59]/40 hover:bg-white"
                    >
                      {c.nome}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>

      {USE_ENHANCED_IMOVEIS_HERO ? (
        <div className="fixed bottom-0 left-0 z-50 w-full border-t border-gray-200 bg-white p-4 shadow md:hidden">
          <button
            type="button"
            onClick={handleBuscarImoveis}
            className="w-full rounded-lg bg-primary py-3 text-sm font-semibold text-white shadow-lg transition hover:opacity-90"
          >
            Buscar imóveis
          </button>
        </div>
      ) : null}
    </div>
  );
}

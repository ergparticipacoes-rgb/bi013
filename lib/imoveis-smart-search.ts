import { CARACTERISTICAS_LABEL_BY_VALUE } from "@/lib/property-caracteristicas";

export type ImoveisFilterSnapshot = {
  isCidadeFocada: boolean;
  cidadeAtiva: string | null;
  selectedCidade: string;
  selectedTipo: string;
  selectedNegocio: string;
  selectedFaixaPreco: string;
  selectedDormitorios: string;
  selectedBanheiros: string;
  selectedVagas: string;
  selectedAreaMin: string;
  selectedCaracteristicas: string[];
  searchTerm: string;
  /** label da faixa selecionada (ex.: "Até R$ 500 mil") */
  faixaPrecoLabel?: string;
};

export type ActiveFilterChip = {
  /** chave lógica para remoção */
  key: string;
  /** id estável para React */
  id: string;
  label: string;
  /** quando key === "caracteristica", slug a remover */
  slug?: string;
};

const NEGOCIO_LABEL: Record<string, string> = {
  venda: "Comprar",
  locacao: "Alugar",
  temporada: "Temporada",
};

/**
 * Lista chips representando filtros ativos (não-default) para a barra Smart Search.
 */
export function getActiveFilters(s: ImoveisFilterSnapshot): ActiveFilterChip[] {
  const chips: ActiveFilterChip[] = [];

  if (s.selectedCidade !== "todas") {
    chips.push({
      key: "cidade",
      id: "cidade",
      label: s.selectedCidade,
    });
  }

  if (s.selectedNegocio !== "todos") {
    chips.push({
      key: "finalidade",
      id: "finalidade",
      label: NEGOCIO_LABEL[s.selectedNegocio] ?? s.selectedNegocio,
    });
  }

  if (s.selectedTipo !== "todos") {
    chips.push({
      key: "tipo",
      id: "tipo",
      label: s.selectedTipo,
    });
  }

  if (s.selectedFaixaPreco !== "todas" && s.faixaPrecoLabel) {
    chips.push({
      key: "faixa",
      id: "faixa",
      label: s.faixaPrecoLabel,
    });
  }

  if (s.selectedDormitorios !== "todos") {
    chips.push({
      key: "quartos",
      id: "quartos",
      label: `${s.selectedDormitorios}+ quartos`,
    });
  }

  if (s.selectedBanheiros !== "todos") {
    chips.push({
      key: "banheiros",
      id: "banheiros",
      label: `${s.selectedBanheiros}+ banheiros`,
    });
  }

  if (s.selectedVagas !== "todos") {
    chips.push({
      key: "vagas",
      id: "vagas",
      label: `${s.selectedVagas}+ vagas`,
    });
  }

  if (s.selectedAreaMin !== "0") {
    chips.push({
      key: "area",
      id: "area",
      label: `Área mín. ${s.selectedAreaMin}m²+`,
    });
  }

  const busca = s.searchTerm.trim();
  if (busca) {
    chips.push({
      key: "busca",
      id: "busca",
      label: `Busca: ${busca.length > 28 ? `${busca.slice(0, 28)}…` : busca}`,
    });
  }

  for (const slug of s.selectedCaracteristicas) {
    chips.push({
      key: "caracteristica",
      id: `caracteristica:${slug}`,
      slug,
      label: CARACTERISTICAS_LABEL_BY_VALUE[slug] ?? slug,
    });
  }

  return chips;
}

export type ImoveisSearchUrlPatch = Partial<{
  cidade: string;
  finalidade: string;
  tipo: string;
  faixa: string;
  quartos: string;
  banheiros: string;
  vagas: string;
  area: string;
  busca: string;
  caracteristicas: string;
}>;

/** Monta query string só com valores “ativos” (omitir defaults). */
export function buildImoveisSearchParams(
  s: ImoveisFilterSnapshot,
  opts?: { includeCaracteristicas?: boolean }
): URLSearchParams {
  const sp = new URLSearchParams();
  const includeCar = opts?.includeCaracteristicas !== false;

  if (s.selectedCidade !== "todas") {
    sp.set("cidade", s.selectedCidade);
  }

  if (s.selectedNegocio !== "todos") sp.set("finalidade", s.selectedNegocio);
  if (s.selectedTipo !== "todos") sp.set("tipo", s.selectedTipo);
  if (s.selectedFaixaPreco !== "todas") sp.set("faixa", s.selectedFaixaPreco);
  if (s.selectedDormitorios !== "todos") sp.set("quartos", s.selectedDormitorios);
  if (s.selectedBanheiros !== "todos") sp.set("banheiros", s.selectedBanheiros);
  if (s.selectedVagas !== "todos") sp.set("vagas", s.selectedVagas);
  if (s.selectedAreaMin !== "0") sp.set("area", s.selectedAreaMin);

  const busca = s.searchTerm.trim();
  if (busca) sp.set("busca", busca);

  if (includeCar && s.selectedCaracteristicas.length) {
    sp.set("caracteristicas", s.selectedCaracteristicas.join(","));
  }

  return sp;
}

/** Lê query inicial (servidor ou cliente) e devolve patch para estado. */
export function parseImoveisSearchParamsRecord(q: Record<string, string | undefined>): ImoveisSearchUrlPatch {
  const get = (k: string) => q[k]?.trim() || undefined;
  return {
    cidade: get("cidade"),
    finalidade: get("finalidade"),
    tipo: get("tipo"),
    faixa: get("faixa"),
    quartos: get("quartos"),
    banheiros: get("banheiros"),
    vagas: get("vagas"),
    area: get("area"),
    busca: get("busca"),
    caracteristicas: get("caracteristicas"),
  };
}

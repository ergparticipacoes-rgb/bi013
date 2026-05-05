import { Suspense } from "react";
import ImoveisContent from "./ImoveisContent";
import { listPublishedImoveis } from "@/lib/properties-service";

/**
 * Sem isto, o Next pode gerar /imoveis estaticamente no `next build` com a lista
 * vazia (Mongo indisponível ou seed ainda não rodado), e o HTML não atualiza em runtime.
 */
export const dynamic = "force-dynamic";

type ImoveisSearchParams = {
  cidade?: string | string[];
  caracteristicas?: string | string[];
  finalidade?: string | string[];
  tipo?: string | string[];
  faixa?: string | string[];
  quartos?: string | string[];
  banheiros?: string | string[];
  vagas?: string | string[];
  area?: string | string[];
  busca?: string | string[];
};

const QUERY_KEYS = [
  "cidade",
  "caracteristicas",
  "finalidade",
  "tipo",
  "faixa",
  "quartos",
  "banheiros",
  "vagas",
  "area",
  "busca",
] as const;

function searchParamsToRecord(sp: ImoveisSearchParams | undefined): Record<string, string> {
  if (!sp) return {};
  const out: Record<string, string> = {};
  for (const k of QUERY_KEYS) {
    const raw = sp[k];
    if (raw == null) continue;
    const v = Array.isArray(raw) ? raw[0] : raw;
    const t = String(v).trim();
    if (t) out[k] = t;
  }
  return out;
}

interface PageImoveisProps {
  searchParams?: ImoveisSearchParams | Promise<ImoveisSearchParams>;
}

function ImoveisLoadingFallback() {
  return (
    <div className="flex min-h-[40vh] items-center justify-center bg-gradient-to-b from-gray-50 to-white px-6 text-gray-500">
      Carregando imóveis…
    </div>
  );
}

export default async function PageImoveis({ searchParams }: PageImoveisProps) {
  const resolvedSearchParams = searchParams ? await searchParams : undefined;
  const cidadeQuery = resolvedSearchParams?.cidade;
  const caracteristicasQuery = resolvedSearchParams?.caracteristicas;
  const cidade = Array.isArray(cidadeQuery) ? cidadeQuery[0] : cidadeQuery;
  const caracteristicasListaBruta = Array.isArray(caracteristicasQuery)
    ? caracteristicasQuery
    : caracteristicasQuery
    ? [caracteristicasQuery]
    : [];
  const caracteristicas = caracteristicasListaBruta
    .flatMap((item) => item.split(","))
    .map((item) => item.trim())
    .filter(Boolean);
  const cidadeNormalizada = cidade?.trim() || undefined;

  const imoveis = await listPublishedImoveis({
    cidade: cidadeNormalizada,
    caracteristicas,
  });

  const initialQuery = searchParamsToRecord(resolvedSearchParams);

  return (
    <Suspense fallback={<ImoveisLoadingFallback />}>
      <ImoveisContent
        imoveis={imoveis}
        cidadeFiltro={cidadeNormalizada}
        caracteristicasFiltro={caracteristicas}
        initialQuery={initialQuery}
      />
    </Suspense>
  );
}

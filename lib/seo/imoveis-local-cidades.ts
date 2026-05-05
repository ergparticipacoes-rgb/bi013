/**
 * URLs canônicas `/imoveis/{slug}` para SEO local.
 * Resolvidas **antes** da busca por slug de imóvel em `findImovelForPublicDetail`
 * (evita colisão com anúncio cujo slug seja igual a uma cidade — raro).
 */

export const IMOVEL_LOCAL_CIDADES = [
  { slug: "praia-grande", nome: "Praia Grande" },
  { slug: "peruibe", nome: "Peruíbe" },
  { slug: "santos", nome: "Santos" },
  { slug: "itanhaem", nome: "Itanhaém" },
  { slug: "guaruja", nome: "Guarujá" },
  { slug: "sao-vicente", nome: "São Vicente" },
  { slug: "bertioga", nome: "Bertioga" },
  { slug: "cubatao", nome: "Cubatão" },
  { slug: "mongagua", nome: "Mongaguá" },
] as const;

const SLUG_SET = new Set<string>(IMOVEL_LOCAL_CIDADES.map((c) => c.slug));

export type ImovelLocalCidadeSlug = (typeof IMOVEL_LOCAL_CIDADES)[number]["slug"];

export function isReservedImovelCidadeSlug(param: string): boolean {
  return SLUG_SET.has(param.toLowerCase().trim());
}

export function cidadeNomeFromImovelSlug(param: string): string {
  const slug = param.toLowerCase().trim();
  const row = IMOVEL_LOCAL_CIDADES.find((c) => c.slug === slug);
  return row?.nome ?? param;
}

/** Lista de slugs para sitemap / documentação. */
export function listImovelLocalCidadeSlugs(): string[] {
  return [...IMOVEL_LOCAL_CIDADES.map((c) => c.slug)];
}

/** Link da vitrine por cidade quando existe página local; senão query string na listagem geral. */
export function imovelListingHrefForCidadeNome(cidade: string): string {
  const t = cidade.trim();
  const hit = IMOVEL_LOCAL_CIDADES.find((c) => c.nome.toLowerCase() === t.toLowerCase());
  if (hit) return `/imoveis/${hit.slug}`;
  return `/imoveis?cidade=${encodeURIComponent(t)}`;
}

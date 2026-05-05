// /data/imoveis-demo.ts

// Busca Imóveis 013 Hub — Dataset v6.0 (Turbopack Safe)

// Autor: Dev Master Partner (Evandro | Master Build)

// Etapa 2: Normalização completa de imagens



/**

 * Lista estática de capas disponíveis.

 * — Essa abordagem elimina o uso de `fs` e garante compatibilidade total com Turbopack.

 * — As imagens devem existir em /public/img/capas/.

 */

const allCoverImages: string[] = [

  "capa-1.webp",

  "capa-2.webp",

  "capa-3.webp",

  "capa-4.webp",

  "capa-5.webp",

  "capa-6.webp",

  "capa-7.webp",

  "capa-8.webp",

  "capa-9.webp",

  "capa-10.webp",

  // adicione ou remova conforme a pasta real

];



let usedImages = new Set<string>();



function getUniqueCoverImage(): string {

  const available = allCoverImages.filter((img) => !usedImages.has(img));



  // Reinicia o ciclo se todas foram usadas

  if (available.length === 0) {

    usedImages.clear();

  }



  const finalPool =

    available.length > 0 ? available : [...allCoverImages].sort(() => Math.random() - 0.5);



  const chosen = finalPool[Math.floor(Math.random() * finalPool.length)];

  usedImages.add(chosen);



  return `/img/capas/${chosen}`;

}



/**

 * Gera array de imagens internas para um imóvel.

 * Formato: /img/internas/{tipo}-{id}-{n}.webp

 * Retorna 3-5 imagens por imóvel.

 */

function generateInternalImages(tipo: string, id: number): string[] {

  const tipoNormalizado = tipo.toLowerCase().replace(/\s+/g, "-");

  const count = 3 + (id % 3); // 3, 4 ou 5 imagens

  const imagens: string[] = [];

  

  for (let i = 1; i <= count; i++) {

    imagens.push(`/img/internas/${tipoNormalizado}-${id}-${i}.webp`);

  }

  

  return imagens;

}



/**

 * Tipagem principal dos imóveis.

 */

export interface ImovelDemo {

  id: number;

  titulo: string;

  localizacao: string;

  preco: string;

  descricao: string;

  dormitorios: number;

  banheiros: number;

  area: number;

  tipo: string;

  capa: string;

  imagens: string[];

  // Campos opcionais para compatibilidade

  slug?: string;

  cidade?: string;

  bairro?: string;

  finalidade?: "venda" | "aluguel" | "temporada";

  isDemo?: boolean;

  isTrending?: boolean;

  valorDiaria?: number;

  minimoDiarias?: number;

  vagas?: number;

}



/**

 * Dataset de imóveis — versão final compatível com Next.js 16 + Turbopack.

 * Etapa 2: Normalizado com capa + imagens internas.

 */

export const imoveisDemo: ImovelDemo[] = [

  {

    id: 1,

    titulo: "Apartamento vista mar - Gonzaga",

    localizacao: "Santos, SP",

    preco: "R$ 850.000",

    descricao: "Amplo apartamento frente ao mar com varanda gourmet e 2 vagas de garagem.",

    dormitorios: 3,

    banheiros: 2,

    area: 120,

    tipo: "Apartamento",

    capa: getUniqueCoverImage(),

    imagens: generateInternalImages("Apartamento", 1),

    slug: "apartamento-vista-mar-gonzaga-santos",

    cidade: "Santos",

    bairro: "Gonzaga",

    finalidade: "venda",

    isDemo: true,

    isTrending: true,

    vagas: 2,

  },

  {

    id: 2,

    titulo: "Cobertura Triplex no Boqueirão",

    localizacao: "Santos, SP",

    preco: "R$ 2.300.000",

    descricao: "Cobertura de alto padrão com piscina privativa e vista panorâmica da cidade.",

    dormitorios: 4,

    banheiros: 4,

    area: 320,

    tipo: "Cobertura",

    capa: getUniqueCoverImage(),

    imagens: generateInternalImages("Cobertura", 2),

    slug: "cobertura-triplex-boqueirao-santos",

    cidade: "Santos",

    bairro: "Boqueirão",

    finalidade: "venda",

    isDemo: true,

    isTrending: true,

    vagas: 3,

  },

  {

    id: 3,

    titulo: "Casa térrea - Jardim Casqueiro",

    localizacao: "Cubatão, SP",

    preco: "R$ 540.000",

    descricao: "Casa com quintal espaçoso, edícula nos fundos e portão automático.",

    dormitorios: 3,

    banheiros: 2,

    area: 180,

    tipo: "Casa",

    capa: getUniqueCoverImage(),

    imagens: generateInternalImages("Casa", 3),

    slug: "casa-terrea-jardim-casqueiro-cubatao",

    cidade: "Cubatão",

    bairro: "Jardim Casqueiro",

    finalidade: "venda",

    isDemo: true,

    vagas: 2,

  },

  {

    id: 4,

    titulo: "Apartamento moderno - Ponta da Praia",

    localizacao: "Santos, SP",

    preco: "R$ 980.000",

    descricao: "Apartamento reformado, vista livre, portaria 24h e lazer completo.",

    dormitorios: 2,

    banheiros: 2,

    area: 90,

    tipo: "Apartamento",

    capa: getUniqueCoverImage(),

    imagens: generateInternalImages("Apartamento", 4),

    slug: "apartamento-moderno-ponta-da-praia-santos",

    cidade: "Santos",

    bairro: "Ponta da Praia",

    finalidade: "venda",

    isDemo: true,

    vagas: 2,

  },

  {

    id: 5,

    titulo: "Casa em condomínio fechado - Praia Grande",

    localizacao: "Praia Grande, SP",

    preco: "R$ 760.000",

    descricao: "Casa moderna em condomínio fechado com piscina e segurança 24h.",

    dormitorios: 3,

    banheiros: 3,

    area: 200,

    tipo: "Casa",

    capa: getUniqueCoverImage(),

    imagens: generateInternalImages("Casa", 5),

    slug: "casa-condominio-fechado-praia-grande",

    cidade: "Praia Grande",

    bairro: "Centro",

    finalidade: "venda",

    isDemo: true,

    vagas: 2,

  },

  {

    id: 6,

    titulo: "Studio mobiliado - Centro de Santos",

    localizacao: "Santos, SP",

    preco: "R$ 380.000",

    descricao: "Studio compacto e mobiliado, ideal para investidores e estudantes.",

    dormitorios: 1,

    banheiros: 1,

    area: 45,

    tipo: "Studio",

    capa: getUniqueCoverImage(),

    imagens: generateInternalImages("Studio", 6),

    slug: "studio-mobiliado-centro-santos",

    cidade: "Santos",

    bairro: "Centro",

    finalidade: "venda",

    isDemo: true,

    vagas: 1,

  },

  {

    id: 7,

    titulo: "Cobertura linear - Vila Belmiro",

    localizacao: "Santos, SP",

    preco: "R$ 1.150.000",

    descricao: "Cobertura linear com área gourmet, churrasqueira e amplo terraço.",

    dormitorios: 3,

    banheiros: 3,

    area: 210,

    tipo: "Cobertura",

    capa: getUniqueCoverImage(),

    imagens: generateInternalImages("Cobertura", 7),

    slug: "cobertura-linear-vila-belmiro-santos",

    cidade: "Santos",

    bairro: "Vila Belmiro",

    finalidade: "venda",

    isDemo: true,

    vagas: 2,

  },

  {

    id: 8,

    titulo: "Apartamento compacto - Av. Ana Costa",

    localizacao: "Santos, SP",

    preco: "R$ 430.000",

    descricao: "Apartamento prático, ideal para quem busca localização central e conforto.",

    dormitorios: 2,

    banheiros: 1,

    area: 65,

    tipo: "Apartamento",

    capa: getUniqueCoverImage(),

    imagens: generateInternalImages("Apartamento", 8),

    slug: "apartamento-compacto-ana-costa-santos",

    cidade: "Santos",

    bairro: "Av. Ana Costa",

    finalidade: "venda",

    isDemo: true,

    vagas: 1,

  },

  {

    id: 9,

    titulo: "Apartamento para aluguel - Praia do Gonzaga",

    localizacao: "Santos, SP",

    preco: "R$ 2.500",

    descricao: "Apartamento mobiliado, próximo à praia, ideal para aluguel mensal.",

    dormitorios: 2,

    banheiros: 1,

    area: 70,

    tipo: "Apartamento",

    capa: getUniqueCoverImage(),

    imagens: generateInternalImages("Apartamento", 9),

    slug: "apartamento-aluguel-praia-gonzaga-santos",

    cidade: "Santos",

    bairro: "Gonzaga",

    finalidade: "aluguel",

    isDemo: true,

    isTrending: true,

    vagas: 1,

  },

  {

    id: 10,

    titulo: "Casa para temporada - Praia Grande",

    localizacao: "Praia Grande, SP",

    preco: "R$ 0",

    descricao: "Casa completa para temporada, com piscina e churrasqueira, ideal para férias.",

    dormitorios: 4,

    banheiros: 3,

    area: 250,

    tipo: "Casa",

    capa: getUniqueCoverImage(),

    imagens: generateInternalImages("Casa", 10),

    slug: "casa-temporada-praia-grande",

    cidade: "Praia Grande",

    bairro: "Canto do Forte",

    finalidade: "temporada",

    isDemo: true,

    isTrending: true,

    valorDiaria: 350,

    minimoDiarias: 3,

    vagas: 2,

  },

];



// Garantir que imagens nunca estejam vazias - usar capa como fallback

imoveisDemo.forEach((imovel) => {

  if (!imovel.imagens || imovel.imagens.length === 0) {

    imovel.imagens = [imovel.capa];

  }

});



/**

 * Função compatível com versões anteriores.

 * Mantida para retrocompatibilidade com componentes existentes.

 */

export function getImoveisDemo(): ImovelDemo[] {

  return imoveisDemo;

}

// data/imoveis-demo-expanded.ts
// Busca Imóveis 013 Hub — Dataset Expandido v6.0
// 90 imóveis gerados programaticamente (9 cidades × 10).
// Imagens DEMO: ver `lib/demo-image-paths.ts` (paths alinhados a `public/img/`).

import { buildDemoInternalImagePaths, getDemoCapaUrl } from "@/lib/demo-image-paths";

export interface Imovel {
  /** Numérico legado (demo) ou string ObjectId (Mongo) */
  id: number | string;
  titulo: string;
  tipo_negocio: "venda" | "locacao" | "temporada";
  cidade: string;
  tipo: string;
  preco: string;
  area: number;
  dormitorios: number;
  banheiros: number;
  vagas: number;
  capa: string;
  imagens: string[];
  imagensInternas?: string[];
  /** URL do YouTube para embed na página pública (`externalVideoUrl` no Mongo). */
  externalVideoUrl?: string;
  /** Alias legado retornado por algumas rotas. */
  videoUrl?: string;
  descricao: string;
  endereco: string;
  bairro?: string;
  slug?: string;
  /** Preenchido quando origem é Mongo */
  contato?: {
    nome?: string;
    telefone?: string;
    whatsapp?: string;
    email?: string;
    userId?: string;
  };
  /** Nome da conta do dono (detalhe público) — fallback quando `contato.nome` vazio. */
  user?: { name?: string };
  /** ISO 8601 — apenas anúncios vindos do Mongo com `timestamps` */
  createdAt?: string;
  updatedAt?: string;
  /** ISO 8601 — expiração de anúncios avulsos. */
  expiresAt?: string;
  destaque?: boolean;
  caracteristicas?: string[];
  /** Origem demo no Mongo */
  isDemo?: boolean;
  /** ObjectId do dono (Mongo), de `userId` ou `contato.userId` — perfil público */
  ownerUserId?: string;
}

const CIDADES = [
  "Santos", "São Vicente", "Praia Grande", "Mongaguá", 
  "Itanhaém", "Peruíbe", "Guarujá", "Bertioga", "Cubatão"
];

const TIPOS = ["apartamento", "casa", "cobertura", "studio", "kitnet", "sobrado"];

const TIPOS_NEGOCIO: ("venda" | "locacao" | "temporada")[] = ["venda", "locacao", "temporada"];

const IMOVEIS_POR_CIDADE = 10; // 90 imóveis no total (9 cidades × 10 imóveis)

// Função para gerar preço baseado no tipo de negócio e tipo de imóvel
function generatePreco(tipoNegocio: string, tipo: string, area: number): string {
  let basePrice = 0;
  
  // Preço base por tipo
  if (tipo === "cobertura") basePrice = area * 8000;
  else if (tipo === "sobrado") basePrice = area * 7000;
  else if (tipo === "apartamento") basePrice = area * 6000;
  else if (tipo === "casa") basePrice = area * 5000;
  else if (tipo === "kitnet") basePrice = area * 3500;
  else basePrice = area * 4000; // studio
  
  // Ajuste por tipo de negócio
  if (tipoNegocio === "locacao") {
    basePrice = basePrice / 300; // Aluguel mensal
  } else if (tipoNegocio === "temporada") {
    basePrice = basePrice / 1000; // Diária
  }
  
  // Formatar preço
  if (tipoNegocio === "venda") {
    return `R$ ${Math.round(basePrice).toLocaleString('pt-BR')}`;
  } else if (tipoNegocio === "locacao") {
    return `R$ ${Math.round(basePrice).toLocaleString('pt-BR')}/mês`;
  } else {
    return `R$ ${Math.round(basePrice).toLocaleString('pt-BR')}/dia`;
  }
}

// Função para gerar descrição
function generateDescricao(tipo: string, cidade: string, tipoNegocio: string): string {
  const descricoes: Record<string, string> = {
    apartamento: `Apartamento moderno em ${cidade}, ideal para ${tipoNegocio === "venda" ? "investimento ou moradia" : tipoNegocio === "locacao" ? "aluguel mensal" : "temporada"}. Localização privilegiada com fácil acesso às principais vias e comércio.`,
    casa: `Casa espaçosa em ${cidade}, perfeita para ${tipoNegocio === "venda" ? "famílias" : tipoNegocio === "locacao" ? "aluguel residencial" : "férias"}. Área externa generosa e acabamento de qualidade.`,
    cobertura: `Cobertura de alto padrão em ${cidade}, com vista panorâmica e acabamentos luxuosos. Ideal para ${tipoNegocio === "venda" ? "investimento premium" : tipoNegocio === "locacao" ? "aluguel executivo" : "temporada de luxo"}.`,
    studio: `Studio compacto e funcional em ${cidade}, perfeito para ${tipoNegocio === "venda" ? "primeiro imóvel ou investimento" : tipoNegocio === "locacao" ? "aluguel estudantil" : "temporada curta"}.`,
    kitnet: `Kitnet econômica em ${cidade}, ideal para ${tipoNegocio === "venda" ? "investimento inicial" : tipoNegocio === "locacao" ? "aluguel acessível" : "temporada econômica"}. Espaço otimizado e funcional.`,
    sobrado: `Sobrado espaçoso em ${cidade}, perfeito para ${tipoNegocio === "venda" ? "famílias grandes" : tipoNegocio === "locacao" ? "aluguel residencial amplo" : "férias em família"}. Múltiplos ambientes e área de lazer.`
  };
  
  return descricoes[tipo] || `Imóvel em ${cidade} para ${tipoNegocio}.`;
}

// Função para gerar endereço
function generateEndereco(cidade: string, id: number): string {
  const ruas = [
    "Av. Beira Mar", "Rua da Praia", "Av. Atlântica", "Rua do Comércio",
    "Av. Principal", "Rua das Flores", "Av. Central", "Rua do Sol"
  ];
  const rua = ruas[id % ruas.length];
  const numero = 100 + (id % 900);
  return `${rua}, ${numero}, ${cidade} - SP`;
}

// Função para gerar bairros por cidade
function getBairro(cidade: string, id: number): string {
  const bairros: Record<string, string[]> = {
    "Santos": ["Gonzaga", "Ponta da Praia", "Boqueirão", "Aparecida", "Embaré"],
    "São Vicente": ["Centro", "Vila Voturuá", "Parque Bitaru", "Samaritá"],
    "Praia Grande": ["Ocian", "Canto do Forte", "Tupi", "Aviação"],
    "Mongaguá": ["Centro", "Vila São Paulo", "Jardim Itaoca"],
    "Itanhaém": ["Centro", "Cibratel", "Suarão"],
    "Peruíbe": ["Centro", "Guaraú", "Itararé"],
    "Guarujá": ["Enseada", "Pitangueiras", "Astúrias"],
    "Bertioga": ["Centro", "Riviera de São Lourenço"],
    "Cubatão": ["Centro", "Vila Nova", "Jardim Casqueiro"]
  };
  
  const listaBairros = bairros[cidade] || ["Centro"];
  return listaBairros[id % listaBairros.length];
}

// Função principal para gerar todos os imóveis
export function generateImoveis(): Imovel[] {
  const imoveis: Imovel[] = [];
  let globalId = 1;
  
  for (const cidade of CIDADES) {
    for (let i = 0; i < IMOVEIS_POR_CIDADE; i++) {
      const tipo = TIPOS[globalId % TIPOS.length];
      // Distribuição por cidade (10 unidades): 4 venda, 3 locação, 3 temporada
      const negocioIndex = i % 10;
      let tipoNegocio: "venda" | "locacao" | "temporada";
      if (negocioIndex < 4) tipoNegocio = "venda";
      else if (negocioIndex < 7) tipoNegocio = "locacao";
      else tipoNegocio = "temporada";
      
      // Área variável por tipo
      let areaBase = 90;
      if (tipo === "cobertura") areaBase = 200;
      else if (tipo === "sobrado") areaBase = 180;
      else if (tipo === "casa") areaBase = 150;
      else if (tipo === "apartamento") areaBase = 90;
      else if (tipo === "kitnet") areaBase = 35;
      else areaBase = 45; // studio
      const area = areaBase + (globalId % 50);
      
      // Dormitórios, banheiros e vagas
      let dormitorios = 2;
      if (tipo === "studio" || tipo === "kitnet") dormitorios = 1;
      else if (tipo === "cobertura" || tipo === "sobrado") dormitorios = 4;
      else if (tipo === "apartamento") dormitorios = 2 + (globalId % 2);
      else dormitorios = 3; // casa
      
      const banheiros = tipo === "studio" || tipo === "kitnet" ? 1 : dormitorios - (globalId % 2);
      const vagas = tipo === "studio" || tipo === "kitnet" ? 0 : tipo === "cobertura" || tipo === "sobrado" ? 3 : 1 + (globalId % 2);
      
      const bairro = getBairro(cidade, globalId);
      const titulo = `${tipo.charAt(0).toUpperCase() + tipo.slice(1)} ${tipoNegocio === "venda" ? "à venda" : tipoNegocio === "locacao" ? "para alugar" : "para temporada"} - ${bairro}`;
      const slug = `${tipo}-${bairro.toLowerCase().replace(/\s+/g, "-")}-${cidade.toLowerCase().replace(/\s+/g, "-")}-${globalId}`;
      
      // Preparar objeto do imóvel
      const imovelData: Imovel = {
        id: globalId,
        titulo,
        tipo_negocio: tipoNegocio,
        cidade,
        tipo,
        preco: generatePreco(tipoNegocio, tipo, area),
        area,
        dormitorios,
        banheiros,
        vagas,
        capa: getDemoCapaUrl(globalId, tipo, cidade),
        imagens: buildDemoInternalImagePaths(tipo, globalId, cidade),
        descricao: generateDescricao(tipo, cidade, tipoNegocio),
        endereco: generateEndereco(cidade, globalId),
        bairro,
        slug
      };

      imoveis.push(imovelData);
      
      globalId++;
    }
  }
  
  return imoveis;
}

// Exportar dataset gerado
export const imoveisDemo: Imovel[] = generateImoveis();

// Função de busca
export function getImoveisDemo(): Imovel[] {
  return imoveisDemo;
}

// Função para buscar por ID
export function getImovelById(id: number): Imovel | undefined {
  return imoveisDemo.find(imovel => imovel.id === id);
}

// Função para buscar por slug
export function getImovelBySlug(slug: string): Imovel | undefined {
  return imoveisDemo.find(imovel => imovel.slug === slug);
}


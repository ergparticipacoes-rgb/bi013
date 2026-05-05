export interface Property {
  id: string;
  slug: string;
  tipo: string;
  cidade: string;
  bairro: string;
  preco: number;
  quartos: number;
  vagas: number;
  metragem: number;
  imagens: string[];
}

export const mockProperties: Property[] = [
  {
    id: "1",
    slug: "apartamento-2-dorm-santos",
    tipo: "Apartamento",
    cidade: "Santos",
    bairro: "Gonzaga",
    preco: 450000,
    quartos: 2,
    vagas: 1,
    metragem: 65,
    imagens: ["/images/property-1.jpg"],
  },
  {
    id: "2",
    slug: "casa-3-dorm-praia-grande",
    tipo: "Casa",
    cidade: "Praia Grande",
    bairro: "Ocian",
    preco: 680000,
    quartos: 3,
    vagas: 2,
    metragem: 120,
    imagens: ["/images/property-2.jpg"],
  },
  {
    id: "3",
    slug: "apartamento-1-dorm-santos",
    tipo: "Apartamento",
    cidade: "Santos",
    bairro: "Ponta da Praia",
    preco: 320000,
    quartos: 1,
    vagas: 1,
    metragem: 45,
    imagens: ["/images/property-3.jpg"],
  },
  {
    id: "4",
    slug: "casa-4-dorm-sao-vicente",
    tipo: "Casa",
    cidade: "São Vicente",
    bairro: "Vila Voturuá",
    preco: 850000,
    quartos: 4,
    vagas: 3,
    metragem: 180,
    imagens: ["/images/property-4.jpg"],
  },
  {
    id: "5",
    slug: "apartamento-2-dorm-guaruja",
    tipo: "Apartamento",
    cidade: "Guarujá",
    bairro: "Enseada",
    preco: 520000,
    quartos: 2,
    vagas: 1,
    metragem: 72,
    imagens: ["/images/property-5.jpg"],
  },
  {
    id: "6",
    slug: "casa-3-dorm-itanhaem",
    tipo: "Casa",
    cidade: "Itanhaém",
    bairro: "Cibratel",
    preco: 580000,
    quartos: 3,
    vagas: 2,
    metragem: 110,
    imagens: ["/images/property-6.jpg"],
  },
  {
    id: "7",
    slug: "apartamento-3-dorm-praia-grande",
    tipo: "Apartamento",
    cidade: "Praia Grande",
    bairro: "Vila Tupi",
    preco: 420000,
    quartos: 3,
    vagas: 1,
    metragem: 85,
    imagens: ["/images/property-7.jpg"],
  },
  {
    id: "8",
    slug: "casa-2-dorm-mongagua",
    tipo: "Casa",
    cidade: "Mongaguá",
    bairro: "Centro",
    preco: 380000,
    quartos: 2,
    vagas: 2,
    metragem: 95,
    imagens: ["/images/property-8.jpg"],
  },
];


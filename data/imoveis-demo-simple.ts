// data/imoveis-demo-simple.ts

import { buildDemoInternalImagePaths, getDemoCapaUrl } from "@/lib/demo-image-paths";

export interface Imovel {
  id: number;
  titulo: string;
  cidade: string;
  tipo: string;
  preco: string;
  capa: string;
  imagens: string[];
}

export const imoveisDemo: Imovel[] = [
  {
    id: 1,
    titulo: "Apartamento à Beira-Mar",
    cidade: "Santos",
    tipo: "Apartamento",
    preco: "R$ 1.250.000",
    capa: getDemoCapaUrl(1, "apartamento", "Santos"),
    imagens: buildDemoInternalImagePaths("apartamento", 1, "Santos"),
  },
  {
    id: 2,
    titulo: "Cobertura Duplex Vista Mar",
    cidade: "Guarujá",
    tipo: "Cobertura",
    preco: "R$ 2.450.000",
    capa: getDemoCapaUrl(2, "cobertura", "Guarujá"),
    imagens: buildDemoInternalImagePaths("cobertura", 2, "Guarujá"),
  },
  {
    id: 3,
    titulo: "Casa com Piscina e Jardim",
    cidade: "Praia Grande",
    tipo: "Casa",
    preco: "R$ 890.000",
    capa: getDemoCapaUrl(3, "casa", "Praia Grande"),
    imagens: buildDemoInternalImagePaths("casa", 3, "Praia Grande"),
  },
];

export function getImoveisDemo(): Imovel[] {
  return imoveisDemo;
}

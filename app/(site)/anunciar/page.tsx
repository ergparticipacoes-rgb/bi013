import { Metadata } from "next";
import AnunciarContent from "./AnunciarContent";

export const metadata: Metadata = {
  title: "Anuncie seu imóvel | Busca Imóveis 013",
  description:
    "Particular ou profissional: anuncie na Baixada Santista. Cadastro simples e planos para corretores e imobiliárias.",
};

export default function AnunciarPage() {
  return <AnunciarContent />;
}

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Descubra 013 | Histórias e Tendências da Baixada Santista",
  description: "Descubra histórias, dicas e tendências sobre o mercado imobiliário e o estilo de vida da região 013 com a Busca Imóveis 013®.",
  openGraph: {
    title: "Descubra 013 - Conteúdos Exclusivos da Busca Imóveis 013®",
    description: "Tendências, dicas e histórias reais do mercado imobiliário e estilo de vida da Baixada Santista.",
    type: "article",
    locale: "pt_BR",
  },
};

export default function BlogLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}


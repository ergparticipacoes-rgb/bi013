import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Imóveis para Temporada na Baixada Santista | Busca Imóveis 013",
  description: "Encontre casas e apartamentos para temporada na Baixada Santista e Litoral Sul-SP. Aluguel por diária com conforto e segurança.",
  openGraph: {
    title: "Imóveis para Temporada na Baixada Santista | Busca Imóveis 013",
    description: "Casas e apartamentos para curtir o litoral com conforto e segurança.",
    type: "website",
    locale: "pt_BR",
  },
};

export default function TemporadaLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <head>
        <meta name="robots" content="noindex, follow" data-demo="true" />
      </head>
      {children}
    </>
  );
}


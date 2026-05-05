import type { Metadata } from "next";

const listingCanonical =
  `${(process.env.NEXT_PUBLIC_BASE_URL || "https://buscaimoveis013.com.br").replace(/\/$/, "")}/imoveis`;

export const metadata: Metadata = {
  title: "Imóveis na Baixada Santista e Litoral Sul-SP | Busca Imóveis 013",
  description: "Explore os melhores imóveis da Baixada Santista e Litoral Sul-SP — prontos para você encontrar o imóvel ideal. Veja como é fácil publicar o seu também.",
  alternates: {
    canonical: listingCanonical,
  },
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    title: "Imóveis na Baixada Santista e Litoral Sul-SP | Busca Imóveis 013",
    description: "Explore os melhores imóveis da Baixada Santista e Litoral Sul-SP.",
    type: "website",
    locale: "pt_BR",
    url: listingCanonical,
  },
};

export default function ImoveisLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}


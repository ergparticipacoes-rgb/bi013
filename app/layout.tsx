import "./globals.css";

import SiteChrome from "@/components/SiteChrome";
import PwaManager from "@/components/PwaManager";
import SessionRuntime from "@/components/auth/SessionRuntime";

import CSSLoader from "@/components/CSSLoader";

import MetaPixel from "@/components/MetaPixel";

import type { Metadata, Viewport } from "next";
import { Inter, Playfair_Display } from "next/font/google";

const inter = Inter({
  subsets: ["latin", "latin-ext"],
  variable: "--font-inter",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin", "latin-ext"],
  variable: "--font-playfair",
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {

  title: "Busca Imóveis 013 — A inteligência imobiliária da Baixada Santista",

  description: "A plataforma premium de imóveis da Baixada Santista. Encontre, anuncie e viva sua melhor experiência imobiliária com tecnologia, confiança e design.",
  manifest: "/manifest.json",
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
    apple: [{ url: "/icon.svg", sizes: "180x180", type: "image/svg+xml" }],
  },

  keywords: [

    "imóveis Baixada Santista",

    "apartamentos Santos",

    "casas Guarujá",

    "imobiliárias Praia Grande",

    "imóveis 013",

    "imóveis litoral paulista",

    "comprar imóvel Santos",

    "alugar apartamento Guarujá"

  ],

  authors: [{ name: "Busca Imóveis 013" }],

  creator: "Busca Imóveis 013",

  publisher: "Busca Imóveis 013",

  formatDetection: {

    email: false,

    address: false,

    telephone: false,

  },

  metadataBase: new URL("https://buscaimoveis013.com.br"),

  alternates: {

    canonical: "/",

  },

  openGraph: {

    title: "Busca Imóveis 013 — A inteligência imobiliária da Baixada Santista",

    description: "A plataforma premium de imóveis da Baixada Santista. Encontre, anuncie e viva sua melhor experiência imobiliária.",

    url: "https://buscaimoveis013.com.br",

    siteName: "Busca Imóveis 013",

    images: [

      { url: "/images/og-banner.webp", width: 1200, height: 630, alt: "Busca Imóveis 013 — Imóveis Premium" },

    ],

    locale: "pt_BR",

    type: "website",

  },

  twitter: {

    card: "summary_large_image",

    title: "Busca Imóveis 013 — A inteligência imobiliária da Baixada Santista",

    description: "A plataforma premium de imóveis da Baixada Santista.",

    images: ["/images/og-banner.webp"],

  },

  robots: {

    index: true,

    follow: true,

    googleBot: {

      index: true,

      follow: true,

      "max-video-preview": -1,

      "max-image-preview": "large",

      "max-snippet": -1,

    },

  },

  verification: {

    // Adicione aqui códigos de verificação quando disponíveis

    // google: "seu-codigo-google",

    // yandex: "seu-codigo-yandex",

  },

};

export const viewport: Viewport = {
  themeColor: "#1C7C64",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": ["RealEstateAgent", "LocalBusiness"],
    "name": "Busca Imóveis 013",
    "description": "A plataforma premium de imóveis da Baixada Santista e Litoral Sul-SP",
    "url": "https://buscaimoveis013.com.br",
    "logo": "https://buscaimoveis013.com.br/images/logo.webp",
    "image": "https://buscaimoveis013.com.br/images/og-banner.webp",
    "address": {
      "@type": "PostalAddress",
      "addressRegion": "São Paulo",
      "addressCountry": "BR"
    },
    "areaServed": [
      {
        "@type": "City",
        "name": "Santos"
      },
      {
        "@type": "City",
        "name": "Guarujá"
      },
      {
        "@type": "City",
        "name": "Praia Grande"
      },
      {
        "@type": "City",
        "name": "São Vicente"
      },
      {
        "@type": "City",
        "name": "Itanhaém"
      },
      {
        "@type": "City",
        "name": "Peruíbe"
      },
      {
        "@type": "City",
        "name": "Mongaguá"
      },
      {
        "@type": "City",
        "name": "Bertioga"
      },
      {
        "@type": "City",
        "name": "Cubatão"
      }
    ],
    "sameAs": [
      "https://www.facebook.com/buscaimoveis013",
      "https://www.instagram.com/buscaimoveis013",
      "https://www.youtube.com/buscaimoveis013"
    ],
    "priceRange": "$$",
    "telephone": "+55-13-XXXX-XXXX"
  };



  return (

    <html
      lang="pt-BR"
      className={`${inter.variable} ${playfair.variable} scroll-smooth dark`}
      dir="ltr"
      data-scroll-behavior="smooth"
    >

      <head>
        {/* Meta Viewport completo para responsividade */}
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
        
        {/* PWA Meta Tags */}
        <meta name="application-name" content="Busca Imóveis 013" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="apple-mobile-web-app-title" content="BI013" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="msapplication-TileColor" content="#0D3B66" />
        <meta name="msapplication-config" content="/browserconfig.xml" />
        
        {/* Manifest */}
        <link rel="manifest" href="/manifest.json" />
        
        {/* Apple Touch Icons */}
        <link rel="apple-touch-icon" sizes="72x72" href="/icons/icon-72x72.png" />
        <link rel="apple-touch-icon" sizes="96x96" href="/icons/icon-96x96.png" />
        <link rel="apple-touch-icon" sizes="128x128" href="/icons/icon-128x128.png" />
        <link rel="apple-touch-icon" sizes="144x144" href="/icons/icon-144x144.png" />
        <link rel="apple-touch-icon" sizes="152x152" href="/icons/icon-152x152.png" />
        <link rel="apple-touch-icon" sizes="192x192" href="/icons/icon-192x192.png" />
        <link rel="apple-touch-icon" sizes="384x384" href="/icons/icon-384x384.png" />
        <link rel="apple-touch-icon" sizes="512x512" href="/icons/icon-512x512.png" />
        
        {/* Preload da imagem do Hero para LCP otimizado - Crítico para performance */}
        <link rel="preload" href="/images/hero-praia.webp" as="image" fetchPriority="high" type="image/webp" />
        
        {/* DNS Prefetch para recursos externos */}
        <link rel="preconnect" href="https://images.unsplash.com" crossOrigin="anonymous" />
        
        {/* Prefetch de rotas críticas */}
        <link rel="prefetch" href="/imoveis" as="document" />
        <link rel="prefetch" href="/descubra013" as="document" />
        <link rel="prefetch" href="/anunciar" as="document" />
      </head>

      <body className="min-h-screen flex flex-col font-sans antialiased overflow-x-hidden" style={{ overflowY: 'visible' }}>

        <CSSLoader />

        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
                    const stored = localStorage.getItem('theme');
                    const theme = stored || 'dark';
                    if (typeof document !== 'undefined') {
                      if (theme === 'dark') {
                        document.documentElement.classList.add('dark');
                      } else {
                        document.documentElement.classList.remove('dark');
                      }
                    }
                  }
                } catch (e) {
                  if (typeof document !== 'undefined') {
                    document.documentElement.classList.add('dark');
                  }
                }
              })();
            `,
          }}
        />

        <script

          type="application/ld+json"

          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}

        />

        <MetaPixel />
        <PwaManager />
        <SessionRuntime />

        <SiteChrome>{children}</SiteChrome>

      </body>

    </html>

  );

}

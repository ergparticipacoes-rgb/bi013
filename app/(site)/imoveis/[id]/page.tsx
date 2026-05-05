import { notFound } from "next/navigation";
import type { Imovel } from "@/data/imoveis-demo-expanded";
import PropertyDetailContent from "./PropertyDetailContent";
import ImoveisContent from "../ImoveisContent";
import { Metadata } from "next";
import { findImovelForPublicDetail, listPublishedImoveisByCity } from "@/lib/properties-service";
import {
  cidadeNomeFromImovelSlug,
  isReservedImovelCidadeSlug,
} from "@/lib/seo/imoveis-local-cidades";

interface PageProps {
  params: Promise<{ id: string }>;
}

const defaultSite =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
  process.env.NEXT_PUBLIC_BASE_URL?.replace(/\/$/, "") ||
  "https://buscaimoveis013.com.br";

const defaultPreviewImage = "/images/preview-imovel-destaque.png";

function toAbsoluteUrl(urlOrPath: string): string {
  if (/^https?:\/\//i.test(urlOrPath)) {
    return urlOrPath;
  }
  const normalizedPath = urlOrPath.startsWith("/") ? urlOrPath : `/${urlOrPath}`;
  return `${defaultSite}${normalizedPath}`;
}

function formatPriceBr(preco: string | number | undefined): string {
  if (preco === undefined || preco === null) return "Sob consulta";
  const precoStr = String(preco).trim();
  const numeric = Number(precoStr.replace(/[^\d]/g, ""));
  if (!Number.isFinite(numeric) || numeric <= 0) {
    return precoStr || "Sob consulta";
  }
  return `R$ ${numeric.toLocaleString("pt-BR")}`;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const idNorm = id.toLowerCase().trim();

  if (isReservedImovelCidadeSlug(idNorm)) {
    const cidade = cidadeNomeFromImovelSlug(idNorm);
    const title = `Imóveis em ${cidade} | Busca Imóveis 013`;
    const description = `Anúncios publicados em ${cidade} e região — casas, apartamentos e temporada. Busca Imóveis 013 conecta você a imóveis reais na Baixada Santista e Litoral Sul-SP.`;
    const canonical = `${defaultSite}/imoveis/${idNorm}`;
    return {
      title,
      description,
      alternates: { canonical },
      robots: { index: true, follow: true },
      openGraph: {
        title,
        description,
        type: "website",
        locale: "pt_BR",
        url: canonical,
      },
    };
  }

  const imovel: Imovel | null = await findImovelForPublicDetail(id);

  if (!imovel) {
    return {
      title: "Imóvel não encontrado | Busca Imóveis 013",
    };
  }

  const canonical = `${defaultSite}/imoveis/${encodeURIComponent(String(imovel.id ?? id))}`;
  const title = `${imovel.titulo} | Busca Imóveis 013`;
  const preco = formatPriceBr(imovel.preco);
  const bairro = imovel.bairro?.trim() || "Bairro não informado";
  const description = `${preco} • ${bairro}, ${imovel.cidade}. Veja fotos, detalhes e fale com o anunciante.`;
  const imageUrl = toAbsoluteUrl(imovel.capa || defaultPreviewImage);

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: "Busca Imóveis 013",
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: imovel.titulo,
        },
      ],
      locale: "pt_BR",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [imageUrl],
    },
  };
}

export default async function PropertyDetailPage({ params }: PageProps) {
  const { id } = await params;
  const idNorm = id.toLowerCase().trim();

  if (isReservedImovelCidadeSlug(idNorm)) {
    const cidade = cidadeNomeFromImovelSlug(idNorm);
    const imoveis = await listPublishedImoveisByCity(cidade);
    return (
      <ImoveisContent
        imoveis={imoveis}
        localSeo={{ cidadeNome: cidade, cidadeSlug: idNorm }}
      />
    );
  }

  const imovel: Imovel | null = await findImovelForPublicDetail(id);

  if (!imovel) {
    notFound();
  }

  return <PropertyDetailContent imovel={imovel} />;
}

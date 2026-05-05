import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { FaWhatsapp } from "react-icons/fa";
import { ArrowLeft, MapPin } from "lucide-react";
import { getPublicAdvertiserPageData } from "@/lib/public-advertiser";
import PropertyCard from "@/app/(site)/imoveis/components/PropertyCard";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const data = await getPublicAdvertiserPageData(id);
  if (!data) {
    return { title: "Anunciante | Busca Imóveis 013" };
  }
  return {
    title: `${data.nome} — anúncios na Busca Imóveis 013`,
    description: `Imóveis publicados por ${data.nome} na Busca Imóveis 013.`,
    robots: { index: true, follow: true },
  };
}

export default async function AnunciantePublicPage({ params }: PageProps) {
  const { id } = await params;
  const data = await getPublicAdvertiserPageData(id);
  if (!data) notFound();

  const waBody = encodeURIComponent(
    `Olá, ${data.nome}! Vi seu perfil na Busca Imóveis 013 e gostaria de falar sobre imóveis.`
  );
  const waHref = data.whatsappDigits ? `https://wa.me/${data.whatsappDigits}?text=${waBody}` : null;

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      <div className="border-b border-gray-200 bg-white/90 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-4 py-4 sm:px-6">
          <Link
            href="/imoveis"
            className="inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-[#0E3A59] hover:underline"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden />
            Voltar aos imóveis
          </Link>
        </div>
      </div>

      <header className="mx-auto max-w-6xl px-4 pb-8 pt-10 sm:px-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">Anunciante</p>
        <h1 className="mt-1 text-3xl font-bold text-gray-900 sm:text-4xl">{data.nome}</h1>
        {data.tipoLabel && (
          <p className="mt-2 inline-flex rounded-full bg-gray-100 px-3 py-1 text-sm font-medium text-gray-700">
            {data.tipoLabel}
          </p>
        )}
        {waHref && (
          <div className="mt-6">
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#25D366] px-6 py-3 text-sm font-bold text-white shadow-md transition-colors hover:bg-[#1EBE59]"
            >
              <FaWhatsapp className="h-5 w-5 shrink-0" aria-hidden />
              WhatsApp
            </a>
          </div>
        )}
      </header>

      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        <div className="mb-6 flex items-center gap-2 text-gray-700">
          <MapPin className="h-5 w-5 shrink-0 text-[#0E3A59]" aria-hidden />
          <h2 className="text-lg font-semibold text-gray-900">
            Imóveis publicados ({data.imoveis.length})
          </h2>
        </div>
        {data.imoveis.length === 0 ? (
          <p className="rounded-xl border border-gray-200 bg-white p-6 text-center text-gray-600">
            Nenhum imóvel publicado no momento.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {data.imoveis.map((imovel, index) => (
              <PropertyCard key={String(imovel.id)} imovel={imovel} index={index} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

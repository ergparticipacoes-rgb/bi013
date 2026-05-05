"use client";

import Link from "next/link";
import { Sparkles, TrendingUp, Briefcase } from "lucide-react";

type ParticularProps = {
  imoveisPath: string;
  planosPath?: string;
};

/** Bloco reforçado quando o particular tem exatamente um imóvel (monetização). */
export function ParticularOnePropertyMonetizationBlock({
  imoveisPath,
  planosPath = "/planos",
}: ParticularProps) {
  return (
    <section className="border-b border-gray-100 bg-gradient-to-br from-primary-900 via-primary-800 to-accent-900 px-6 py-10 text-white md:px-10">
      <div className="mx-auto max-w-7xl">
        <p className="text-center text-xs font-semibold uppercase tracking-[0.2em] text-white">
          Potencialize seu único anúncio
        </p>
        <h2 className="mt-2 text-center font-playfair text-2xl font-bold md:text-3xl">
          Três formas de ir além do anúncio gratuito
        </h2>
        <p className="mx-auto mt-2 max-w-2xl text-center text-sm text-white">
          Mais visibilidade, novas vagas para anunciar ou uma operação profissional completa na região 013.
        </p>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          <Link
            href={imoveisPath}
            className="group flex flex-col rounded-2xl border border-white/20 bg-white/10 p-6 backdrop-blur-sm transition hover:bg-white/15"
          >
            <Sparkles className="h-8 w-8 text-amber-300" strokeWidth={2} />
            <h3 className="mt-4 text-lg font-bold">Ganhe mais visibilidade com destaque</h3>
            <p className="mt-2 flex-1 text-sm text-white">
              Seu imóvel pode aparecer antes na busca com destaque pago por período.
            </p>
            <span className="mt-4 text-sm font-semibold text-white group-hover:underline">
              Destacar meu imóvel →
            </span>
          </Link>
          <Link
            href={planosPath}
            className="group flex flex-col rounded-2xl border border-white/20 bg-white/10 p-6 backdrop-blur-sm transition hover:bg-white/15"
          >
            <TrendingUp className="h-8 w-8 text-emerald-300" strokeWidth={2} />
            <h3 className="mt-4 text-lg font-bold">Desbloqueie novos anúncios</h3>
            <p className="mt-2 flex-1 text-sm text-white">
              Cadastre mais imóveis quando liberar vaga ou evoluir seu perfil na plataforma.
            </p>
            <span className="mt-4 text-sm font-semibold text-white group-hover:underline">
              Anunciar mais imóveis →
            </span>
          </Link>
          <Link
            href={planosPath}
            className="group flex flex-col rounded-2xl border border-white/20 bg-white/10 p-6 backdrop-blur-sm transition hover:bg-white/15"
          >
            <Briefcase className="h-8 w-8 text-sky-200" strokeWidth={2} />
            <h3 className="mt-4 text-lg font-bold">Ideal para quem anuncia com mais frequência</h3>
            <p className="mt-2 flex-1 text-sm text-white">
              Plano profissional com mais vagas, ferramentas e presença para corretores e imobiliárias.
            </p>
            <span className="mt-4 text-sm font-semibold text-white group-hover:underline">
              Migrar para plano profissional →
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
}

/** Três CTAs quando o particular já tem ao menos um imóvel no plano. */
export function ParticularGrowthUpsellRow({ imoveisPath, planosPath = "/planos" }: ParticularProps) {
  return (
    <section className="border-b border-gray-100 bg-gradient-to-r from-white via-primary-50/30 to-accent-50/20 px-6 py-8 md:px-10">
      <div className="mx-auto max-w-7xl">
        <p className="mb-4 text-center text-sm font-semibold text-gray-900 md:text-left">
          Aproveite sua carteira — dê o próximo passo
        </p>
        <div className="grid gap-4 md:grid-cols-3">
          <Link
            href={imoveisPath}
            className="group flex flex-col rounded-xl border border-accent-200 bg-white p-5 shadow-sm transition hover:border-accent-400 hover:shadow-md"
          >
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-accent-100 text-accent-700">
              <Sparkles className="h-5 w-5" strokeWidth={2} />
            </div>
            <h3 className="font-semibold text-gray-900">Ganhe mais visibilidade</h3>
            <p className="mt-1 flex-1 text-sm text-gray-600">
              Destaque pago por imóvel e apareça antes na busca.
            </p>
            <span className="mt-3 text-sm font-semibold text-accent-600 group-hover:underline">
              Destacar meu imóvel →
            </span>
          </Link>
          <Link
            href={planosPath}
            className="group flex flex-col rounded-xl border border-primary-200 bg-white p-5 shadow-sm transition hover:border-primary-400 hover:shadow-md"
          >
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-primary-100 text-primary-700">
              <TrendingUp className="h-5 w-5" strokeWidth={2} />
            </div>
            <h3 className="font-semibold text-gray-900">Desbloqueie novos anúncios</h3>
            <p className="mt-1 flex-1 text-sm text-gray-600">
              Planos com mais vagas para publicar na região 013.
            </p>
            <span className="mt-3 text-sm font-semibold text-primary-700 group-hover:underline">
              Anunciar mais imóveis →
            </span>
          </Link>
          <Link
            href={planosPath}
            className="group flex flex-col rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:border-gray-400 hover:shadow-md"
          >
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-gray-100 text-gray-800">
              <Briefcase className="h-5 w-5" strokeWidth={2} />
            </div>
            <h3 className="font-semibold text-gray-900">Ideal para quem anuncia com frequência</h3>
            <p className="mt-1 flex-1 text-sm text-gray-600">
              Ferramentas profissionais e mais capacidade.
            </p>
            <span className="mt-3 text-sm font-semibold text-gray-900 group-hover:underline">
              Migrar para plano profissional →
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
}

type ProBannerProps = {
  ativosCount: number;
  limiteMax: number;
  /** Ex.: `/planos?plan=start` — próximo plano na escada. */
  planosPath?: string;
};

export function ProNearLimitBanner({ ativosCount, limiteMax, planosPath = "/planos" }: ProBannerProps) {
  return (
    <div className="rounded-xl border border-amber-200 bg-amber-50/90 px-4 py-3 md:flex md:items-center md:justify-between md:gap-4">
      <p className="text-sm text-amber-950">
        <span className="font-semibold">Você está próximo do limite do seu plano.</span>{" "}
        Seu plano atual permite até {limiteMax} imóveis ({ativosCount} em uso). Para publicar novos anúncios com
        folga, faça upgrade.
      </p>
      <Link
        href={planosPath}
        className="mt-3 inline-flex shrink-0 rounded-lg bg-amber-600 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-700 md:mt-0"
      >
        Fazer upgrade
      </Link>
    </div>
  );
}

export function ProLimitBlockedBanner({
  imoveisPath,
  planosPath = "/planos",
}: {
  imoveisPath: string;
  planosPath?: string;
}) {
  return (
    <div className="rounded-xl border border-red-200 bg-red-50/90 px-4 py-4 md:flex md:flex-wrap md:items-center md:justify-between md:gap-4">
      <div className="text-sm text-red-950">
        <p className="font-semibold">Seu plano atingiu o limite de imóveis publicados.</p>
        <p className="mt-1">
          Para publicar novos anúncios, escolha um plano com mais capacidade. Enquanto isso, você também pode
          destacar um imóvel para ganhar mais visibilidade.
        </p>
      </div>
      <div className="mt-3 flex flex-wrap gap-2 md:mt-0">
        <Link
          href={planosPath}
          className="inline-flex rounded-lg bg-red-700 px-4 py-2 text-sm font-semibold text-white hover:bg-red-800"
        >
          Upgrade agora
        </Link>
        <Link
          href={imoveisPath}
          className="inline-flex rounded-lg border border-red-300 bg-white px-4 py-2 text-sm font-semibold text-red-900 hover:bg-red-100"
        >
          Destacar imóvel
        </Link>
      </div>
    </div>
  );
}

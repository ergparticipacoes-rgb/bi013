"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Sparkles, Loader2, Eye, MousePointerClick, MessageCircle } from "lucide-react";
import { useMe } from "@/contexts/MeContext";
import PageHeader from "@/components/dashboard/PageHeader";
import { apiFetch } from "@/lib/api-client";

type Resumo = {
  incluidos: number;
  usados: number;
  restantes: number;
  ativos: number;
  cicloAte: string | null;
};

export default function ProDestaquesPage() {
  const router = useRouter();
  const { user, loading, error } = useMe();
  const [resumo, setResumo] = useState<Resumo | null>(null);

  useEffect(() => {
    if (loading) return;
    if (!user || error) {
      router.replace("/auth/login?redirect=/dashboard/pro/destaques");
      return;
    }
    if (user.role !== "profissional") {
      router.replace("/dashboard/particular");
      return;
    }
    if (!user.plano) router.replace("/planos");
  }, [loading, user, error, router]);

  useEffect(() => {
    if (!user || user.role !== "profissional" || !user.plano) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await apiFetch("/api/pro/plan-summary");
        const data = await res.json();
        if (cancelled || !data.success) return;
        setResumo({
          incluidos: data.destaquesIncluidosPlano ?? 0,
          usados: data.destaquesUsadosNoCiclo ?? 0,
          restantes: data.destaquesRestantes ?? 0,
          ativos: data.destaquesAtivos ?? 0,
          cicloAte: typeof data.highlight_cycle_end === "string" ? data.highlight_cycle_end : null,
        });
      } catch {
        if (!cancelled) setResumo(null);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [user]);

  if (loading || !user || error || user.role !== "profissional" || !user.plano) {
    return (
      <div className="flex min-h-[40vh] flex-col items-center justify-center gap-2 text-gray-600">
        <Loader2 className="h-8 w-8 animate-spin text-accent-600" />
        <p className="text-sm">Carregando…</p>
      </div>
    );
  }

  const included = resumo?.incluidos ?? 0;
  const used = resumo?.usados ?? 0;
  const remaining = resumo?.restantes ?? 0;
  const active = resumo?.ativos ?? 0;
  const progressTotal = Math.max(1, included);
  const progressPct = Math.min(100, Math.round((used / progressTotal) * 100));
  const semSaldo = remaining <= 0;

  return (
    <div className="min-h-[50vh] bg-white px-4 py-8 md:px-8 md:py-10">
      <div className="mx-auto max-w-5xl">
        <PageHeader
          title="Destaques"
          subtitle="Aumente a visibilidade dos seus imóveis e gere mais oportunidades."
        />

        <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm md:p-6">
          <h2 className="text-xl font-semibold text-gray-900">Aumente a visibilidade dos seus imóveis</h2>
          <p className="mt-2 text-sm text-gray-600">
            Destaque seus anúncios para aparecer com mais força na vitrine e atrair compradores interessados.
          </p>
          <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
            <div className="rounded-xl border border-gray-100 bg-gray-50 p-4">
              <div className="mb-2 inline-flex rounded-lg bg-primary-50 p-2 text-primary-700">
                <Eye className="h-4 w-4" />
              </div>
              <p className="font-medium text-gray-900">Mais visualizações</p>
              <p className="mt-1 text-sm text-gray-600">Seu imóvel ganha mais destaque na navegação.</p>
            </div>
            <div className="rounded-xl border border-gray-100 bg-gray-50 p-4">
              <div className="mb-2 inline-flex rounded-lg bg-amber-50 p-2 text-amber-700">
                <MousePointerClick className="h-4 w-4" />
              </div>
              <p className="font-medium text-gray-900">Mais cliques</p>
              <p className="mt-1 text-sm text-gray-600">Anúncios destacados chamam mais atenção.</p>
            </div>
            <div className="rounded-xl border border-gray-100 bg-gray-50 p-4">
              <div className="mb-2 inline-flex rounded-lg bg-emerald-50 p-2 text-emerald-700">
                <MessageCircle className="h-4 w-4" />
              </div>
              <p className="font-medium text-gray-900">Mais contatos</p>
              <p className="mt-1 text-sm text-gray-600">Aumente as chances de receber interessados.</p>
            </div>
          </div>
        </section>

        <section className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="mb-6 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm md:mb-0 md:p-6">
            <h3 className="text-lg font-semibold text-gray-900">Assim seu imóvel aparece em destaque</h3>
            <p className="mt-1 text-sm text-gray-600">Coloque seus imóveis na frente dos compradores certos.</p>

            <div className="mt-4 overflow-hidden rounded-xl border-2 border-amber-400 bg-white shadow-[0_8px_24px_rgba(0,0,0,0.06)] transition-all duration-300 hover:scale-[1.01] hover:border-amber-500 hover:shadow-[0_12px_32px_rgba(0,0,0,0.09)]">
              <div className="relative w-full aspect-[16/9] bg-gray-100">
                <img
                  src="/images/preview-imovel-destaque.png"
                  alt="Imóvel em destaque"
                  className="h-full w-full object-cover"
                  onError={(e) => {
                    e.currentTarget.src = "/images/fallback-imovel.png";
                  }}
                />
                <span className="absolute left-3 top-3 rounded-full bg-amber-500 px-3 py-1.5 text-xs font-bold text-white shadow-sm">
                  ⭐ Destaque
                </span>
                <button
                  type="button"
                  className="absolute right-3 top-3 rounded-full bg-white p-2 shadow-md transition-transform duration-200 hover:scale-110"
                  aria-label="Favoritar imóvel"
                >
                  ❤
                </button>
              </div>
              <div className="space-y-3 p-4">
                <h3 className="font-semibold text-gray-900">Apartamento com varanda gourmet</h3>
                <span className="inline-flex rounded-full border border-amber-100 bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700">
                  Mais visível na vitrine
                </span>
                <p className="text-sm text-gray-600">Centro, Peruíbe - SP</p>
                <p className="text-xl font-extrabold text-amber-700">R$ 450.000</p>
                <div className="flex flex-wrap gap-2 text-xs text-gray-600">
                  <span className="rounded bg-gray-100 px-2 py-1">2 dorms</span>
                  <span className="rounded bg-gray-100 px-2 py-1">2 banheiros</span>
                  <span className="rounded bg-gray-100 px-2 py-1">72m²</span>
                </div>
              </div>
            </div>
            <p className="mt-3 text-sm text-gray-600">
              Imóveis em destaque aparecem com mais força na vitrine e tendem a receber mais contatos.
            </p>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm md:p-6">
            <h3 className="text-lg font-semibold text-gray-900">Destaques disponíveis</h3>
            <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-lg border border-gray-100 bg-gray-50 px-3 py-2">
                <dt className="text-[11px] font-medium uppercase text-gray-500">Incluídos</dt>
                <dd className="font-semibold text-gray-900">{included}</dd>
              </div>
              <div className="rounded-lg border border-gray-100 bg-gray-50 px-3 py-2">
                <dt className="text-[11px] font-medium uppercase text-gray-500">Usados</dt>
                <dd className="font-semibold text-gray-900">{used}</dd>
              </div>
              <div className="rounded-lg border border-gray-100 bg-gray-50 px-3 py-2">
                <dt className="text-[11px] font-medium uppercase text-gray-500">Restantes</dt>
                <dd className="font-semibold text-gray-900">{remaining}</dd>
              </div>
              <div className="rounded-lg border border-gray-100 bg-gray-50 px-3 py-2">
                <dt className="text-[11px] font-medium uppercase text-gray-500">Ativos</dt>
                <dd className="font-semibold text-gray-900">{active}</dd>
              </div>
            </dl>

            <div className="mt-4">
              <div className="flex items-center justify-between text-sm text-gray-700">
                <span>Destaques usados: {used} de {included}</span>
                <span className="font-medium">{progressPct}%</span>
              </div>
              <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-amber-100">
                <div className="h-full rounded-full bg-amber-500 transition-all" style={{ width: `${progressPct}%` }} />
              </div>
              {included === 0 ? (
                <p className="mt-2 text-xs text-gray-500">
                  Você ainda não possui destaques incluídos no plano atual.
                </p>
              ) : null}
            </div>

            <p className="mt-3 text-xs text-gray-500">
              {resumo?.cicloAte
                ? `Ciclo atual até ${new Date(resumo.cicloAte).toLocaleDateString("pt-BR")}.`
                : "Ciclo atual não informado."}{" "}
              Os destaques seguem o ciclo atual do seu plano.
            </p>
          </div>
        </section>

        <section className="mt-6 rounded-2xl border border-amber-200 bg-gradient-to-r from-amber-50 to-yellow-50 p-5 shadow-sm md:p-6">
          {semSaldo ? (
            <>
              <p className="text-lg font-semibold text-gray-900">Você não possui destaques disponíveis no momento.</p>
              <p className="mt-1 text-sm text-gray-700">
                Você pode adquirir um destaque avulso ou migrar para um plano com mais visibilidade.
              </p>
            </>
          ) : (
            <>
              <p className="text-lg font-semibold text-gray-900">Pronto para impulsionar seus imóveis?</p>
              <p className="mt-1 text-sm text-gray-700">
                Selecione um anúncio e aplique destaque para ganhar mais evidência na vitrine.
              </p>
            </>
          )}

          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            <Link
              href="/dashboard/pro/imoveis"
              className="inline-flex w-full items-center justify-center rounded-lg bg-accent-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-accent-700 sm:w-auto"
            >
              Escolher imóvel para destacar
            </Link>
            <Link
              href="/planos"
              className="inline-flex w-full items-center justify-center rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold text-gray-800 hover:bg-gray-50 sm:w-auto"
            >
              Ver planos
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}

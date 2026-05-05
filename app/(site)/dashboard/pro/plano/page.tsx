"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, CreditCard, Loader2, TrendingUp, Users, Eye } from "lucide-react";
import { useMe } from "@/contexts/MeContext";
import { isOfficialProPlan, OFFICIAL_PLAN_SUMMARY } from "@/lib/pro-plans-catalog";
import { buildPlanosNextUpgradeHref, getNextPlan } from "@/lib/plans";
import PageHeader from "@/components/dashboard/PageHeader";
import { apiFetch } from "@/lib/api-client";

export default function ProPlanoPage() {
  const router = useRouter();
  const { user, loading, error } = useMe();
  const [usedSlots, setUsedSlots] = useState(0);

  useEffect(() => {
    if (loading) return;
    if (!user || error) {
      router.replace("/auth/login?redirect=/dashboard/pro/plano");
      return;
    }
    if (user.role !== "profissional") {
      router.replace("/dashboard/particular");
      return;
    }
    if (!user.plano) router.replace("/planos");
  }, [loading, user, error, router]);

  useEffect(() => {
    if (!user || user.role !== "profissional") return;
    let cancelled = false;
    (async () => {
      try {
        const res = await apiFetch("/api/imoveis?mine=1");
        const data = await res.json();
        if (cancelled || !res.ok || !data.success || !Array.isArray(data.raw)) return;
        const ativos = data.raw.filter((item: { status?: string }) =>
          ["ativo", "publicado", "pendente", "pausado"].includes(item.status || "")
        ).length;
        if (!cancelled) setUsedSlots(ativos);
      } catch {
        if (!cancelled) setUsedSlots(0);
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

  const plan = user.plano;
  const resumo =
    plan && isOfficialProPlan(plan)
      ? OFFICIAL_PLAN_SUMMARY[plan]
      : null;
  const nextPlan = getNextPlan(plan);
  const planosHref = buildPlanosNextUpgradeHref(plan);
  const currentPlanTitle =
    plan && isOfficialProPlan(plan) ? OFFICIAL_PLAN_SUMMARY[plan].titulo : plan || "Free";
  const totalSlots = Math.max(1, user.limiteImoveis || 0);
  const safeUsed = Math.max(0, Math.min(usedSlots, totalSlots));
  const remaining = Math.max(0, totalSlots - safeUsed);
  const progressPct = useMemo(() => Math.min(100, Math.round((safeUsed / totalSlots) * 100)), [safeUsed, totalSlots]);

  return (
    <div className="min-h-[50vh] bg-white px-4 py-8 md:px-8 md:py-10">
      <div className="mx-auto max-w-5xl">
        <PageHeader title="Plano atual" subtitle="Veja seus limites, oportunidades e opções de upgrade." />
        <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm md:p-6">
          <div className="flex items-start gap-3">
            <div className="rounded-xl bg-accent-50 p-2.5">
              <CreditCard className="h-6 w-6 text-accent-700" />
            </div>
            <div className="min-w-0">
              <h2 className="text-lg font-semibold text-gray-900 md:text-xl">Você está no plano {currentPlanTitle}</h2>
              <p className="mt-1 text-sm text-gray-600">
                Seu plano atual permite até {totalSlots} {totalSlots === 1 ? "imóvel ativo" : "imóveis ativos"} com
                visibilidade padrão.
              </p>
            </div>
          </div>
          <div className="mt-5">
            <div className="flex items-center justify-between text-sm text-gray-700">
              <span>
                Imóveis usados: {safeUsed} de {totalSlots}
              </span>
              <span className="font-medium">{progressPct}%</span>
            </div>
            <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-amber-100">
              <div className="h-full rounded-full bg-amber-500 transition-all" style={{ width: `${progressPct}%` }} />
            </div>
            {remaining > 0 ? (
              <p className="mt-2 text-xs text-gray-500">
                Você ainda possui {remaining} {remaining === 1 ? "vaga disponível" : "vagas disponíveis"}.
              </p>
            ) : (
              <p className="mt-2 text-xs font-medium text-amber-700">Você atingiu o limite do plano {currentPlanTitle}.</p>
            )}
          </div>
        </section>

        <section className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
          <article className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">Free</h3>
              <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-semibold text-gray-700">Plano atual</span>
            </div>
            <p className="mt-3 text-2xl font-bold text-gray-900">R$ 0</p>
            <ul className="mt-4 space-y-2 text-sm text-gray-600">
              <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-gray-400" />Até 3 imóveis ativos</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-gray-400" />Visibilidade padrão</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-gray-400" />Leads no painel</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-gray-400" />Sem destaque premium incluso</li>
            </ul>
            <button
              type="button"
              disabled
              className="mt-5 inline-flex w-full cursor-not-allowed justify-center rounded-lg border border-gray-200 bg-gray-100 py-2.5 text-sm font-semibold text-gray-500"
            >
              Plano atual
            </button>
          </article>

          <article className="rounded-2xl border-2 border-amber-300 bg-gradient-to-b from-amber-50/60 to-white p-5 shadow-md">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">Start</h3>
              <span className="rounded-full bg-amber-200 px-2.5 py-1 text-xs font-semibold text-amber-900">Recomendado</span>
            </div>
            <p className="mt-3 text-2xl font-bold text-gray-900">Sob consulta</p>
            <ul className="mt-4 space-y-2 text-sm text-gray-700">
              <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-amber-700" />Mais imóveis ativos</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-amber-700" />Mais visibilidade</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-amber-700" />Possibilidade de destaque</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-amber-700" />Organização de leads</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-amber-700" />Melhor presença na vitrine</li>
            </ul>
            <Link
              href={planosHref}
              className="mt-5 inline-flex w-full justify-center rounded-lg bg-amber-500 py-2.5 text-sm font-semibold text-white hover:bg-amber-600"
            >
              Ativar plano Start
            </Link>
          </article>
        </section>

        <section className="mt-6 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm md:p-6">
          <h3 className="text-lg font-semibold text-gray-900">Por que migrar?</h3>
          <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
            <div className="rounded-xl border border-gray-100 bg-gray-50 p-4">
              <div className="mb-2 inline-flex rounded-lg bg-primary-50 p-2 text-primary-700">
                <TrendingUp className="h-4 w-4" />
              </div>
              <p className="font-medium text-gray-900">Mais anúncios ativos</p>
              <p className="mt-1 text-sm text-gray-600">Publique mais imóveis e amplie sua presença na região.</p>
            </div>
            <div className="rounded-xl border border-gray-100 bg-gray-50 p-4">
              <div className="mb-2 inline-flex rounded-lg bg-accent-50 p-2 text-accent-700">
                <Eye className="h-4 w-4" />
              </div>
              <p className="font-medium text-gray-900">Mais visibilidade</p>
              <p className="mt-1 text-sm text-gray-600">Tenha mais chances de aparecer para compradores interessados.</p>
            </div>
            <div className="rounded-xl border border-gray-100 bg-gray-50 p-4">
              <div className="mb-2 inline-flex rounded-lg bg-emerald-50 p-2 text-emerald-700">
                <Users className="h-4 w-4" />
              </div>
              <p className="font-medium text-gray-900">Gestão de leads</p>
              <p className="mt-1 text-sm text-gray-600">Acompanhe contatos recebidos e organize atendimentos.</p>
            </div>
          </div>
        </section>

        <section className="mt-6 rounded-2xl border border-amber-200 bg-gradient-to-r from-amber-50 to-yellow-50 p-5 shadow-sm md:p-6">
          <h3 className="text-xl font-semibold text-gray-900">Pronto para ampliar sua presença?</h3>
          <p className="mt-2 text-sm text-gray-700">
            Escolha um plano com mais capacidade e aumente suas oportunidades de negócio.
          </p>
          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            <Link
              href={planosHref}
              className="inline-flex w-full items-center justify-center rounded-lg bg-amber-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-amber-600 sm:w-auto"
            >
              Quero migrar para o Start
            </Link>
            <Link
              href="https://wa.me/5513982259477?text=Ol%C3%A1%2C%20quero%20falar%20sobre%20upgrade%20de%20plano%20no%20Busca%20Im%C3%B3veis%20013."
              className="inline-flex w-full items-center justify-center rounded-lg border border-amber-300 bg-white px-4 py-2.5 text-sm font-semibold text-amber-900 hover:bg-amber-50 sm:w-auto"
              target="_blank"
              rel="noopener noreferrer"
            >
              Falar com suporte
            </Link>
          </div>
        </section>

        {resumo ? (
          <section className="mt-6 rounded-xl border border-gray-200 bg-white p-4 text-sm text-gray-600">
            <p className="font-medium text-gray-800">Resumo técnico do plano atual</p>
            <ul className="mt-2 list-inside list-disc space-y-1">
              <li>{resumo.imoveis}</li>
              <li>{resumo.destaques}</li>
              <li>{resumo.vitrine}</li>
            </ul>
          </section>
        ) : null}
        {nextPlan ? (
          <Link
            href={planosHref}
            className="mt-6 inline-flex w-full justify-center rounded-lg bg-primary-900 py-3 text-sm font-semibold text-white hover:bg-primary-800"
          >
            Ver plano {OFFICIAL_PLAN_SUMMARY[nextPlan].titulo}
          </Link>
        ) : isOfficialProPlan(plan) && plan === "elite" ? (
          <div className="mt-6 space-y-3">
            <p className="text-center text-sm text-gray-600">
              Você já está no plano máximo do catálogo. Amplie resultados com destaques nos anúncios.
            </p>
            <Link
              href="/dashboard/pro/destaques"
              className="inline-flex w-full justify-center rounded-lg border border-accent-500 bg-accent-50 py-3 text-sm font-semibold text-accent-900 hover:bg-accent-100"
            >
              Destaques e impulsionamento
            </Link>
          </div>
        ) : null}
      </div>
    </div>
  );
}

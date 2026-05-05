"use client";

import { useEffect, useState, useCallback, Suspense } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  PlusCircle,
  Building2,
  TrendingUp,
  BarChart3,
  Sparkles,
  Inbox,
  CreditCard,
  Loader2,
} from "lucide-react";
import DashboardCard from "@/components/DashboardCard";
import PageHeader from "@/components/dashboard/PageHeader";
import UpsellBanner from "@/components/UpsellBanner";
import { ProLimitBlockedBanner, ProNearLimitBanner } from "@/components/PropertyLimitUpsells";
import { computePropertyLimitState } from "@/lib/property-limit";
import { useMe } from "@/contexts/MeContext";
import ProMpReturnBanner from "@/components/checkout-feedback/ProMpReturnBanner";
import { SYSTEM_MESSAGES } from "@/lib/system-messages";
import {
  buildPlanosNextUpgradeHref,
  getNextPlan,
  getProgressivePlanUpgradeNudge,
} from "@/lib/plans";
import DashboardPrimeiroImovelOnboarding from "@/components/dashboard/DashboardPrimeiroImovelOnboarding";
import { apiFetch } from "@/lib/api-client";

type ImovelRow = { status: string; destaque: boolean };

type PlanSummaryApi = {
  destaquesIncluidosPlano: number;
  destaquesUsadosNoCiclo: number;
  destaquesAtivos: number;
  destaquesRestantes: number;
  highlight_cycle_end?: string | null;
  prioridadeVitrineElite?: boolean;
  cicloDestaqueDias?: number;
};

export default function DashboardProPage() {
  const router = useRouter();
  const { user, loading, error } = useMe();
  const [imoveis, setImoveis] = useState<ImovelRow[]>([]);
  const [planSummary, setPlanSummary] = useState<PlanSummaryApi | null>(null);

  const loadImoveis = useCallback(async () => {
    try {
      const res = await apiFetch("/api/imoveis?mine=1");
      const data = await res.json();
      if (!data.success || !Array.isArray(data.raw)) {
        setImoveis([]);
        return;
      }
      const mapped: ImovelRow[] = data.raw.map(
        (d: { status?: string; destaque?: boolean }) => {
          const s = d.status;
          const ui =
            s === "publicado"
              ? "publicado"
              : s === "pendente"
                ? "pendente"
                : s === "pausado"
                  ? "pausado"
                  : "ativo";
          return { status: ui, destaque: Boolean(d.destaque) };
        }
      );
      setImoveis(mapped);
    } catch {
      setImoveis([]);
    }
  }, []);

  useEffect(() => {
    if (loading) return;
    if (!user || error) {
      router.replace("/auth/login?redirect=/dashboard/pro");
      return;
    }
    if (user.role === "admin") {
      router.replace("/dashboard/admin");
      return;
    }
    if (user.role === "particular") {
      router.replace("/dashboard/particular");
      return;
    }
    if (user.role === "profissional" && !user.plano && (user.limiteImoveis ?? 0) <= 0) {
      router.replace("/planos?needPlan=1");
      return;
    }
    if (user.role !== "profissional") {
      router.replace("/auth/login?redirect=/dashboard/pro");
      return;
    }
    if (user.role === "profissional" && (!!user.plano || (user.limiteImoveis ?? 0) > 0)) {
      void loadImoveis();
    }
  }, [loading, user, error, router, loadImoveis]);

  useEffect(() => {
    if (!user || user.role !== "profissional") return;
    if (!user.plano && (user.limiteImoveis ?? 0) <= 0) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await apiFetch("/api/pro/plan-summary");
        const data = await res.json();
        if (!cancelled && data.success) {
          setPlanSummary({
            destaquesIncluidosPlano: data.destaquesIncluidosPlano,
            destaquesUsadosNoCiclo:
              typeof data.destaquesUsadosNoCiclo === "number" ? data.destaquesUsadosNoCiclo : 0,
            destaquesAtivos: data.destaquesAtivos,
            destaquesRestantes: data.destaquesRestantes,
            highlight_cycle_end:
              typeof data.highlight_cycle_end === "string" ? data.highlight_cycle_end : null,
            prioridadeVitrineElite: data.prioridadeVitrineElite,
            cicloDestaqueDias: data.cicloDestaqueDias,
          });
        }
      } catch {
        if (!cancelled) setPlanSummary(null);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [user]);

  if (loading || !user || error) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 bg-neutral013bg text-gray-600">
        <Loader2 className="h-10 w-10 animate-spin text-accent-600" aria-hidden />
        <p className="text-sm font-medium">Carregando seu painel…</p>
      </div>
    );
  }

  const profissionalComAcesso =
    user.role === "profissional" && (!!user.plano || (user.limiteImoveis ?? 0) > 0);

  if (user.role !== "profissional" || !profissionalComAcesso) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 bg-neutral013bg text-gray-600">
        <Loader2 className="h-10 w-10 animate-spin text-accent-600" aria-hidden />
        <p className="text-sm font-medium">Redirecionando…</p>
      </div>
    );
  }

  const plano = user.plano ?? "";
  const upgradeNudge = user.plano
    ? getProgressivePlanUpgradeNudge(user.plano, {
        usesHighlight: imoveis.some((i) => i.destaque),
      })
    : null;
  const planosUpgradeHref = buildPlanosNextUpgradeHref(user.plano);
  const limit = computePropertyLimitState(user.limiteImoveis, imoveis);
  const { ativosCount, cadastroBloqueado, nearLimit, limiteMax, ilimitado } = limit;
  const destaqueCount = imoveis.filter((i) => i.destaque).length;
  const isEliteSemUpsell = plano === "elite";

  return (
    <div className="min-h-screen bg-neutral013bg transition-colors duration-500 ease-in-out">
      <Suspense fallback={null}>
        <ProMpReturnBanner />
      </Suspense>

      <section className="border-b border-gray-100 bg-white px-6 py-8 md:px-10 lg:px-20">
        <div className="mx-auto max-w-7xl">
          <PageHeader
            title="Visão geral"
            subtitle="Resumo da sua operação no momento."
            action={
              <div className="flex flex-wrap gap-2">
                <Link
                  href="/dashboard/pro/cadastrar"
                  className="inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-lg bg-accent-500 px-4 py-2 text-sm font-semibold text-white hover:bg-accent-600"
                >
                  Cadastrar imóvel
                </Link>
                <Link
                  href="/dashboard/pro/imoveis"
                  className="inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-800 hover:bg-gray-50"
                >
                  Ver meus imóveis
                </Link>
              </div>
            }
            className="mb-0 flex flex-col gap-4 md:flex-row md:items-center md:justify-between"
          />
        </div>
      </section>

      {upgradeNudge && (
        <section className="bg-white px-6 py-8 md:px-10 lg:px-20">
          <div className="mx-auto max-w-7xl">
            <UpsellBanner
              title={upgradeNudge.title}
              description={upgradeNudge.description}
              ctaText={upgradeNudge.ctaText}
              ctaHref={planosUpgradeHref}
              emoji="🚀"
              variant={upgradeNudge.bannerVariant}
            />
          </div>
        </section>
      )}

      {isEliteSemUpsell && (
        <section className="bg-white px-6 py-6 md:px-10 lg:px-20">
          <div className="mx-auto max-w-7xl rounded-2xl border border-accent-200 bg-gradient-to-r from-accent-50/80 to-primary-50/40 p-6 md:flex md:items-center md:justify-between md:gap-6">
            <div>
              <p className="font-playfair text-lg font-semibold text-gray-900">Você já está no plano máximo</p>
              <p className="mt-1 text-sm text-gray-600">
                Continue gerando visibilidade com destaques e gestão dos seus anúncios.
              </p>
            </div>
            <Link
              href="/dashboard/pro/destaques"
              className="mt-4 inline-flex shrink-0 rounded-lg bg-accent-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-accent-600 md:mt-0"
            >
              Gerenciar destaques
            </Link>
          </div>
        </section>
      )}

      <section className="border-b border-gray-100 bg-white px-4 py-4 md:px-8 md:py-5">
        <div className="mx-auto max-w-6xl space-y-3">
          {!user.plano && (user.limiteImoveis ?? 0) > 0 && (
            <div className="rounded-xl border border-amber-200 bg-amber-50/90 px-4 py-3 text-sm text-amber-950">
              <p className="font-semibold">Limite liberado, sem plano comercial no cadastro</p>
              <p className="mt-1 text-amber-900/90">
                Você já pode cadastrar imóveis até a capacidade configurada na conta. Para cotas oficiais de destaque e
                limites do catálogo,{" "}
                <Link href="/planos" className="font-semibold underline hover:no-underline">
                  escolha um plano
                </Link>{" "}
                quando fizer sentido — o cadastro de anúncios não fica bloqueado.
              </p>
            </div>
          )}
          {nearLimit && (
            <ProNearLimitBanner
              ativosCount={ativosCount}
              limiteMax={limiteMax}
              planosPath={planosUpgradeHref}
            />
          )}
          {cadastroBloqueado && (
            <ProLimitBlockedBanner imoveisPath="/dashboard/pro/imoveis" planosPath={planosUpgradeHref} />
          )}
        </div>
      </section>

      <section className="border-b border-gray-100 bg-white px-4 py-4 md:px-8">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-3 md:grid-cols-6 md:gap-4">
          <div className="rounded-xl border border-gray-100 bg-gray-50/90 px-3 py-3">
            <p className="text-xs font-medium text-gray-500">Plano ativo</p>
            <p className="text-sm font-semibold capitalize text-gray-900">
              {user.plano ? plano : "Sem plano comercial"}
            </p>
            {!user.plano && (user.limiteImoveis ?? 0) > 0 && (
              <p className="mt-1 text-[10px] leading-snug text-gray-500">
                Limite efetivo na conta: publicação permitida até {ilimitado ? "ilimitado" : `${limiteMax} imóveis`}.
              </p>
            )}
          </div>
          <div className="rounded-xl border border-gray-100 bg-gray-50/90 px-3 py-3">
            <p className="text-xs font-medium text-gray-500">Código do cliente</p>
            <p className="text-sm font-semibold text-gray-900">{user.clientCode ?? "—"}</p>
          </div>
          <div className="rounded-xl border border-gray-100 bg-gray-50/90 px-3 py-3">
            <p className="text-xs font-medium text-gray-500">Imóveis no plano</p>
            <p className="text-sm font-semibold text-gray-900">{ativosCount}</p>
          </div>
          <div className="rounded-xl border border-gray-100 bg-gray-50/90 px-3 py-3">
            <p className="text-xs font-medium text-gray-500">Vagas restantes</p>
            <p className="text-sm font-semibold text-gray-900">
              {ilimitado ? "Ilimitado" : `${Math.max(0, limiteMax - ativosCount)}`}
            </p>
            {!ilimitado && (
              <p className="mt-0.5 text-[10px] text-gray-500">de {limiteMax} no plano</p>
            )}
          </div>
          <div className="rounded-xl border border-gray-100 bg-gray-50/90 px-3 py-3">
            <p className="text-xs font-medium text-gray-500">Leads (período)</p>
            <p className="text-sm font-semibold text-gray-900">0</p>
          </div>
          <div className="col-span-2 rounded-xl border border-gray-100 bg-gray-50/90 px-3 py-3 md:col-span-1">
            <p className="text-xs font-medium text-gray-500">Em destaque</p>
            <p className="text-sm font-semibold text-gray-900">{destaqueCount}</p>
          </div>
        </div>
      </section>

      {planSummary && (
        <section className="border-b border-gray-100 bg-white px-4 py-4 md:px-8">
          <div className="mx-auto flex max-w-6xl flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="grid grid-cols-2 gap-2 text-center sm:grid-cols-4 md:flex md:gap-6 md:text-left">
              <div>
                <p className="text-[10px] font-medium uppercase text-gray-500">Incluídos (ciclo)</p>
                <p className="text-sm font-semibold text-gray-900">{planSummary.destaquesIncluidosPlano}</p>
              </div>
              <div>
                <p className="text-[10px] font-medium uppercase text-gray-500">Usados (ciclo)</p>
                <p className="text-sm font-semibold text-gray-900">{planSummary.destaquesUsadosNoCiclo}</p>
              </div>
              <div>
                <p className="text-[10px] font-medium uppercase text-gray-500">Restantes</p>
                <p className="text-sm font-semibold text-gray-900">{planSummary.destaquesRestantes}</p>
              </div>
              <div>
                <p className="text-[10px] font-medium uppercase text-gray-500">Ativos (todos)</p>
                <p className="text-sm font-semibold text-gray-900">{planSummary.destaquesAtivos}</p>
              </div>
            </div>
            <Link
              href="/dashboard/pro/imoveis"
              className="inline-flex justify-center rounded-lg border border-accent-500 bg-accent-50 px-4 py-2 text-sm font-semibold text-accent-800 hover:bg-accent-100"
            >
              Escolher imóvel para destacar
            </Link>
          </div>
          <p className="mx-auto mt-2 max-w-6xl text-[11px] text-gray-500">
            Ciclo de cotas: {planSummary.cicloDestaqueDias ?? 30} dias corridos (não é reset no dia 1 do mês).
            {planSummary.highlight_cycle_end ? (
              <>
                {" "}
                Validade do ciclo atual até{" "}
                <span className="font-medium text-gray-600">
                  {new Date(planSummary.highlight_cycle_end).toLocaleDateString("pt-BR")}
                </span>
                .
              </>
            ) : null}{" "}
            Destaque avulso (Mercado Pago) não consome as cotas incluídas; “Ativos” conta todos os anúncios com
            destaque vigente.
            {planSummary.prioridadeVitrineElite
              ? " Plano Elite: prioridade adicional na ordenação da vitrine (após anúncios com destaque ativo)."
              : null}
          </p>
        </section>
      )}

      {ativosCount === 0 && (
        <section className="border-b border-gray-100 bg-neutral013bg px-6 py-10 md:px-10 md:py-12 lg:px-20">
          <div className="mx-auto max-w-3xl">
            <DashboardPrimeiroImovelOnboarding
              hrefCadastrar="/dashboard/pro/cadastrar"
              cadastroBloqueado={cadastroBloqueado}
            />
          </div>
        </section>
      )}

      <section className="px-6 py-12 md:px-10 md:py-16 lg:px-20">
        <div className="mx-auto max-w-7xl">
          <h2 className="mb-2 font-playfair text-2xl font-semibold text-gray-900">Atalhos</h2>
          <p className="mb-8 text-gray-600">Ações frequentes do corretor ou imobiliária.</p>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            <DashboardCard
              icon={PlusCircle}
              title="Cadastrar imóvel"
              description="Novo anúncio na sua carteira"
              href="/dashboard/pro/cadastrar"
              color="accent"
              delay={0.1}
              locked={cadastroBloqueado}
              lockedHref={getNextPlan(user.plano) ? planosUpgradeHref : "/planos"}
              lockedTitle="Fazer upgrade do plano"
              lockedDescription="Seu plano atingiu o limite de imóveis publicados."
            />
            <DashboardCard
              icon={Building2}
              title="Meus imóveis"
              description="Listagem e status"
              href="/dashboard/pro/imoveis"
              color="primary"
              delay={0.15}
            />
            <DashboardCard
              icon={Inbox}
              title="Leads"
              description="Últimos contatos recebidos"
              href="/dashboard/pro/leads"
              color="accent"
              delay={0.2}
            />
            <DashboardCard
              icon={CreditCard}
              title="Plano atual"
              description="Upgrade e consumo"
              href="/dashboard/pro/plano"
              color="primary"
              delay={0.25}
            />
            <DashboardCard
              icon={TrendingUp}
              title="Destaques"
              description="Impulsionar anúncios"
              href="/dashboard/pro/destaques"
              color="accent"
              delay={0.3}
            />
            <DashboardCard
              icon={BarChart3}
              title="Relatórios"
              description="Em breve — métricas agregadas"
              href="/dashboard/pro/leads"
              color="primary"
              delay={0.35}
            />
          </div>
        </div>
      </section>

      <section className="border-t border-gray-100 bg-neutral013soft px-6 py-12 md:px-10 lg:px-20">
        <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-2">
          <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <h3 className="font-semibold text-gray-900">Últimos imóveis</h3>
            <p className="mt-1 text-sm text-gray-600">Integração com MongoDB em evolução.</p>
            <div className="mt-6 rounded-lg border border-dashed border-gray-200 py-10 text-center text-sm text-gray-600">
              {ativosCount > 0 ? (
                <>
                  <p className="font-medium text-gray-800">{SYSTEM_MESSAGES.proListaImoveisVazia}</p>
                  <p className="mt-2 text-gray-500">Lista detalhada em evolução — use &quot;Meus imóveis&quot;.</p>
                </>
              ) : (
                <>
                  <p className="font-medium text-gray-800">Nenhum imóvel publicado ainda</p>
                  <p className="mt-2 text-gray-500">
                    Use o bloco acima ou o atalho &quot;Cadastrar imóvel&quot; para o primeiro anúncio.
                  </p>
                  <Link
                    href="/dashboard/pro/cadastrar"
                    className="mt-4 inline-flex rounded-lg bg-accent-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-accent-600"
                  >
                    Cadastrar imóvel agora
                  </Link>
                </>
              )}
            </div>
            <Link href="/dashboard/pro/imoveis" className="mt-4 inline-block text-sm font-medium text-accent-600 hover:underline">
              Ver todos
            </Link>
          </div>
          <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <h3 className="font-semibold text-gray-900">Últimos leads</h3>
            <p className="mt-1 text-sm text-gray-600">Origem e status (placeholder).</p>
            <div className="mt-6 rounded-lg border border-dashed border-gray-200 py-10 text-center text-sm text-gray-500">
              Nenhum lead neste painel.
            </div>
          </div>
        </div>
      </section>

      <section className="px-6 py-10 md:px-10 lg:px-20">
        <div className="mx-auto max-w-4xl rounded-xl border border-accent-200 bg-accent-50/40 p-6 text-center">
          <Sparkles className="mx-auto h-8 w-8 text-accent-600" />
          <p className="mt-3 font-medium text-gray-900">Consumo do plano e upgrade</p>
          <p className="mt-1 text-sm text-gray-600">
            Compare planos e adicione destaque extra quando a integração de pagamento estiver ativa.
          </p>
          <Link
            href={planosUpgradeHref}
            className="mt-4 inline-flex rounded-lg bg-accent-500 px-6 py-2.5 text-sm font-semibold text-white hover:bg-accent-600"
          >
            {getNextPlan(user.plano) ? "Ver próximo plano" : "Ver planos"}
          </Link>
        </div>
      </section>
    </div>
  );
}

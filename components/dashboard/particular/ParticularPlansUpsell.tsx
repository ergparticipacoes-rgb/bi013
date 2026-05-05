"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Building2,
  Crown,
  Home,
  Loader2,
  MessageCircleMore,
  PlusSquare,
  Rocket,
  ShieldCheck,
  Sparkles,
  Timer,
} from "lucide-react";
import { useMe } from "@/contexts/MeContext";
import { apiFetch } from "@/lib/api-client";
import HighlightPurchaseModal from "@/components/HighlightPurchaseModal";
import AnunciarImovelModal from "@/components/dashboard/particular/AnunciarImovelModal";
import PlanoProfissionalModal from "@/components/modals/PlanoProfissionalModal";
import { uiStatusCountsTowardLimit } from "@/lib/property-limit";
import { useEnsureAuthenticated } from "@/hooks/useEnsureAuthenticated";
import {
  PARTICULAR_EXTRA_LISTING_PRICE_BRL,
  PARTICULAR_EXTRA_LISTING_PRODUCT_ID,
  PARTICULAR_PRO_UPSELL_BILLING_CYCLE,
  PARTICULAR_PRO_UPSELL_PLAN_ID,
  getParticularHighlightPrice,
  getParticularProPlanPrice,
} from "@/lib/particular-upsell-pricing";

type CheckoutLoading = null | "highlight" | "extra_listing" | "pro_plan";

type Imovel = {
  id: string;
  titulo: string;
  cidade: string;
  status: "ativo" | "inativo" | "rascunho" | "pendente" | "publicado" | "pausado" | "rejeitado";
};

export default function ParticularPlansUpsell() {
  const router = useRouter();
  const { user, loading, error } = useMe();
  const [imoveis, setImoveis] = useState<Imovel[]>([]);
  const [imoveisLoaded, setImoveisLoaded] = useState(false);
  const [checkoutLoading, setCheckoutLoading] = useState<CheckoutLoading>(null);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [showHighlightModal, setShowHighlightModal] = useState(false);
  const [showAnunciarModal, setShowAnunciarModal] = useState(false);
  const [showPlanoModal, setShowPlanoModal] = useState(false);
  const ensureAuthenticated = useEnsureAuthenticated();

  const formatPriceBr = (amount: number) =>
    amount.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

  useEffect(() => {
    if (loading) return;
    if (!user || error) {
      router.replace("/auth/login?redirect=/dashboard/particular/planos");
      return;
    }
    if (user.role !== "particular") {
      router.replace("/dashboard/pro");
      return;
    }
    void loadImoveis();
  }, [loading, user, error, router]);

  const loadImoveis = async () => {
    try {
      const res = await apiFetch("/api/imoveis?mine=1");
      const data = await res.json();
      if (!data.success || !Array.isArray(data.raw)) {
        setImoveis([]);
        return;
      }
      const mapped: Imovel[] = data.raw.map((d: { _id: string; titulo?: string; cidade?: string; status?: string }) => ({
        id: d._id,
        titulo: d.titulo || "Imóvel sem título",
        cidade: d.cidade || "",
        status:
          d.status === "publicado" ||
          d.status === "pendente" ||
          d.status === "pausado" ||
          d.status === "ativo" ||
          d.status === "inativo" ||
          d.status === "rascunho" ||
          d.status === "rejeitado"
            ? d.status
            : "inativo",
      }));
      setImoveis(mapped);
    } catch {
      setImoveis([]);
    } finally {
      setImoveisLoaded(true);
    }
  };

  const startExtraListingCheckout = async () => {
    let blocked = false;
    ensureAuthenticated(
      () => {
        blocked = false;
      },
      {
        loginRedirect: "/auth/login?redirect=/dashboard/particular/planos",
        onBlocked: () => {
          blocked = true;
          setCheckoutError("Sessão expirada. Faça login para continuar.");
        },
      }
    );
    if (blocked) return;
    if (checkoutLoading) return;
    setCheckoutError(null);
    setCheckoutLoading("extra_listing");
    try {
      const res = await apiFetch("/api/pagamentos/criar-preferencia", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: "Anúncio adicional avulso",
          price: PARTICULAR_EXTRA_LISTING_PRICE_BRL,
          description: "Publicação avulsa de imóvel adicional no plano particular.",
          planId: PARTICULAR_EXTRA_LISTING_PRODUCT_ID,
        }),
      });
      const data = await res.json().catch(() => ({}));
      const checkoutUrl =
        (typeof data.checkout_url === "string" ? data.checkout_url.trim() : "") ||
        (typeof data.sandbox_init_point === "string" ? data.sandbox_init_point.trim() : "") ||
        (typeof data.init_point === "string" ? data.init_point.trim() : "");
      if (!res.ok || !checkoutUrl) {
        setCheckoutError(typeof data.error === "string" ? data.error : "Não foi possível iniciar o checkout.");
        return;
      }
      window.location.href = checkoutUrl;
    } catch {
      setCheckoutError("Erro ao abrir checkout. Tente novamente.");
    } finally {
      setCheckoutLoading(null);
    }
  };

  const startProfessionalPlanCheckout = async () => {
    let blocked = false;
    ensureAuthenticated(
      () => {
        blocked = false;
      },
      {
        loginRedirect: "/auth/login?redirect=/dashboard/particular/planos",
        onBlocked: () => {
          blocked = true;
          setCheckoutError("Sessão expirada. Faça login para continuar.");
        },
      }
    );
    if (blocked) return;
    if (checkoutLoading || !user?.email) {
      setCheckoutError(user?.email ? "Aguarde a finalização do checkout atual." : "E-mail não encontrado.");
      return;
    }
    setCheckoutError(null);
    setCheckoutLoading("pro_plan");
    try {
      const res = await apiFetch("/api/payment/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          planId: PARTICULAR_PRO_UPSELL_PLAN_ID,
          billingCycle: PARTICULAR_PRO_UPSELL_BILLING_CYCLE,
          email: user.email,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success || typeof data.init_point !== "string") {
        setCheckoutError(typeof data.error === "string" ? data.error : "Não foi possível iniciar o checkout.");
        return;
      }
      window.location.href = data.init_point;
    } catch {
      setCheckoutError("Erro ao abrir checkout. Tente novamente.");
    } finally {
      setCheckoutLoading(null);
    }
  };

  if (loading || !user || error || user.role !== "particular" || !imoveisLoaded) {
    return (
      <div className="flex min-h-[40vh] flex-col items-center justify-center gap-2 text-gray-600">
        <Loader2 className="h-8 w-8 animate-spin text-accent-600" />
        <p className="text-sm">Carregando…</p>
      </div>
    );
  }

  const activeProperties = imoveis.filter((imovel) => uiStatusCountsTowardLimit(imovel.status));
  const firstActiveProperty = activeProperties[0];
  const highlightTargetPropertyId = firstActiveProperty?.id ?? "";
  const hasActiveProperty = Boolean(highlightTargetPropertyId);
  const highlightPriceLabel = formatPriceBr(getParticularHighlightPrice());
  const extraListingPriceLabel = formatPriceBr(PARTICULAR_EXTRA_LISTING_PRICE_BRL);
  const proPlanPriceLabel = formatPriceBr(getParticularProPlanPrice());

  if (!hasActiveProperty) {
    return (
      <div className="min-h-screen bg-neutral013bg">
        <section className="px-6 py-12 md:px-10 lg:px-20">
          <div className="mx-auto max-w-3xl rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-amber-100 text-amber-700">
              <Home className="h-7 w-7" />
            </div>
            <h1 className="text-2xl font-semibold text-slate-900">Cadastre seu primeiro imóvel antes de monetizar</h1>
            <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-slate-600">
              Cadastre seu primeiro imóvel antes de contratar destaque ou anúncio adicional.
            </p>
            <Link
              href="/dashboard/particular/cadastrar"
              className="mt-6 inline-flex h-11 items-center justify-center rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 px-5 text-sm font-semibold text-white shadow hover:brightness-105"
            >
              Cadastrar imóvel
            </Link>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral013bg transition-colors duration-500 ease-in-out">
      <section className="bg-gradient-to-b from-white via-white to-gray-50/30 px-6 pb-10 pt-6 md:px-10 md:pb-12 md:pt-8 lg:px-20">
        <div className="mx-auto max-w-[1180px]">
          <section className="mx-auto max-w-[1180px]">
            <div className="rounded-[2rem] border border-slate-200/80 bg-gradient-to-br from-white via-slate-50 to-amber-50/30 p-6 shadow-xl md:p-10">
              <div className="grid items-center gap-8 lg:grid-cols-[280px,1fr]">
                <div className="relative mx-auto w-full max-w-[260px]">
                  <div className="absolute -inset-3 rounded-[2rem] bg-gradient-to-br from-amber-200/60 to-yellow-300/30 blur-2xl" />
                  <div className="relative rounded-3xl border border-amber-200/60 bg-gradient-to-br from-amber-100 to-amber-300 p-7 shadow-xl">
                    <div className="flex h-24 w-24 items-center justify-center rounded-2xl bg-white/75 shadow-inner">
                      <Building2 className="h-12 w-12 text-amber-700" />
                    </div>
                    <div className="mt-5 flex items-center gap-2 text-amber-900">
                      <Sparkles className="h-4 w-4" />
                      <p className="text-xs font-semibold uppercase tracking-[0.12em]">Upgrade premium</p>
                    </div>
                  </div>
                </div>

                <div className="text-center lg:text-left">
                  <span className="inline-flex rounded-full border border-amber-300/70 bg-amber-100/70 px-3 py-1 text-xs font-semibold uppercase tracking-[0.1em] text-amber-900">
                    1 imóvel ativo
                  </span>
                  <h2 className="mt-4 text-4xl font-bold leading-tight tracking-tight text-slate-900 md:text-5xl">
                    Limite do plano <span className="text-amber-600">atingido</span>
                  </h2>
                  <p className="mx-auto mt-3 max-w-lg text-base leading-relaxed text-slate-500 md:text-lg lg:mx-0">
                    Você já possui 1 imóvel ativo no plano particular.
                  </p>
                  <p className="mx-auto mt-1 max-w-lg text-sm leading-relaxed text-slate-500 md:text-base lg:mx-0">
                    Escolha como deseja avançar e alcançar ainda mais interessados.
                  </p>
                </div>
              </div>

              <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3">
                <div className="relative flex min-h-[420px] flex-col justify-between rounded-3xl border border-amber-500 bg-gradient-to-b from-white to-amber-50 p-8 shadow-lg ring-2 ring-amber-300/40 transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl">
                  <span className="absolute -top-3 left-6 rounded-full bg-amber-500 px-3 py-1 text-xs font-medium uppercase tracking-[0.08em] text-white shadow">
                    ★ Mais recomendado
                  </span>
                  <div className="flex flex-col items-center text-center">
                    <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-amber-100 text-amber-700">
                      <Rocket className="h-6 w-6" />
                    </div>
                    <p className="mb-3 text-xl font-semibold text-slate-800">Destacar meu imóvel</p>
                    <p className="mb-4 max-w-[28ch] text-sm leading-relaxed text-slate-500">
                      Apareça primeiro e receba mais contatos.
                    </p>
                    <div className="mb-4 w-full rounded-2xl border border-amber-200 bg-white/85 p-4">
                      <p className="text-xs uppercase tracking-wide text-slate-400">A partir de</p>
                      <p className="mt-1 text-3xl font-bold text-slate-900">{highlightPriceLabel}</p>
                      <p className="text-sm text-slate-500">por destaque</p>
                    </div>
                  </div>
                  <div>
                    <button
                      type="button"
                      onClick={() => {
                        ensureAuthenticated(
                          () => {
                            setCheckoutError(null);
                            setShowHighlightModal(true);
                          },
                          {
                            loginRedirect: "/auth/login?redirect=/dashboard/particular/planos",
                            onBlocked: () => setCheckoutError("Sessão expirada. Faça login para continuar."),
                          }
                        );
                      }}
                      disabled={checkoutLoading !== null}
                      className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 px-3 text-base font-semibold text-white shadow-md transition hover:brightness-105 hover:shadow-lg active:scale-95 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      Destacar agora
                    </button>
                    <div className="mt-3 flex items-center justify-center gap-1.5 text-xs text-slate-500">
                      <ShieldCheck className="h-4 w-4 text-emerald-600" />
                      Pagamento seguro via Mercado Pago
                    </div>
                  </div>
                </div>

                <div className="flex min-h-[420px] flex-col justify-between rounded-3xl border border-slate-200 bg-white/90 p-8 shadow-lg backdrop-blur transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl">
                  <div className="flex flex-col items-center text-center">
                    <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-blue-100 text-blue-700">
                      <PlusSquare className="h-6 w-6" />
                    </div>
                    <p className="mb-3 text-xl font-semibold text-slate-800">Anunciar outro imóvel</p>
                    <p className="mb-4 max-w-[28ch] text-sm leading-relaxed text-slate-500">
                      Publique mais um imóvel sem mudar de plano.
                    </p>
                    <div className="mb-4 w-full rounded-2xl border border-blue-100 bg-blue-50/70 p-4">
                      <p className="text-xs uppercase tracking-wide text-slate-400">A partir de</p>
                      <p className="mt-1 text-3xl font-bold text-slate-900">{extraListingPriceLabel}</p>
                      <p className="text-sm text-slate-500">por imóvel</p>
                    </div>
                  </div>
                  <div className="mt-6">
                    <button
                      type="button"
                      onClick={() => {
                        setCheckoutError(null);
                        setShowAnunciarModal(true);
                      }}
                      disabled={checkoutLoading !== null}
                      className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-3 text-sm font-medium text-blue-700 transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {checkoutLoading === "extra_listing" ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Abrindo checkout...
                        </>
                      ) : (
                        "Anunciar agora"
                      )}
                    </button>
                    <div className="mt-3 flex items-center justify-center gap-1.5 text-xs text-slate-500">
                      <ShieldCheck className="h-4 w-4 text-emerald-600" />
                      Pagamento seguro via Mercado Pago
                    </div>
                  </div>
                </div>

                <div className="flex min-h-[420px] flex-col justify-between rounded-3xl border border-slate-200 bg-white/90 p-8 shadow-lg backdrop-blur transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl">
                  <div className="flex flex-col items-center text-center">
                    <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-violet-100 text-violet-700">
                      <Crown className="h-6 w-6" />
                    </div>
                    <p className="mb-3 text-xl font-semibold text-slate-800">Plano profissional</p>
                    <p className="mb-4 max-w-[28ch] text-sm leading-relaxed text-slate-500">
                      Ate 10 imoveis ativos.
                    </p>
                    <div className="mb-4 w-full rounded-2xl border border-violet-100 bg-violet-50/70 p-4">
                      <p className="text-xs uppercase tracking-wide text-slate-400">Plano Start</p>
                      <p className="mt-1 text-3xl font-bold text-slate-900">{proPlanPriceLabel}</p>
                      <p className="text-sm text-slate-500">/mes</p>
                    </div>
                  </div>
                  <div className="mt-6">
                    <button
                      type="button"
                      onClick={() => {
                        setCheckoutError(null);
                        setShowPlanoModal(true);
                      }}
                      disabled={checkoutLoading !== null}
                      className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-3 text-sm font-medium text-violet-700 transition hover:bg-violet-50 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {checkoutLoading === "pro_plan" ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Abrindo checkout...
                        </>
                      ) : (
                        "Conhecer plano"
                      )}
                    </button>
                    <div className="mt-3 flex items-center justify-center gap-1.5 text-xs text-slate-500">
                      <ShieldCheck className="h-4 w-4 text-emerald-600" />
                      Pagamento seguro via Mercado Pago
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-8 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
                  <div className="flex min-h-[150px] flex-col items-center rounded-2xl border border-slate-100 bg-slate-50/70 p-4 text-center">
                    <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-full bg-amber-100 text-amber-700">
                      <Sparkles className="h-4 w-4" />
                    </div>
                    <p className="font-semibold text-slate-900">Mais visibilidade</p>
                    <p className="mt-1 text-xs text-slate-600">Seu anúncio aparece primeiro nos resultados</p>
                  </div>
                  <div className="flex min-h-[150px] flex-col items-center rounded-2xl border border-slate-100 bg-slate-50/70 p-4 text-center">
                    <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 text-blue-700">
                      <MessageCircleMore className="h-4 w-4" />
                    </div>
                    <p className="font-semibold text-slate-900">Mais contatos</p>
                    <p className="mt-1 text-xs text-slate-600">Receba mais mensagens de interessados</p>
                  </div>
                  <div className="flex min-h-[150px] flex-col items-center rounded-2xl border border-slate-100 bg-slate-50/70 p-4 text-center">
                    <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                      <Timer className="h-4 w-4" />
                    </div>
                    <p className="font-semibold text-slate-900">Venda mais rápido</p>
                    <p className="mt-1 text-xs text-slate-600">Imóveis destacados tendem a gerar mais oportunidades</p>
                  </div>
                  <div className="flex min-h-[150px] flex-col items-center rounded-2xl border border-slate-100 bg-slate-50/70 p-4 text-center">
                    <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-full bg-violet-100 text-violet-700">
                      <ShieldCheck className="h-4 w-4" />
                    </div>
                    <p className="font-semibold text-slate-900">Pagamento seguro</p>
                    <p className="mt-1 text-xs text-slate-600">Ambiente protegido via Mercado Pago</p>
                  </div>
                </div>
              </div>

              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <Link
                  href="/dashboard/particular/imoveis"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  <Home className="h-4 w-4" />
                  Ver meus imóveis
                </Link>
                <Link
                  href="/dashboard/particular"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Voltar ao painel
                </Link>
              </div>

              {checkoutError ? <p className="mt-4 text-center text-sm text-red-600">{checkoutError}</p> : null}
            </div>
          </section>
        </div>
      </section>
      {showHighlightModal ? (
        <HighlightPurchaseModal
          propertyId={highlightTargetPropertyId}
          propertyTitle={firstActiveProperty?.titulo || "Seu imóvel"}
          selectableProperties={activeProperties.map((imovel) => ({
            id: imovel.id,
            title: imovel.titulo,
            city: imovel.cidade,
          }))}
          onNoProperties={() => router.replace("/dashboard/particular/cadastrar")}
          onClose={() => setShowHighlightModal(false)}
          loginRedirect="/dashboard/particular/planos"
        />
      ) : null}
      <AnunciarImovelModal
        open={showAnunciarModal}
        onClose={() => setShowAnunciarModal(false)}
        onContinueSingle={() => {
          setShowAnunciarModal(false);
          void startExtraListingCheckout();
        }}
        singlePriceLabel={extraListingPriceLabel}
        loadingSingle={checkoutLoading === "extra_listing"}
      />
      <PlanoProfissionalModal
        isOpen={showPlanoModal}
        onClose={() => setShowPlanoModal(false)}
        onConfirm={() => {
          setShowPlanoModal(false);
          void startProfessionalPlanCheckout();
        }}
      />
    </div>
  );
}

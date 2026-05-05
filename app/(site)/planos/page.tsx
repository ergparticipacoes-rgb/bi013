"use client";

import Link from "next/link";
import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowLeft, MessageCircle } from "lucide-react";
import PlansSection from "@/components/PlansSection";
import PlanosCheckoutBanners from "@/components/checkout-feedback/PlanosCheckoutBanners";
import { PUBLIC_PLAN_SLUGS } from "@/lib/planos-return-url";

function PlanosPageInner() {
  const searchParams = useSearchParams();
  const planParam = searchParams.get("plan");
  const billingParam = searchParams.get("billing");

  /** Sempre abrir /planos no topo; sem hash na barra (evita scroll por âncora ao carregar). */
  useEffect(() => {
    if (typeof window === "undefined") return;
    const prevRestore = window.history.scrollRestoration;
    window.history.scrollRestoration = "manual";
    if (window.location.hash) {
      const { pathname, search } = window.location;
      window.history.replaceState(null, "", `${pathname}${search}`);
    }
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    return () => {
      window.history.scrollRestoration = prevRestore;
    };
  }, []);

  const initialPlanId = useMemo(() => {
    if (!planParam || !PUBLIC_PLAN_SLUGS.has(planParam)) return null;
    return planParam;
  }, [planParam]);

  const [billingCycle, setBillingCycle] = useState<"monthly" | "semiannual" | "annual">(() =>
    billingParam === "semiannual" || billingParam === "annual" ? billingParam : "monthly"
  );

  return (
    <>
      <section className="relative overflow-hidden bg-gradient-to-b from-[#001A29] to-[#001F33] py-12 text-white md:py-20">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 md:px-8 relative z-10 text-center">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.25, 0.1, 0.25, 1] }}
          >
            <h1 className="px-1 text-2xl font-playfair font-bold leading-tight text-white sm:text-3xl md:mb-6 md:text-4xl">
              Planos para anunciar imóveis na região 013
            </h1>
            <p className="mx-auto mb-6 mt-4 max-w-xl px-1 text-base font-medium text-white/90 sm:text-lg md:mb-8">
              Comece grátis ou escale sua carteira com mais visibilidade.
            </p>
            <div className="mt-6 flex flex-col items-stretch justify-center gap-3 sm:mt-7 sm:flex-row sm:items-center sm:gap-4">
              <Link
                href="#plan-card-free"
                className="inline-flex min-h-[48px] items-center justify-center rounded-full bg-gradient-to-r from-[#D4AF37] to-[#F2D46B] px-7 py-3 text-base font-bold text-[#0D1B2A] shadow-md transition hover:brightness-105"
              >
                Começar grátis
              </Link>
              <Link
                href="#precos-planos"
                className="inline-flex min-h-[48px] items-center justify-center rounded-full border-2 border-white/35 bg-white/5 px-7 py-3 text-base font-semibold text-white backdrop-blur-sm transition hover:bg-white/10 hover:border-white/50"
              >
                Ver planos
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      <PlansSection
        billingCycle={billingCycle}
        setBillingCycle={setBillingCycle}
        initialPlanId={initialPlanId}
      />

      {/* CTA suporte */}
      <section className="py-14 md:py-20 px-4 sm:px-6 md:px-10 lg:px-20 bg-[#E8EBF0] border-t border-[#D1D5DB] relative overflow-hidden">
        <div className="max-w-3xl mx-auto text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.25, 0.1, 0.25, 1] }}
            viewport={{ once: true, amount: 0.2 }}
          >
            <div className="inline-flex items-center justify-center w-16 h-16 sm:w-20 sm:h-20 bg-white rounded-full mb-5 border-2 border-[#E2E8F0] shadow-md">
              <MessageCircle className="w-8 h-8 sm:w-10 sm:h-10 text-[#D4AF37]" strokeWidth={2.5} />
            </div>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-playfair font-semibold mb-3 md:mb-4 text-[#0D1B2A] px-1">
              Dúvidas sobre qual plano fecha com sua operação?
            </h2>
            <p className="text-base md:text-lg text-[#5C7080] mb-7 max-w-xl mx-auto leading-relaxed font-medium px-1">
              Fale com o time e alinhe volume de anúncios, equipe e necessidade de visibilidade.
            </p>
            <Link
              href="/suporte"
              className="relative inline-block min-h-[48px] px-8 py-4 font-semibold rounded-full shadow-sm hover:shadow-lg transition-all duration-300 text-base md:text-lg before:absolute before:inset-0 before:rounded-full before:bg-gradient-to-r before:from-[#D4AF37] before:to-[#F2D46B] before:transition-all before:duration-300 hover:before:brightness-105 before:-z-10"
            >
              <span className="relative z-10 text-[#0D1B2A]">Falar com o time →</span>
            </Link>
          </motion.div>
        </div>
      </section>

      <section className="py-8 md:py-10 px-4 sm:px-6 md:px-10 lg:px-20 bg-[#E8EBF0] border-t border-[#D1D5DB]">
        <div className="max-w-7xl mx-auto">
          <Link
            href="/"
            className="inline-flex items-center gap-3 text-[#5C7080] hover:text-[#0D1B2A] transition-all duration-300 text-base md:text-lg font-semibold group min-h-[44px]"
          >
            <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform shrink-0" strokeWidth={2.5} />
            <span>Voltar para Home</span>
          </Link>
        </div>
      </section>
    </>
  );
}

function PlanosFallback() {
  return (
    <div className="min-h-[40vh] flex items-center justify-center bg-[#fdfdfd]">
      <p className="text-sm text-[#64748B]">Carregando planos…</p>
    </div>
  );
}

export default function PlanosPage() {
  return (
    <main className="min-h-screen bg-[#fdfdfd] dark:bg-[#0d1117] transition-colors duration-300">
      <Suspense fallback={null}>
        <PlanosCheckoutBanners />
      </Suspense>
      <Suspense fallback={<PlanosFallback />}>
        <PlanosPageInner />
      </Suspense>
    </main>
  );
}

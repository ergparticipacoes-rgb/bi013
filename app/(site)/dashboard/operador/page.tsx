"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useCallback } from "react";
import { motion } from "framer-motion";
import { Building2, Plus, List, Loader2 } from "lucide-react";
import { useMe } from "@/contexts/MeContext";
import DashboardPrimeiroImovelOnboarding from "@/components/dashboard/DashboardPrimeiroImovelOnboarding";

export default function OperadorDashboardPage() {
  const router = useRouter();
  const { user, loading, error } = useMe();
  const [imovelCount, setImovelCount] = useState<number | null>(null);

  const loadImovelCount = useCallback(async () => {
    try {
      const res = await fetch("/api/imoveis?mine=1", { credentials: "include" });
      const data = await res.json();
      if (!data.success || !Array.isArray(data.raw)) {
        setImovelCount(0);
        return;
      }
      setImovelCount(data.raw.length);
    } catch {
      setImovelCount(0);
    }
  }, []);

  useEffect(() => {
    if (loading) return;
    if (!user || error) {
      router.replace("/auth/login?redirect=/dashboard/operador");
      return;
    }
    if (user.role !== "operador_master") {
      router.replace("/dashboard/particular");
      return;
    }
    void loadImovelCount();
  }, [loading, user, error, router, loadImovelCount]);

  if (loading || !user || error || user.role !== "operador_master") {
    return (
      <div className="flex min-h-[40vh] flex-col items-center justify-center gap-2 text-gray-600">
        <Loader2 className="h-8 w-8 animate-spin text-accent-600" />
        <p className="text-sm">Carregando…</p>
      </div>
    );
  }

  const semImoveis = imovelCount === 0;

  return (
    <div className="min-h-screen bg-neutral013bg">
      <section className="border-b border-gray-100 bg-gradient-to-b from-white to-gray-50/40 py-12 px-6 md:px-10">
        <div className="mx-auto max-w-4xl">
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
            <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-accent-200 bg-accent-50 px-3 py-1 text-xs font-semibold text-accent-900">
              <Building2 className="h-3.5 w-3.5" aria-hidden />
              Operador comercial
            </div>
            <h1 className="font-playfair text-3xl font-bold text-gray-900 md:text-4xl">
              Olá, {user.nome?.split(" ")[0] ?? "operador"}
            </h1>
            <p className="mt-2 text-gray-600">
              Cadastre imóveis de parceiros e demandas da busca personalizada. Publicação imediata; por padrão, o
              contato dos anúncios é o <span className="font-semibold text-gray-800">WhatsApp central</span> da
              operação.
            </p>
            <p className="mt-2 text-sm text-gray-600">
              No formulário de cadastro, quando a opção estiver disponível, você pode usar{" "}
              <span className="font-semibold">contato alternativo</span> (modo customizado) em vez do número central.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/dashboard/operador/cadastrar"
                className="inline-flex items-center gap-2 rounded-xl bg-accent-500 px-5 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-accent-600"
              >
                <Plus className="h-4 w-4" />
                Novo imóvel
              </Link>
              <Link
                href="/dashboard/operador/imoveis"
                className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-gray-800 shadow-sm transition hover:bg-gray-50"
              >
                <List className="h-4 w-4" />
                Meus anúncios
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {imovelCount === null ? (
        <section className="flex justify-center py-12 px-6">
          <Loader2 className="h-8 w-8 animate-spin text-accent-500" aria-label="Carregando resumo" />
        </section>
      ) : (
        semImoveis && (
          <section className="px-6 py-12 md:px-10 md:py-14">
            <div className="mx-auto max-w-3xl">
              <DashboardPrimeiroImovelOnboarding
                hrefCadastrar="/dashboard/operador/cadastrar"
                variant="operador"
              />
            </div>
          </section>
        )
      )}
    </div>
  );
}

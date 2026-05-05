"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Settings, User, Loader2 } from "lucide-react";
import PasswordChangeForm from "@/components/PasswordChangeForm";
import { useMe } from "@/contexts/MeContext";
import PageHeader from "@/components/dashboard/PageHeader";

export default function ProConfiguracoesPage() {
  const router = useRouter();
  const { user, loading, error } = useMe();

  useEffect(() => {
    if (loading) return;
    if (!user || error) {
      router.replace("/auth/login?redirect=/dashboard/pro/configuracoes");
      return;
    }
    if (user.role !== "profissional") {
      router.replace("/dashboard/particular");
      return;
    }
    if (!user.plano) router.replace("/planos");
  }, [loading, user, error, router]);

  if (loading || !user || error || user.role !== "profissional" || !user.plano) {
    return (
      <div className="flex min-h-[40vh] flex-col items-center justify-center gap-2 text-gray-600">
        <Loader2 className="h-8 w-8 animate-spin text-accent-600" />
        <p className="text-sm">Carregando…</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral013bg transition-colors duration-500 ease-in-out">
      <section className="border-b border-gray-100 bg-white px-6 py-8 md:px-10 lg:px-20">
        <div className="mx-auto max-w-7xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0, 0, 0.58, 1] }}
          >
            <PageHeader
              title="Configurações"
              subtitle="Atualize seus dados, preferências e informações de contato."
              action={
                <div className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-xs text-gray-700">
                  <Settings className="h-4 w-4 text-primary-600" />
                  Conta profissional — {user.email}
                </div>
              }
              className="mb-0 flex flex-col gap-4 md:flex-row md:items-center md:justify-between"
            />
          </motion.div>
        </div>
      </section>
      <section className="px-6 py-10 md:px-10 lg:px-20">
        <div className="mx-auto max-w-xl rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center gap-2 text-gray-900">
            <User className="h-5 w-5 text-accent-600" />
            <span className="font-semibold">Segurança</span>
          </div>
          <PasswordChangeForm />
        </div>
      </section>
    </div>
  );
}

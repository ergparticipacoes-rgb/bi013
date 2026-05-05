"use client";

import type { ReactNode } from "react";
import DashboardShell from "@/components/DashboardShell";

/**
 * Mesmo padrão de /dashboard/pro e /dashboard/particular: DashboardShell envolve MeProvider
 * e shell (sidebar + top bar) para todas as rotas filhas (/, /cadastrar, /imoveis).
 */
export default function DashboardOperadorLayout({ children }: { children: ReactNode }) {
  return (
    <DashboardShell
      variant="operador"
      title="Painel operador"
      subtitle="Cadastros comerciais e parceiros"
    >
      {children}
    </DashboardShell>
  );
}

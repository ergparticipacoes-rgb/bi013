"use client";

import { useMemo } from "react";
import { usePathname } from "next/navigation";
import DashboardShell from "@/components/DashboardShell";

const TITLES: { prefix: string; title: string; subtitle?: string }[] = [
  { prefix: "/dashboard/admin/usuarios", title: "Usuários", subtitle: "Contas e perfis" },
  { prefix: "/dashboard/admin/imoveis", title: "Imóveis", subtitle: "Anúncios da plataforma" },
  { prefix: "/dashboard/admin/leads", title: "Leads", subtitle: "Contatos capturados" },
  { prefix: "/dashboard/admin/financeiro", title: "Financeiro", subtitle: "Pagamentos e vencimentos" },
  { prefix: "/dashboard/admin/pagamentos", title: "Pagamentos", subtitle: "Financeiro e auditoria" },
  { prefix: "/dashboard/admin/vencimentos", title: "Vencimentos", subtitle: "Cobrança e renovação" },
  { prefix: "/dashboard/admin/relatorios", title: "Relatórios", subtitle: "Métricas e neural" },
  { prefix: "/dashboard/admin/configuracoes", title: "Configurações", subtitle: "Preferências do painel" },
  { prefix: "/dashboard/imoveis", title: "Imóveis", subtitle: "Gestão de anúncios" },
  { prefix: "/dashboard/leads", title: "Leads", subtitle: "Contatos da plataforma" },
  { prefix: "/dashboard/neural", title: "Neural / Analytics", subtitle: "Métricas avançadas" },
  { prefix: "/dashboard/admin", title: "Painel administrativo", subtitle: "Gestão da plataforma" },
];

function titleForPath(pathname: string | null) {
  if (!pathname) {
    return { title: "Painel administrativo", subtitle: "Gestão da plataforma" };
  }
  if (pathname === "/dashboard") {
    return { title: "Dashboard", subtitle: "Visão geral" };
  }
  const sorted = [...TITLES].sort((a, b) => b.prefix.length - a.prefix.length);
  const hit = sorted.find((t) => pathname === t.prefix || pathname.startsWith(`${t.prefix}/`));
  if (hit) return { title: hit.title, subtitle: hit.subtitle };
  return { title: "Painel administrativo", subtitle: "Gestão da plataforma" };
}

export default function AdminDashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const meta = useMemo(() => titleForPath(pathname), [pathname]);

  return (
    <DashboardShell variant="admin" title={meta.title} subtitle={meta.subtitle}>
      {children}
    </DashboardShell>
  );
}

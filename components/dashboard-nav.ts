import type { LucideIcon } from "lucide-react";
import {
  LayoutDashboard,
  FileText,
  ClipboardList,
  Sparkles,
  Settings,
  Home,
  Users,
  Building2,
  CreditCard,
  LineChart,
  UserCircle,
  Inbox,
  WalletCards,
} from "lucide-react";

export type DashboardVariant = "particular" | "pro" | "admin" | "operador";

export type NavItem = {
  icon: LucideIcon;
  label: string;
  href: string;
  id: string;
};

export const NAV_PARTICULAR: NavItem[] = [
  { icon: Home, label: "Dashboard", href: "/dashboard/particular", id: "dashboard" },
  {
    icon: FileText,
    label: "Cadastrar Imóvel",
    href: "/dashboard/particular/cadastrar?from=menu",
    id: "cadastrar",
  },
  { icon: ClipboardList, label: "Meus Imóveis", href: "/dashboard/particular/imoveis", id: "imoveis" },
  { icon: Sparkles, label: "Planos & Destaques", href: "/dashboard/particular/planos", id: "destaques" },
  { icon: Settings, label: "Configurações", href: "/dashboard/particular/configuracoes", id: "configuracoes" },
];

export const NAV_PRO: NavItem[] = [
  { icon: LayoutDashboard, label: "Painel", href: "/dashboard/pro", id: "dashboard" },
  { icon: ClipboardList, label: "Meus Imóveis", href: "/dashboard/pro/imoveis", id: "imoveis" },
  {
    icon: FileText,
    label: "Cadastrar Imóvel",
    href: "/dashboard/pro/cadastrar?from=menu",
    id: "cadastrar",
  },
  { icon: Users, label: "Leads", href: "/dashboard/pro/leads", id: "leads" },
  { icon: CreditCard, label: "Plano atual", href: "/dashboard/pro/plano", id: "plano" },
  { icon: Sparkles, label: "Destaques", href: "/dashboard/pro/destaques", id: "destaques" },
  { icon: Settings, label: "Configurações", href: "/dashboard/pro/configuracoes", id: "configuracoes" },
];

/** Painel operador comercial (role operador_master) — mesmas áreas do fluxo pro, rotas /dashboard/operador/* */
export const NAV_OPERADOR: NavItem[] = [
  { icon: LayoutDashboard, label: "Dashboard", href: "/dashboard/operador", id: "dashboard" },
  {
    icon: FileText,
    label: "Cadastrar imóvel",
    href: "/dashboard/operador/cadastrar?from=menu",
    id: "cadastrar",
  },
  { icon: ClipboardList, label: "Meus imóveis", href: "/dashboard/operador/imoveis", id: "imoveis" },
];

export const NAV_ADMIN: NavItem[] = [
  { icon: LayoutDashboard, label: "Dashboard", href: "/dashboard/admin", id: "dashboard" },
  { icon: UserCircle, label: "Usuários", href: "/dashboard/admin/usuarios", id: "usuarios" },
  { icon: Building2, label: "Imóveis", href: "/dashboard/imoveis", id: "imoveis" },
  { icon: Inbox, label: "Leads", href: "/dashboard/admin/leads", id: "leads" },
  { icon: WalletCards, label: "Financeiro", href: "/dashboard/admin/financeiro", id: "financeiro" },
  { icon: LineChart, label: "Relatórios", href: "/dashboard/admin/relatorios", id: "relatorios" },
  { icon: Settings, label: "Configurações", href: "/dashboard/admin/configuracoes", id: "configuracoes" },
];

export const NAV_BY_VARIANT: Record<DashboardVariant, NavItem[]> = {
  particular: NAV_PARTICULAR,
  pro: NAV_PRO,
  admin: NAV_ADMIN,
  operador: NAV_OPERADOR,
};

export const BRAND_BY_VARIANT: Record<DashboardVariant, { title: string; subtitle: string }> = {
  particular: { title: "Busca Imóveis 013®", subtitle: "Painel do proprietário" },
  pro: { title: "Busca Imóveis 013®", subtitle: "Painel profissional" },
  admin: { title: "Busca Imóveis 013®", subtitle: "Administração" },
  operador: { title: "Busca Imóveis 013®", subtitle: "Operador comercial" },
};

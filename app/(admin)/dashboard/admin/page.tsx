import Link from "next/link";
import {
  Users,
  Building2,
  UserCircle,
  Inbox,
  LineChart,
  ArrowRight,
  Home,
} from "lucide-react";
import AdminHomeStats from "./AdminHomeStats";

const summary = [
  { label: "Usuários cadastrados", value: "—", hint: "API users" },
  { label: "Particulares", value: "—", hint: "role: particular" },
  { label: "Profissionais", value: "—", hint: "role: profissional" },
  { label: "Imóveis ativos", value: "—", hint: "coleção imóveis" },
  { label: "Leads (período)", value: "—", hint: "ver /dashboard/leads" },
  { label: "Receita / upsell", value: "—", hint: "placeholder" },
];

const quickLinks = [
  {
    title: "Imóveis recentes",
    description: "Listagem, status e destaque — painel completo.",
    href: "/dashboard/imoveis",
    icon: Building2,
  },
  {
    title: "Leads recentes",
    description: "Neural de leads e filtros.",
    href: "/dashboard/leads",
    icon: Inbox,
  },
  {
    title: "Neural / Analytics",
    description: "Métricas e painel neural.",
    href: "/dashboard/neural",
    icon: LineChart,
  },
  {
    title: "Usuários",
    description: "Contas particular e profissional (evolução).",
    href: "/dashboard/admin/usuarios",
    icon: Users,
  },
];

export default function AdminHubPage() {
  return (
    <div className="bg-gray-50 px-4 py-8 md:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 md:text-3xl">Painel administrativo</h1>
            <p className="mt-2 max-w-2xl text-gray-600">
              Central Busca Imóveis 013. Acima, filas operacionais com contagem ao vivo; abaixo, visão geral e atalhos.
            </p>
          </div>
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-accent-700 hover:text-accent-800"
          >
            <Home className="h-4 w-4" />
            Site público
          </Link>
        </div>

        <AdminHomeStats />

        <section className="mb-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {summary.map((s) => (
            <div
              key={s.label}
              className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm"
            >
              <p className="text-xs font-medium uppercase tracking-wide text-gray-500">{s.label}</p>
              <p className="mt-2 text-2xl font-bold text-gray-900">{s.value}</p>
              <p className="mt-1 text-xs text-gray-400">{s.hint}</p>
            </div>
          ))}
        </section>

        <section className="mb-12">
          <h2 className="mb-4 font-playfair text-xl font-semibold text-gray-900">Atalhos</h2>
          <ul className="grid gap-4 sm:grid-cols-2">
            {quickLinks.map((c) => {
              const Icon = c.icon;
              return (
                <li key={c.href}>
                  <Link
                    href={c.href}
                    className="block rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:border-accent-500/40 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500"
                  >
                    <div className="flex items-start gap-4">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-accent-500/10 text-accent-600">
                        <Icon className="h-5 w-5" aria-hidden />
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="font-semibold text-gray-900">{c.title}</h3>
                        <p className="mt-1 text-sm text-gray-600">{c.description}</p>
                        <span className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-accent-600">
                          Abrir <ArrowRight className="h-4 w-4" />
                        </span>
                      </div>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="grid gap-8 lg:grid-cols-3">
          <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm lg:col-span-1">
            <div className="mb-4 flex items-center gap-2">
              <Building2 className="h-5 w-5 text-primary-700" />
              <h3 className="font-semibold text-gray-900">Imóveis recentes</h3>
            </div>
            <p className="text-sm text-gray-600">Título, anunciante, status, editar, destacar, ocultar.</p>
            <div className="mt-6 rounded-lg border border-dashed border-gray-200 py-8 text-center text-sm text-gray-500">
              Use o módulo completo em Imóveis.
            </div>
            <Link href="/dashboard/imoveis" className="mt-4 inline-block text-sm font-medium text-accent-600 hover:underline">
              Ir para imóveis
            </Link>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm lg:col-span-1">
            <div className="mb-4 flex items-center gap-2">
              <Inbox className="h-5 w-5 text-accent-600" />
              <h3 className="font-semibold text-gray-900">Leads recentes</h3>
            </div>
            <p className="text-sm text-gray-600">Nome, origem, cidade, data, detalhes.</p>
            <div className="mt-6 rounded-lg border border-dashed border-gray-200 py-8 text-center text-sm text-gray-500">
              Dados ao vivo no painel de leads.
            </div>
            <Link href="/dashboard/leads" className="mt-4 inline-block text-sm font-medium text-accent-600 hover:underline">
              Ir para leads
            </Link>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm lg:col-span-1">
            <div className="mb-4 flex items-center gap-2">
              <UserCircle className="h-5 w-5 text-gray-700" />
              <h3 className="font-semibold text-gray-900">Usuários recentes</h3>
            </div>
            <p className="text-sm text-gray-600">Nome, tipo, plano, status, editar.</p>
            <div className="mt-6 rounded-lg border border-dashed border-gray-200 py-8 text-center text-sm text-gray-500">
              CRUD em evolução — veja a página Usuários.
            </div>
            <Link href="/dashboard/admin/usuarios" className="mt-4 inline-block text-sm font-medium text-accent-600 hover:underline">
              Ir para usuários
            </Link>
          </div>
        </section>

        <section className="mt-10 rounded-xl border border-accent-200 bg-accent-50/50 p-6">
          <p className="font-medium text-gray-900">Financeiro centralizado</p>
          <p className="mt-1 text-sm text-gray-600">
            Pagamentos e vencimentos agora ficam em um único módulo operacional.
          </p>
          <div className="mt-4">
            <Link
              href="/dashboard/admin/financeiro"
              className="inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-accent-800 shadow-sm ring-1 ring-accent-200 hover:bg-accent-50"
            >
              Abrir Financeiro
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}

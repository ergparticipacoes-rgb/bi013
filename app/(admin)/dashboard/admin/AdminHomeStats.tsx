"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ClipboardCheck,
  Inbox,
  LifeBuoy,
  ImageOff,
  PhoneOff,
  Receipt,
  ArrowRight,
} from "lucide-react";
import { SYSTEM_MESSAGES } from "@/lib/system-messages";

type OpsSummary = {
  imoveisAguardandoConferencia: number;
  imoveisPendentesPublicacao: number;
  leadsNovos: number;
  mensagensSuporteNovas: number;
  imoveisSemFoto: number;
  imoveisSemContatoValido: number;
  pendingPayments: number;
};

const defaultOps: OpsSummary = {
  imoveisAguardandoConferencia: 0,
  imoveisPendentesPublicacao: 0,
  leadsNovos: 0,
  mensagensSuporteNovas: 0,
  imoveisSemFoto: 0,
  imoveisSemContatoValido: 0,
  pendingPayments: 0,
};

type OpsCard = {
  key: keyof OpsSummary;
  title: string;
  href: string;
  linkLabel: string;
  icon: typeof ClipboardCheck;
  badgeClass: string;
};

const OPS_CARDS: OpsCard[] = [
  {
    key: "imoveisAguardandoConferencia",
    title: "Imóveis aguardando conferência",
    href: "/dashboard/imoveis?fila=aguardando_conferencia",
    linkLabel: "Abrir fila",
    icon: ClipboardCheck,
    badgeClass: "bg-amber-100 text-amber-950",
  },
  {
    key: "leadsNovos",
    title: "Leads novos",
    href: "/dashboard/leads?status=novo",
    linkLabel: "Ver leads",
    icon: Inbox,
    badgeClass: "bg-violet-100 text-violet-950",
  },
  {
    key: "mensagensSuporteNovas",
    title: "Mensagens de suporte (novas)",
    href: "/dashboard/leads?status=novo&canal=pagina_suporte",
    linkLabel: "Abrir suporte",
    icon: LifeBuoy,
    badgeClass: "bg-sky-100 text-sky-950",
  },
  {
    key: "imoveisSemFoto",
    title: "Imóveis sem foto",
    href: "/dashboard/imoveis?fila=sem_foto",
    linkLabel: "Corrigir anúncios",
    icon: ImageOff,
    badgeClass: "bg-orange-100 text-orange-950",
  },
  {
    key: "imoveisSemContatoValido",
    title: "Imóveis sem contato válido",
    href: "/dashboard/imoveis?fila=sem_contato",
    linkLabel: "Revisar contatos",
    icon: PhoneOff,
    badgeClass: "bg-rose-100 text-rose-950",
  },
  {
    key: "pendingPayments",
    title: "Pagamentos pendentes",
    href: "/dashboard/admin/pagamentos?filter=pending",
    linkLabel: "Ver financeiro",
    icon: Receipt,
    badgeClass: "bg-emerald-100 text-emerald-950",
  },
];

export default function AdminHomeStats() {
  const [data, setData] = useState<OpsSummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/admin/summary", { credentials: "include" });
        const j = await res.json();
        if (!cancelled && j.success) {
          setData({
            imoveisAguardandoConferencia: j.imoveisAguardandoConferencia ?? 0,
            imoveisPendentesPublicacao: j.imoveisPendentesPublicacao ?? j.pendingImoveis ?? 0,
            leadsNovos: j.leadsNovos ?? 0,
            mensagensSuporteNovas: j.mensagensSuporteNovas ?? 0,
            imoveisSemFoto: j.imoveisSemFoto ?? 0,
            imoveisSemContatoValido: j.imoveisSemContatoValido ?? 0,
            pendingPayments: j.pendingPayments ?? 0,
          });
        }
      } catch {
        if (!cancelled) setData(defaultOps);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading || !data) {
    return (
      <section className="mb-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {OPS_CARDS.map((c) => (
          <div key={c.key} className="h-28 animate-pulse rounded-xl bg-gray-100" aria-hidden />
        ))}
      </section>
    );
  }

  const zeroOps = OPS_CARDS.every((c) => data[c.key] === 0);

  return (
    <>
      <section className="mb-4">
        <h2 className="font-playfair text-lg font-semibold text-gray-900">Central operacional</h2>
        <p className="mt-1 text-sm text-gray-600">
          Contagens rápidas (MongoDB). Itens com número acima de zero costumam precisar de ação.
        </p>
      </section>

      <section className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {OPS_CARDS.map((c) => {
          const Icon = c.icon;
          const n = data[c.key];
          return (
            <div
              key={c.key}
              className="flex flex-col rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:border-accent-500/30"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 flex-1 items-center gap-2">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent-500/10 text-accent-700">
                    <Icon className="h-4 w-4" aria-hidden />
                  </div>
                  <p className="text-sm font-semibold leading-snug text-gray-900">{c.title}</p>
                </div>
                <span
                  className={`shrink-0 rounded-full px-2.5 py-1 text-lg font-bold tabular-nums ${c.badgeClass}`}
                  aria-label={`Total: ${n}`}
                >
                  {n}
                </span>
              </div>
              <Link
                href={c.href}
                className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-accent-600 hover:underline"
              >
                {c.linkLabel} <ArrowRight className="h-4 w-4 shrink-0" aria-hidden />
              </Link>
            </div>
          );
        })}
      </section>

      {data.imoveisPendentesPublicacao > 0 && (
        <div className="mb-10 rounded-xl border border-orange-200 bg-orange-50/80 px-4 py-3 text-sm text-orange-950">
          <span className="font-semibold">{data.imoveisPendentesPublicacao}</span> imóvel(is) com status{" "}
          <span className="font-medium">pendente</span> (fila de publicação).{" "}
          <Link href="/dashboard/imoveis?fila=pendente" className="font-semibold text-accent-800 underline">
            Abrir fila
          </Link>
        </div>
      )}

      {zeroOps && !data.imoveisPendentesPublicacao && (
        <p className="mb-10 rounded-xl border border-gray-100 bg-white/80 px-4 py-3 text-center text-sm text-gray-600">
          {SYSTEM_MESSAGES.adminSemPendencias}
        </p>
      )}
    </>
  );
}

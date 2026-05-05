"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { MessageCircle, CheckCircle2, Ban, RotateCcw } from "lucide-react";
import { generateWhatsAppLink, normalizeWhatsAppPhone } from "@/lib/whatsapp";
import { getMensagemParticular, getMensagemProfissional } from "@/lib/whatsapp-messages";
import { emitUiFeedback } from "@/lib/ui-feedback";

type TabKey = "particular" | "profissional";
type ParticularFilter = "all" | "7d" | "3d" | "expired" | "pending_contact" | "done_contact";
type ProfissionalFilter = "all" | "7d" | "3d" | "expired" | "delinquent" | "active";

type SummaryCards = {
  particularesVencendo: number;
  particularesVencidos: number;
  profissionaisVencendo: number;
  profissionaisVencidos: number;
  receitaPotencialReativacao: number;
  receitaMensalEmRisco: number;
};

type ParticularRow = {
  id: string;
  titulo: string;
  clienteNome: string;
  clientCode: string | null;
  whatsapp: string;
  cidade: string;
  bairro: string;
  publicadoEm: string | null;
  venceEm: string;
  diasRestantes: number;
  status: "active" | "expiring" | "expired";
  contatoStatus: "pending" | "done";
};

type ProfissionalRow = {
  id: string;
  userId: string;
  clienteNome: string;
  clientCode: string | null;
  plano: string;
  valorMensal: number;
  vencimento: string;
  diasRestantes: number;
  status: "active" | "expiring" | "expired" | "delinquent";
  imoveisAtivos: number;
  whatsapp: string;
  contatoStatus: "pending" | "done";
};

function formatDate(value: string | null): string {
  if (!value) return "—";
  return new Date(value).toLocaleDateString("pt-BR");
}

function statusLabel(status: string) {
  if (status === "active") return "ativo";
  if (status === "expiring") return "vencendo";
  if (status === "expired") return "vencido";
  return "inadimplente";
}

export default function AdminVencimentosPage() {
  const [tab, setTab] = useState<TabKey>("particular");
  const [pFilter, setPFilter] = useState<ParticularFilter>("all");
  const [proFilter, setProFilter] = useState<ProfissionalFilter>("all");
  const [summary, setSummary] = useState<SummaryCards | null>(null);
  const [particularRows, setParticularRows] = useState<ParticularRow[]>([]);
  const [proRows, setProRows] = useState<ProfissionalRow[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [s, p, pro] = await Promise.all([
        fetch("/api/admin/vencimentos/summary", { credentials: "include" }).then((r) => r.json()),
        fetch("/api/admin/vencimentos/particular", { credentials: "include" }).then((r) => r.json()),
        fetch("/api/admin/vencimentos/profissional", { credentials: "include" }).then((r) => r.json()),
      ]);
      if (s.success) setSummary(s.cards);
      if (p.success && Array.isArray(p.rows)) setParticularRows(p.rows);
      if (pro.success && Array.isArray(pro.rows)) setProRows(pro.rows);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const filteredParticular = useMemo(() => {
    return particularRows.filter((r) => {
      if (pFilter === "all") return true;
      if (pFilter === "7d") return r.status === "expiring" && r.diasRestantes <= 7;
      if (pFilter === "3d") return r.status === "expiring" && r.diasRestantes <= 3;
      if (pFilter === "expired") return r.status === "expired";
      if (pFilter === "pending_contact") return r.contatoStatus === "pending";
      if (pFilter === "done_contact") return r.contatoStatus === "done";
      return true;
    });
  }, [particularRows, pFilter]);

  const filteredPro = useMemo(() => {
    return proRows.filter((r) => {
      if (proFilter === "all") return true;
      if (proFilter === "7d") return r.status === "expiring" && r.diasRestantes <= 7;
      if (proFilter === "3d") return r.status === "expiring" && r.diasRestantes <= 3;
      if (proFilter === "expired") return r.status === "expired";
      if (proFilter === "delinquent") return r.status === "delinquent";
      if (proFilter === "active") return r.status === "active";
      return true;
    });
  }, [proRows, proFilter]);

  async function cobrarViaWhatsApp(row: { whatsapp: string; clienteNome: string; status?: string }, tipo: TabKey) {
    const phone = normalizeWhatsAppPhone(row.whatsapp || "");
    if (!phone) {
      emitUiFeedback("Telefone/WhatsApp inválido para cobrança.", "error");
      return;
    }
    const msg =
      tipo === "particular"
        ? getMensagemParticular({ nome: row.clienteNome, bairro: "sua região", dataVencimento: "breve" })
        : getMensagemProfissional({ nome: row.clienteNome, dataVencimento: "breve" });
    const link = generateWhatsAppLink(phone, msg);
    window.open(link, "_blank");
    emitUiFeedback("WhatsApp aberto com mensagem pronta.", "success");
  }

  async function markParticularContactDone(propertyId: string) {
    await fetch("/api/admin/vencimentos/particular", {
      method: "PATCH",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "mark_contact_done", propertyId }),
    });
    emitUiFeedback("Contato marcado como realizado.", "success");
    await load();
  }

  async function updateProfessional(subscriptionId: string, action: string) {
    const payload: Record<string, unknown> = { action, subscriptionId };
    if (action === "update_plan") {
      payload.planId = "start";
      payload.vencimento = new Date().toISOString().slice(0, 10);
      payload.valorMensal = 0;
    }
    await fetch("/api/admin/vencimentos/profissional", {
      method: "PATCH",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    emitUiFeedback("Assinatura atualizada.", "success");
    await load();
  }

  const cards = [
    {
      label: "Particulares vencendo",
      value: summary?.particularesVencendo ?? 0,
      onClick: () => {
        setTab("particular");
        setPFilter("7d");
      },
    },
    {
      label: "Particulares vencidos",
      value: summary?.particularesVencidos ?? 0,
      onClick: () => {
        setTab("particular");
        setPFilter("expired");
      },
    },
    {
      label: "Profissionais vencendo",
      value: summary?.profissionaisVencendo ?? 0,
      onClick: () => {
        setTab("profissional");
        setProFilter("7d");
      },
    },
    {
      label: "Profissionais vencidos",
      value: summary?.profissionaisVencidos ?? 0,
      onClick: () => {
        setTab("profissional");
        setProFilter("expired");
      },
    },
    {
      label: "Receita potencial de reativação",
      value: (summary?.receitaPotencialReativacao ?? 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" }),
      onClick: () => {
        setTab("particular");
        setPFilter("expired");
      },
    },
    {
      label: "Receita mensal em risco",
      value: (summary?.receitaMensalEmRisco ?? 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" }),
      onClick: () => {
        setTab("profissional");
        setProFilter("expired");
      },
    },
  ];

  return (
    <div className="bg-gray-50 px-4 py-8 md:px-8">
      <div className="mx-auto max-w-[1280px] space-y-6">
        <div className="grid gap-3 md:grid-cols-3">
          {cards.map((card) => (
            <button
              key={card.label}
              onClick={card.onClick}
              className="rounded-xl border border-gray-200 bg-white p-4 text-left shadow-sm hover:bg-gray-50"
              type="button"
            >
              <p className="text-xs font-medium uppercase text-gray-500">{card.label}</p>
              <p className="mt-2 text-2xl font-bold text-gray-900">{card.value}</p>
            </button>
          ))}
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setTab("particular")}
            className={`rounded-lg px-4 py-2 text-sm font-semibold ${tab === "particular" ? "bg-accent-600 text-white" : "bg-white text-gray-700 ring-1 ring-gray-200"}`}
          >
            Anúncios particulares
          </button>
          <button
            type="button"
            onClick={() => setTab("profissional")}
            className={`rounded-lg px-4 py-2 text-sm font-semibold ${tab === "profissional" ? "bg-accent-600 text-white" : "bg-white text-gray-700 ring-1 ring-gray-200"}`}
          >
            Planos profissionais
          </button>
        </div>

        {tab === "particular" ? (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
              {[
                ["all", "Todos"],
                ["7d", "Vencendo em 7 dias"],
                ["3d", "Vencendo em 3 dias"],
                ["expired", "Vencidos"],
                ["pending_contact", "Contato pendente"],
                ["done_contact", "Contato realizado"],
              ].map(([k, label]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setPFilter(k as ParticularFilter)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium ${pFilter === k ? "bg-accent-600 text-white" : "bg-white text-gray-700 ring-1 ring-gray-200"}`}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                  <tr>
                    <th className="px-3 py-3">Imóvel</th>
                    <th className="px-3 py-3">Cliente</th>
                    <th className="px-3 py-3">Cidade/Bairro</th>
                    <th className="px-3 py-3">Publicado</th>
                    <th className="px-3 py-3">Vence em</th>
                    <th className="px-3 py-3">Dias</th>
                    <th className="px-3 py-3">Status</th>
                    <th className="px-3 py-3 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {loading ? (
                    <tr><td colSpan={8} className="px-3 py-8 text-center text-gray-500">Carregando…</td></tr>
                  ) : filteredParticular.length === 0 ? (
                    <tr><td colSpan={8} className="px-3 py-8 text-center text-gray-500">Nenhum registro.</td></tr>
                  ) : (
                    filteredParticular.map((r) => (
                      <tr key={r.id}>
                        <td className="px-3 py-2">{r.titulo}</td>
                        <td className="px-3 py-2">{r.clienteNome} {r.clientCode ? `(${r.clientCode})` : ""}</td>
                        <td className="px-3 py-2">{r.cidade} / {r.bairro}</td>
                        <td className="px-3 py-2">{formatDate(r.publicadoEm)}</td>
                        <td className="px-3 py-2">{formatDate(r.venceEm)}</td>
                        <td className="px-3 py-2">{r.diasRestantes}</td>
                        <td className="px-3 py-2">{statusLabel(r.status)}</td>
                        <td className="px-3 py-2">
                          <div className="flex justify-end gap-2">
                            <Link href={`/dashboard/imoveis/editar/${r.id}`} className="text-xs text-blue-700 hover:underline">Ver imóvel</Link>
                            <button className="text-xs text-emerald-700 hover:underline" onClick={() => void cobrarViaWhatsApp(r, "particular")}><MessageCircle className="mr-1 inline h-3 w-3" />Cobrar via WhatsApp</button>
                            <button className="text-xs text-amber-700 hover:underline" onClick={() => void markParticularContactDone(r.id)}><CheckCircle2 className="mr-1 inline h-3 w-3" />Marcar contato realizado</button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
              {[
                ["all", "Todos"],
                ["7d", "Vencendo em 7 dias"],
                ["3d", "Vencendo em 3 dias"],
                ["expired", "Vencidos"],
                ["delinquent", "Inadimplentes"],
                ["active", "Ativos"],
              ].map(([k, label]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setProFilter(k as ProfissionalFilter)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium ${proFilter === k ? "bg-accent-600 text-white" : "bg-white text-gray-700 ring-1 ring-gray-200"}`}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                  <tr>
                    <th className="px-3 py-3">Cliente</th>
                    <th className="px-3 py-3">Plano</th>
                    <th className="px-3 py-3">Valor mensal</th>
                    <th className="px-3 py-3">Vencimento</th>
                    <th className="px-3 py-3">Dias</th>
                    <th className="px-3 py-3">Status</th>
                    <th className="px-3 py-3">Imóveis ativos</th>
                    <th className="px-3 py-3 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {loading ? (
                    <tr><td colSpan={8} className="px-3 py-8 text-center text-gray-500">Carregando…</td></tr>
                  ) : filteredPro.length === 0 ? (
                    <tr><td colSpan={8} className="px-3 py-8 text-center text-gray-500">Nenhum registro.</td></tr>
                  ) : (
                    filteredPro.map((r) => (
                      <tr key={r.id}>
                        <td className="px-3 py-2">{r.clienteNome} {r.clientCode ? `(${r.clientCode})` : ""}</td>
                        <td className="px-3 py-2">{r.plano}</td>
                        <td className="px-3 py-2">{r.valorMensal.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}</td>
                        <td className="px-3 py-2">{formatDate(r.vencimento)}</td>
                        <td className="px-3 py-2">{r.diasRestantes}</td>
                        <td className="px-3 py-2">{statusLabel(r.status)}</td>
                        <td className="px-3 py-2">{r.imoveisAtivos}</td>
                        <td className="px-3 py-2">
                          <div className="flex justify-end gap-2">
                            <button className="text-xs text-emerald-700 hover:underline" onClick={() => void cobrarViaWhatsApp(r, "profissional")}><MessageCircle className="mr-1 inline h-3 w-3" />Cobrar via WhatsApp</button>
                            <button className="text-xs text-amber-700 hover:underline" onClick={() => void updateProfessional(r.id, "mark_billing_sent")}><CheckCircle2 className="mr-1 inline h-3 w-3" />Marcar cobrança enviada</button>
                            <button className="text-xs text-red-700 hover:underline" onClick={() => void updateProfessional(r.id, "suspend_plan")}><Ban className="mr-1 inline h-3 w-3" />Suspender plano</button>
                            <button className="text-xs text-blue-700 hover:underline" onClick={() => void updateProfessional(r.id, "reactivate_plan")}><RotateCcw className="mr-1 inline h-3 w-3" />Reativar plano</button>
                            <button className="text-xs text-gray-700 hover:underline" onClick={() => void updateProfessional(r.id, "update_plan")}>Editar plano/vencimento</button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

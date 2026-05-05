"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { emitUiFeedback } from "@/lib/ui-feedback";
import { normalizePaymentStatus } from "@/lib/payment-status";

type Tab = "pagamentos" | "vencimentos";
type PaymentStatus = "pendente" | "pago" | "cancelado" | "recusado" | "estornado";
type PaymentRow = {
  id: string;
  createdAt: string;
  paidAt?: string;
  userLabel: string;
  clientCode: string | null;
  kind: "plan" | "highlight" | "reactivation" | "extra_listing";
  planId: string | null;
  propertyId: string | null;
  amount: number;
  provider: string;
  status: string;
  normalizedStatus?: PaymentStatus;
  externalReference: string;
};

type Summary = {
  particularesVencendo: number;
  particularesVencidos: number;
  profissionaisVencendo: number;
  profissionaisVencidos: number;
  receitaPotencialReativacao: number;
  receitaMensalEmRisco: number;
};

function labelStatus(status: string): string {
  return normalizePaymentStatus(status);
}

function kindLabel(kind: PaymentRow["kind"]): string {
  if (kind === "plan") return "Plano";
  if (kind === "highlight") return "Destaque";
  return "Reativacao";
}

export default function AdminFinanceiroPage() {
  const [tab, setTab] = useState<Tab>("pagamentos");
  const [rows, setRows] = useState<PaymentRow[]>([]);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [loading, setLoading] = useState(true);
  const [showOldPending, setShowOldPending] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [p, s] = await Promise.all([
        fetch("/api/admin/payments?filter=all", { credentials: "include" }).then((r) => r.json()),
        fetch("/api/admin/vencimentos/summary", { credentials: "include" }).then((r) => r.json()),
      ]);
      if (p.success && Array.isArray(p.payments)) setRows(p.payments);
      if (s.success) setSummary(s.cards);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const cards = useMemo(() => {
    const now = new Date();
    const month = now.getMonth();
    const year = now.getFullYear();
    const paidThisMonth = rows
      .filter((r) => {
        const paidRef = r.paidAt || r.createdAt;
        const d = new Date(paidRef);
        return d.getMonth() === month && d.getFullYear() === year && normalizePaymentStatus(r.status) === "pago";
      })
      .reduce((acc, r) => acc + (r.amount || 0), 0);
    const pendentes = rows.filter((r) => normalizePaymentStatus(r.status) === "pendente").length;
    const recuperada = rows
      .filter((r) => normalizePaymentStatus(r.status) === "pago" && r.provider !== "mercadopago")
      .reduce((acc, r) => acc + (r.amount || 0), 0);
    return {
      totalRecebidoMes: paidThisMonth,
      pendentes,
      receitaRisco: summary?.receitaMensalEmRisco ?? 0,
      receitaRecuperada: recuperada,
    };
  }, [rows, summary]);

  const paymentRows = useMemo(() => {
    if (!showOldPending) return rows;
    const threshold = new Date();
    threshold.setDate(threshold.getDate() - 7);
    return rows.filter((r) => normalizePaymentStatus(r.status) === "pendente" && new Date(r.createdAt) < threshold);
  }, [rows, showOldPending]);

  async function updatePayment(id: string, action: "update_status" | "manual_settlement" | "delete") {
    if (action === "delete") {
      await fetch(`/api/admin/payments/${id}`, { method: "DELETE", credentials: "include" });
      emitUiFeedback("Pagamento excluído com sucesso.", "success");
      await load();
      return;
    }
    if (action === "manual_settlement") {
      const data_pagamento = new Date().toISOString().slice(0, 10);
      const forma = "pix";
      const observacao = "";
      await fetch(`/api/admin/payments/${id}`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, data_pagamento, forma, observacao }),
      });
      emitUiFeedback("Pagamento baixado manualmente.", "success");
      await load();
      return;
    }
    const status = "pago";
    await fetch(`/api/admin/payments/${id}`, {
      method: "PATCH",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, status: status as PaymentStatus }),
    });
    emitUiFeedback("Status atualizado.", "success");
    await load();
  }

  async function cleanupOldPending() {
    await fetch("/api/admin/payments/cleanup", { method: "POST", credentials: "include" });
    emitUiFeedback("Pendentes antigos atualizados para cancelado.", "success");
    await load();
  }

  return (
    <div className="bg-gray-50 px-4 py-8 md:px-8">
      <div className="mx-auto max-w-[1280px] space-y-6">
        <div className="grid gap-3 md:grid-cols-4">
          <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm"><p className="text-xs uppercase text-gray-500">Total recebido (mês)</p><p className="mt-2 text-2xl font-bold">{cards.totalRecebidoMes.toLocaleString("pt-BR",{style:"currency",currency:"BRL"})}</p></div>
          <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm"><p className="text-xs uppercase text-gray-500">Pagamentos pendentes</p><p className="mt-2 text-2xl font-bold">{cards.pendentes}</p></div>
          <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm"><p className="text-xs uppercase text-gray-500">Receita em risco</p><p className="mt-2 text-2xl font-bold">{cards.receitaRisco.toLocaleString("pt-BR",{style:"currency",currency:"BRL"})}</p></div>
          <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm"><p className="text-xs uppercase text-gray-500">Receita recuperada</p><p className="mt-2 text-2xl font-bold">{cards.receitaRecuperada.toLocaleString("pt-BR",{style:"currency",currency:"BRL"})}</p></div>
        </div>

        <div className="flex gap-2">
          <button type="button" onClick={() => setTab("pagamentos")} className={`rounded-lg px-4 py-2 text-sm font-semibold ${tab === "pagamentos" ? "bg-accent-600 text-white" : "bg-white ring-1 ring-gray-200"}`}>Pagamentos</button>
          <button type="button" onClick={() => setTab("vencimentos")} className={`rounded-lg px-4 py-2 text-sm font-semibold ${tab === "vencimentos" ? "bg-accent-600 text-white" : "bg-white ring-1 ring-gray-200"}`}>Vencimentos</button>
        </div>

        {tab === "pagamentos" ? (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => setShowOldPending((v) => !v)} className="rounded-lg bg-white px-3 py-2 text-xs ring-1 ring-gray-200">
                {showOldPending ? "Mostrar todos" : "Pendentes antigos (> 7 dias)"}
              </button>
              <button type="button" onClick={() => void cleanupOldPending()} className="rounded-lg bg-amber-600 px-3 py-2 text-xs font-semibold text-white">
                Limpar pendentes antigos
              </button>
            </div>
            <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                  <tr>
                    <th className="px-3 py-3">Data</th><th className="px-3 py-3">Cliente</th><th className="px-3 py-3">Tipo</th><th className="px-3 py-3">Referência</th><th className="px-3 py-3">Valor</th><th className="px-3 py-3">Forma</th><th className="px-3 py-3">Status</th><th className="px-3 py-3 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {loading ? (
                    <tr><td colSpan={8} className="px-3 py-8 text-center text-gray-500">Carregando…</td></tr>
                  ) : paymentRows.length === 0 ? (
                    <tr><td colSpan={8} className="px-3 py-8 text-center text-gray-500">Nenhum pagamento.</td></tr>
                  ) : paymentRows.map((r) => (
                    <tr key={r.id}>
                      <td className="px-3 py-2">{new Date(r.createdAt).toLocaleDateString("pt-BR")}</td>
                      <td className="px-3 py-2">{r.userLabel} {r.clientCode ? `(${r.clientCode})` : ""}</td>
                      <td className="px-3 py-2">{kindLabel(r.kind)}</td>
                      <td className="px-3 py-2">{r.planId || r.propertyId || r.externalReference}</td>
                      <td className="px-3 py-2">{r.amount.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}</td>
                      <td className="px-3 py-2">{r.provider === "mercadopago" ? "mercado_pago" : "manual"}</td>
                      <td className="px-3 py-2">{labelStatus(r.status)}</td>
                      <td className="px-3 py-2">
                        <div className="flex justify-end gap-2">
                          <button className="text-xs text-blue-700 hover:underline" onClick={() => emitUiFeedback(`Detalhe: ${r.externalReference}`, "info")}>Ver detalhes</button>
                          <button className="text-xs text-emerald-700 hover:underline" onClick={() => void updatePayment(r.id, "manual_settlement")}>Dar baixa manual</button>
                          <button className="text-xs text-amber-700 hover:underline" onClick={() => void updatePayment(r.id, "update_status")}>Alterar status</button>
                          <button className="text-xs text-red-700 hover:underline" onClick={() => void updatePayment(r.id, "delete")}>Excluir</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-700">A aba de vencimentos integrada usa os mesmos dados operacionais de particulares e profissionais já conectados ao financeiro.</p>
            <div className="mt-4 flex gap-2">
              <a href="/dashboard/admin/vencimentos" className="rounded-lg bg-accent-600 px-4 py-2 text-sm font-semibold text-white">Abrir visão completa de vencimentos</a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

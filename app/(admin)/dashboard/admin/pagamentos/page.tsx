"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Receipt } from "lucide-react";
import { emitUiFeedback } from "@/lib/ui-feedback";
import { normalizePaymentStatus } from "@/lib/payment-status";

type FilterKey = "all" | "pago" | "pendente" | "highlight" | "plan";

type PaymentRow = {
  id: string;
  createdAt: string;
  paidAt?: string;
  clientCode: string | null;
  userLabel: string;
  kind: "plan" | "highlight" | "extra_listing" | "reactivation";
  planId: string | null;
  propertyId: string | null;
  amount: number;
  status: string;
  externalReference: string;
};

const FILTERS: { key: FilterKey; label: string }[] = [
  { key: "all", label: "Todos" },
  { key: "pago", label: "Pago" },
  { key: "pendente", label: "Pendente" },
  { key: "highlight", label: "Destaque" },
  { key: "plan", label: "Plano" },
];

function statusClass(status: string): string {
  switch (normalizePaymentStatus(status)) {
    case "pago":
      return "bg-emerald-100 text-emerald-900 ring-1 ring-emerald-200";
    case "pendente":
      return "bg-amber-100 text-amber-900 ring-1 ring-amber-200";
    case "recusado":
    case "cancelado":
    case "estornado":
      return "bg-red-100 text-red-900 ring-1 ring-red-200";
    default:
      return "bg-gray-100 text-gray-800 ring-1 ring-gray-200";
  }
}

function formatDate(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" });
  } catch {
    return iso;
  }
}

const FILTERS_VALID = new Set<FilterKey>(["all", "pago", "pendente", "highlight", "plan"]);

function AdminPagamentosPageInner() {
  const searchParams = useSearchParams();
  const qFilter = searchParams.get("filter");
  const initialFilter: FilterKey =
    qFilter && FILTERS_VALID.has(qFilter as FilterKey) ? (qFilter as FilterKey) : "all";

  const [filter, setFilter] = useState<FilterKey>(initialFilter);
  const [rows, setRows] = useState<PaymentRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);

  useEffect(() => {
    if (qFilter && FILTERS_VALID.has(qFilter as FilterKey)) {
      setFilter(qFilter as FilterKey);
    }
  }, [qFilter]);

  const load = useCallback(async (f: FilterKey) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/payments?filter=${encodeURIComponent(f)}`, {
        credentials: "include",
      });
      const data = await res.json();
      if (data.success && Array.isArray(data.payments)) {
        setRows(data.payments);
      } else {
        setRows([]);
      }
    } catch {
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load(filter);
  }, [filter, load]);

  async function handleViewDetails(id: string) {
    const res = await fetch(`/api/admin/payments/${id}`, { credentials: "include" });
    const data = await res.json();
    if (!res.ok || !data.success) {
      emitUiFeedback(data.error || "Erro ao carregar detalhes.", "error");
      return;
    }
    emitUiFeedback("Detalhes carregados.", "success");
  }

  async function handleUpdateStatus(id: string) {
    const status = "pago";
    setProcessingId(id);
    try {
      const res = await fetch(`/api/admin/payments/${id}`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "update_status", status }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        emitUiFeedback(data.error || "Erro ao alterar status.", "error");
        return;
      }
      emitUiFeedback("Status atualizado.", "success");
      await load(filter);
    } finally {
      setProcessingId(null);
    }
  }

  async function handleManualSettlement(id: string) {
    const dataPagamento = new Date().toISOString().slice(0, 10);
    const forma = "pix";
    const observacao = "";
    setProcessingId(id);
    try {
      const res = await fetch(`/api/admin/payments/${id}`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "manual_settlement",
          data_pagamento: dataPagamento,
          forma,
          observacao,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        emitUiFeedback(data.error || "Erro ao registrar baixa manual.", "error");
        return;
      }
      emitUiFeedback("Pagamento baixado manualmente.", "success");
      await load(filter);
    } finally {
      setProcessingId(null);
    }
  }

  async function handleDelete(id: string) {
    setProcessingId(id);
    try {
      const res = await fetch(`/api/admin/payments/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        emitUiFeedback(data.error || "Erro ao excluir.", "error");
        return;
      }
      emitUiFeedback("Pagamento excluído com sucesso.", "success");
      await load(filter);
    } finally {
      setProcessingId(null);
    }
  }

  return (
    <div className="bg-gray-50 px-4 py-8 md:px-8">
      <div className="mx-auto max-w-[1200px]">
        <div className="mb-6 flex flex-wrap items-center gap-3">
          <Receipt className="h-8 w-8 text-accent-600" />
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Pagamentos</h2>
            <p className="text-sm text-gray-600">Historico financeiro de planos, destaques e reativacoes.</p>
          </div>
        </div>

        <div className="mb-4 flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              type="button"
              onClick={() => setFilter(f.key)}
              className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                filter === f.key
                  ? "bg-accent-600 text-white"
                  : "bg-white text-gray-700 ring-1 ring-gray-200 hover:bg-gray-50"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm">
          <table className="min-w-full divide-y divide-gray-200 text-left text-sm">
            <thead className="bg-gray-50 text-xs font-medium uppercase tracking-wide text-gray-500">
              <tr>
                <th className="px-3 py-3">Data</th>
                <th className="px-3 py-3">Usuário</th>
                <th className="px-3 py-3">Código</th>
                <th className="px-3 py-3">Tipo</th>
                <th className="px-3 py-3">Plano / imóvel</th>
                <th className="px-3 py-3">Valor</th>
                <th className="px-3 py-3">Status</th>
                <th className="min-w-[180px] px-3 py-3">Referência</th>
                <th className="px-3 py-3 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={9} className="px-3 py-8 text-center text-gray-500">
                    Carregando…
                  </td>
                </tr>
              ) : rows.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-3 py-8 text-center text-gray-500">
                    Nenhum registro neste filtro.
                  </td>
                </tr>
              ) : (
                rows.map((r) => (
                  <tr key={r.id} className="hover:bg-gray-50/80">
                    <td className="whitespace-nowrap px-3 py-2 text-gray-800">{formatDate(r.paidAt || r.createdAt)}</td>
                    <td className="max-w-[200px] truncate px-3 py-2 text-gray-800" title={r.userLabel}>
                      {r.userLabel}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2 text-gray-700">{r.clientCode ?? "—"}</td>
                    <td className="whitespace-nowrap px-3 py-2 text-gray-700">
                      {r.kind === "plan"
                        ? "Plano"
                        : r.kind === "highlight"
                          ? "Destaque"
                          : "Reativacao"}
                    </td>
                    <td className="max-w-[140px] truncate px-3 py-2 font-mono text-xs text-gray-700">
                      {r.kind === "plan" ? (r.planId ?? "—") : (r.propertyId ?? "—")}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2 text-gray-800">
                      {r.amount.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2">
                      <span
                        className={`inline-flex rounded-md px-2 py-0.5 text-xs font-medium capitalize ${statusClass(r.status)}`}
                      >
                        {normalizePaymentStatus(r.status)}
                      </span>
                    </td>
                    <td className="max-w-[220px] truncate px-3 py-2 font-mono text-[11px] text-gray-600" title={r.externalReference}>
                      {r.externalReference}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2 text-right">
                      <div className="flex justify-end gap-2">
                        <button className="text-xs text-blue-700 hover:underline" onClick={() => void handleViewDetails(r.id)}>
                          Ver detalhes
                        </button>
                        <button className="text-xs text-amber-700 hover:underline" onClick={() => void handleUpdateStatus(r.id)}>
                          Alterar status
                        </button>
                        <button className="text-xs text-emerald-700 hover:underline" onClick={() => void handleManualSettlement(r.id)}>
                          Dar baixa manual
                        </button>
                        <button className="text-xs text-red-700 hover:underline" onClick={() => void handleDelete(r.id)}>
                          Excluir
                        </button>
                        {processingId === r.id && <span className="text-xs text-gray-500">Processando…</span>}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default function AdminPagamentosPage() {
  return (
    <Suspense
      fallback={
        <div className="bg-gray-50 px-4 py-16 text-center text-sm text-gray-600">Carregando pagamentos…</div>
      }
    >
      <AdminPagamentosPageInner />
    </Suspense>
  );
}

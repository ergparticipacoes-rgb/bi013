"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Inbox, Loader2 } from "lucide-react";
import { useMe } from "@/contexts/MeContext";
import PageHeader from "@/components/dashboard/PageHeader";
import { apiFetch } from "@/lib/api-client";

type LeadStatus = "novo" | "em_espera" | "em_atendimento" | "atendido" | "arquivado";

type LeadRow = {
  id: string;
  nome: string;
  whatsapp: string;
  propertyTitle: string;
  tipo?: "imovel" | "busca" | "plano";
  plano_interesse?: string;
  origem?: string;
  etapa_funil?: "visitou_planos" | "iniciou_checkout" | "pagou";
  status: LeadStatus;
  createdAt: string;
};

const FILTERS: Array<{ id: "todos" | LeadStatus; label: string }> = [
  { id: "todos", label: "Todos" },
  { id: "novo", label: "Novos" },
  { id: "em_espera", label: "Em espera" },
  { id: "em_atendimento", label: "Em atendimento" },
  { id: "atendido", label: "Atendidos" },
  { id: "arquivado", label: "Arquivados" },
];

function statusLabel(status: LeadStatus): string {
  if (status === "novo") return "Novo";
  if (status === "em_espera") return "Em espera";
  if (status === "em_atendimento") return "Em atendimento";
  if (status === "atendido") return "Atendido";
  return "Arquivado";
}

function statusBadgeClass(status: LeadStatus): string {
  if (status === "novo") return "bg-blue-100 text-blue-700";
  if (status === "em_espera") return "bg-purple-100 text-purple-700";
  if (status === "em_atendimento") return "bg-amber-100 text-amber-700";
  if (status === "atendido") return "bg-emerald-100 text-emerald-700";
  return "bg-gray-100 text-gray-700";
}

function leadTypeLabel(tipo: LeadRow["tipo"]): string {
  if (tipo === "plano") return "Plano";
  if (tipo === "imovel") return "Imóvel";
  if (tipo === "busca") return "Busca";
  return "Lead";
}

function leadTypeClass(tipo: LeadRow["tipo"]): string {
  if (tipo === "plano") return "bg-indigo-100 text-indigo-700";
  if (tipo === "imovel") return "bg-cyan-100 text-cyan-700";
  if (tipo === "busca") return "bg-violet-100 text-violet-700";
  return "bg-slate-100 text-slate-700";
}

function etapaLabel(etapa: LeadRow["etapa_funil"]): string {
  if (etapa === "visitou_planos") return "Visitou planos";
  if (etapa === "iniciou_checkout") return "Iniciou checkout";
  if (etapa === "pagou") return "Pagou";
  return "—";
}

function formatPhoneDisplay(raw: string): string {
  const d = raw.replace(/\D/g, "");
  const local = d.startsWith("55") ? d.slice(2) : d;
  if (local.length === 11) {
    return `(${local.slice(0, 2)}) ${local.slice(2, 7)}-${local.slice(7)}`;
  }
  if (local.length === 10) {
    return `(${local.slice(0, 2)}) ${local.slice(2, 6)}-${local.slice(6)}`;
  }
  return raw;
}

export default function ProLeadsPage() {
  const router = useRouter();
  const { user, loading, error } = useMe();
  const [leads, setLeads] = useState<LeadRow[]>([]);
  const [activeFilter, setActiveFilter] = useState<"todos" | LeadStatus>("todos");
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (loading) return;
    if (!user || error) {
      router.replace("/auth/login?redirect=/dashboard/pro/leads");
      return;
    }
    if (user.role !== "profissional") {
      router.replace("/dashboard/particular");
      return;
    }
    if (!user.plano) router.replace("/planos");
  }, [loading, user, error, router]);

  useEffect(() => {
    if (loading || !user || error || user.role !== "profissional") return;
    let cancelled = false;
    (async () => {
      try {
        const res = await apiFetch("/api/leads");
        const data = await res.json().catch(() => ({}));
        const rows = Array.isArray(data?.leads) ? data.leads : [];
        if (cancelled) return;
        setLeads(
          rows.map((row: Record<string, unknown>) => ({
            id: String(row._id ?? ""),
            nome: String(row.nome ?? ""),
            whatsapp: String(row.whatsapp ?? row.telefone ?? ""),
            propertyTitle: String(row.propertyTitle ?? row.idImovel ?? "—"),
            tipo:
              row.tipo === "imovel" || row.tipo === "busca" || row.tipo === "plano"
                ? row.tipo
                : undefined,
            plano_interesse:
              typeof row.plano_interesse === "string" ? row.plano_interesse : undefined,
            origem: typeof row.origem === "string" ? row.origem : undefined,
            etapa_funil:
              row.etapa_funil === "visitou_planos" ||
              row.etapa_funil === "iniciou_checkout" ||
              row.etapa_funil === "pagou"
                ? row.etapa_funil
                : undefined,
            status:
              row.status === "novo" ||
              row.status === "em_espera" ||
              row.status === "em_atendimento" ||
              row.status === "atendido" ||
              row.status === "arquivado"
                ? row.status
                : "novo",
            createdAt: String(row.createdAt ?? new Date().toISOString()),
          }))
        );
      } catch {
        /* noop */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [loading, user, error]);

  const query = search.trim().toLowerCase();
  const filteredLeads = leads.filter((lead) => {
    const byFilter = activeFilter === "todos" ? true : lead.status === activeFilter;
    const bySearch =
      !query ||
      lead.nome.toLowerCase().includes(query) ||
      lead.whatsapp.includes(query.replace(/\D/g, "")) ||
      lead.propertyTitle.toLowerCase().includes(query);
    return byFilter && bySearch;
  });

  const summary = {
    novo: leads.filter((l) => l.status === "novo").length,
    em_espera: leads.filter((l) => l.status === "em_espera").length,
    em_atendimento: leads.filter((l) => l.status === "em_atendimento").length,
    atendido: leads.filter((l) => l.status === "atendido").length,
    arquivado: leads.filter((l) => l.status === "arquivado").length,
  };

  const updateLeadStatus = async (id: string, status: LeadStatus) => {
    setLeads((prev) => prev.map((lead) => (lead.id === id ? { ...lead, status } : lead)));
    try {
      await apiFetch(`/api/leads/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
    } catch {
      /* noop */
    }
  };

  if (loading || !user || error || user.role !== "profissional" || !user.plano) {
    return (
      <div className="flex min-h-[40vh] flex-col items-center justify-center gap-2 text-gray-600">
        <Loader2 className="h-8 w-8 animate-spin text-accent-600" />
        <p className="text-sm">Carregando…</p>
      </div>
    );
  }

  return (
    <div className="min-h-[60vh] bg-white px-4 py-10 md:px-8">
      <div className="mx-auto max-w-5xl">
        <PageHeader
          title="Leads"
          subtitle="Acompanhe os contatos recebidos pelos seus anúncios."
        />
        <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
          <div className="rounded-xl border border-blue-100 bg-blue-50 p-4">
            <p className="text-xs font-medium text-blue-700">Novos</p>
            <p className="mt-1 text-2xl font-bold text-blue-900">{summary.novo}</p>
          </div>
          <div className="rounded-xl border border-purple-100 bg-purple-50 p-4">
            <p className="text-xs font-medium text-purple-700">Em espera</p>
            <p className="mt-1 text-2xl font-bold text-purple-900">{summary.em_espera}</p>
          </div>
          <div className="rounded-xl border border-amber-100 bg-amber-50 p-4">
            <p className="text-xs font-medium text-amber-700">Em atendimento</p>
            <p className="mt-1 text-2xl font-bold text-amber-900">{summary.em_atendimento}</p>
          </div>
          <div className="rounded-xl border border-emerald-100 bg-emerald-50 p-4">
            <p className="text-xs font-medium text-emerald-700">Atendidos</p>
            <p className="mt-1 text-2xl font-bold text-emerald-900">{summary.atendido}</p>
          </div>
          <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
            <p className="text-xs font-medium text-gray-600">Arquivados</p>
            <p className="mt-1 text-2xl font-bold text-gray-800">{summary.arquivado}</p>
          </div>
        </div>

        <div className="mt-5 rounded-xl border border-gray-200 bg-white p-4">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-wrap gap-2">
              {FILTERS.map((filter) => (
                <button
                  key={filter.id}
                  type="button"
                  onClick={() => setActiveFilter(filter.id)}
                  className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                    activeFilter === filter.id
                      ? "bg-slate-800 text-white"
                      : "border border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  {filter.label}
                </button>
              ))}
            </div>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por nome, WhatsApp ou imóvel"
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 md:max-w-sm"
            />
          </div>
        </div>

        {filteredLeads.length === 0 ? (
          <div className="mt-8 rounded-xl border border-dashed border-gray-200 bg-gray-50 p-10 text-center">
            <Inbox className="mx-auto h-10 w-10 text-gray-400" />
            <p className="mt-3 text-gray-600">Nenhum lead encontrado para este filtro.</p>
          </div>
        ) : (
          <div className="mt-6 space-y-3">
            {filteredLeads.map((lead) => {
              const phone = lead.whatsapp.replace(/\D/g, "");
              const phoneE164 = phone.startsWith("55") ? phone : `55${phone}`;
              const waUrl = `https://wa.me/${phoneE164}?text=${encodeURIComponent(
                `Olá, vi seu interesse no imóvel ${lead.propertyTitle} pelo Busca Imóveis 013.`
              )}`;
              return (
                <div key={lead.id} className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                  <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-semibold text-gray-900">{lead.nome}</p>
                        <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${leadTypeClass(lead.tipo)}`}>
                          {leadTypeLabel(lead.tipo)}
                        </span>
                        <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${statusBadgeClass(lead.status)}`}>
                          {statusLabel(lead.status)}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600">WhatsApp: {formatPhoneDisplay(lead.whatsapp)}</p>
                      <p className="text-sm text-gray-600">Imóvel: {lead.propertyTitle}</p>
                      {lead.tipo === "plano" && (
                        <>
                          <p className="text-sm text-gray-600">
                            Plano de interesse: {(lead.plano_interesse || "—").toUpperCase()}
                          </p>
                          <p className="text-sm text-gray-600">Origem: {lead.origem || "—"}</p>
                          <p className="text-sm text-gray-600">Etapa: {etapaLabel(lead.etapa_funil)}</p>
                        </>
                      )}
                      <p className="text-xs text-gray-500">
                        {new Date(lead.createdAt).toLocaleString("pt-BR")}
                      </p>
                    </div>
                    <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:justify-end">
                      <a
                        href={waUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white hover:bg-green-700"
                      >
                        Chamar no WhatsApp
                      </a>
                      {lead.status === "novo" && (
                        <>
                          <button
                            type="button"
                            onClick={() => void updateLeadStatus(lead.id, "em_espera")}
                            className="inline-flex items-center justify-center rounded-lg border border-purple-300 px-3 py-2 text-sm font-medium text-purple-700 hover:bg-purple-50"
                          >
                            Em espera
                          </button>
                          <button
                            type="button"
                            onClick={() => void updateLeadStatus(lead.id, "em_atendimento")}
                            className="inline-flex items-center justify-center rounded-lg border border-amber-300 px-3 py-2 text-sm font-medium text-amber-700 hover:bg-amber-50"
                          >
                            Em atendimento
                          </button>
                        </>
                      )}
                      {lead.status === "em_espera" && (
                        <>
                          <button
                            type="button"
                            onClick={() => void updateLeadStatus(lead.id, "em_atendimento")}
                            className="inline-flex items-center justify-center rounded-lg border border-amber-300 px-3 py-2 text-sm font-medium text-amber-700 hover:bg-amber-50"
                          >
                            Em atendimento
                          </button>
                          <button
                            type="button"
                            onClick={() => void updateLeadStatus(lead.id, "atendido")}
                            className="inline-flex items-center justify-center rounded-lg border border-emerald-300 px-3 py-2 text-sm font-medium text-emerald-700 hover:bg-emerald-50"
                          >
                            Atendido
                          </button>
                        </>
                      )}
                      {lead.status === "em_atendimento" && (
                        <>
                          <button
                            type="button"
                            onClick={() => void updateLeadStatus(lead.id, "atendido")}
                            className="inline-flex items-center justify-center rounded-lg border border-emerald-300 px-3 py-2 text-sm font-medium text-emerald-700 hover:bg-emerald-50"
                          >
                            Atendido
                          </button>
                          <button
                            type="button"
                            onClick={() => void updateLeadStatus(lead.id, "em_espera")}
                            className="inline-flex items-center justify-center rounded-lg border border-purple-300 px-3 py-2 text-sm font-medium text-purple-700 hover:bg-purple-50"
                          >
                            Em espera
                          </button>
                        </>
                      )}
                      {lead.status === "atendido" && (
                        <button
                          type="button"
                          onClick={() => void updateLeadStatus(lead.id, "em_espera")}
                          className="inline-flex items-center justify-center rounded-lg border border-purple-300 px-3 py-2 text-sm font-medium text-purple-700 hover:bg-purple-50"
                        >
                          Em espera
                        </button>
                      )}
                      {lead.status !== "arquivado" ? (
                        <button
                          type="button"
                          onClick={() => void updateLeadStatus(lead.id, "arquivado")}
                          className="inline-flex items-center justify-center rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                        >
                          Arquivar
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => void updateLeadStatus(lead.id, "em_espera")}
                          className="inline-flex items-center justify-center rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                        >
                          Desarquivar
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

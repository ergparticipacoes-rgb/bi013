// app/(admin)/dashboard/leads/page.tsx
// Painel Neural de Leads - v6.4

"use client";

import { useEffect, useState, useCallback, useMemo, Suspense, type MouseEvent } from "react";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Users,
  TrendingUp,
  Filter,
  Download,
  Phone,
  Mail,
  MessageSquare,
  Flame,
  Clock,
  Sparkles,
  X,
  LifeBuoy,
} from "lucide-react";
import { StatusDropdownBadge } from "@/components/dashboard/StatusDropdownBadge";
import {
  LEAD_STATUS,
  LEAD_STATUS_KEYS,
  type LeadStatusKey,
  normalizeLeadStatus,
  isLeadStatusKey,
} from "@/lib/lead-status";

interface Lead {
  _id: string;
  idImovel: string;
  property_id?: string;
  user_id?: string;
  nome: string;
  email: string;
  telefone: string;
  cidade: string;
  mensagem: string;
  tipoImovel?: string;
  faixaValor?: string;
  finalidade?: string;
  prazo?: string;
  observacoes?: string;
  origem: string;
  canal?: string;
  status:
    | "novo"
    | "em_espera"
    | "em_atendimento"
    | "atendido"
    | "arquivado"
    | "contatado"
    | "negociando"
    | "fechado"
    | "descartado"
    | "em_análise"
    | "quente"
    | "convertido";
  score: number;
  data: string;
  createdAt: string;
  updatedAt?: string;
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  pagina?: string;
  assunto?: string;
}

interface LeadMetrics {
  total: number;
  quentes: number;
  emAnalise: number;
  convertidos: number;
  taxaConversao: number;
  ultimaCaptacao: string;
}

function isBuscaPersonalizada(lead: Lead): boolean {
  return (
    lead.origem === "busca-personalizada" ||
    lead.canal === "busca-personalizada" ||
    lead.origem === "landing_busca013"
  );
}

/** Mensagem do formulário Fale conosco em `/suporte` (CRM). */
function isSuporteLead(lead: Lead): boolean {
  return (
    lead.origem === "suporte" ||
    lead.idImovel === "suporte" ||
    lead.canal === "pagina_suporte" ||
    lead.pagina === "/suporte"
  );
}

function formatEmailDisplay(email: string): string {
  if (!email || email.includes("@placeholder")) return "—";
  return email;
}

function getOrigemLabel(lead: Lead): string {
  if (lead.origem === "landing_busca013") return "Landing Busca013";
  if (isSuporteLead(lead)) return "Suporte (Fale conosco)";
  if (isBuscaPersonalizada(lead)) return "Busca personalizada";
  if (lead.origem === "whatsapp") return "WhatsApp";
  if (lead.origem === "email") return "E-mail";
  if (lead.origem === "form") return "Formulário";
  return lead.origem || lead.canal || "—";
}

function digitsOnly(s: string): string {
  return s.replace(/\D/g, "");
}

/** Link wa.me para o número do lead (DDI 55 se faltar). */
function whatsappLeadHref(telefone: string): string {
  let d = digitsOnly(telefone);
  if (d.length >= 10 && d.length <= 11 && !d.startsWith("55")) d = `55${d}`;
  if (!d) return "#";
  const msg = encodeURIComponent(
    "Olá! Falo da Busca Imóveis 013 em resposta ao seu contato."
  );
  return `https://wa.me/${d}?text=${msg}`;
}

function OrigemCell({ lead }: { lead: Lead }) {
  const label = getOrigemLabel(lead);
  if (isSuporteLead(lead)) {
    return (
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-2">
        <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-emerald-300 bg-emerald-50 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-emerald-900">
          <LifeBuoy className="h-3.5 w-3.5 shrink-0" aria-hidden />
          Suporte
        </span>
        <span className="text-sm text-gray-700">{label}</span>
      </div>
    );
  }
  if (isBuscaPersonalizada(lead)) {
    return (
      <div className="flex items-center gap-2">
        <Sparkles className="w-4 h-4 text-amber-500 shrink-0" aria-hidden />
        <span className="text-sm font-medium text-gray-900">{label}</span>
      </div>
    );
  }
  if (lead.canal === "WhatsApp" || lead.origem === "whatsapp") {
    return (
      <div className="flex items-center gap-2">
        <Phone className="w-4 h-4 text-green-500 shrink-0" />
        <span className="text-sm text-gray-900">{label}</span>
      </div>
    );
  }
  if (lead.canal === "compartilhamento") {
    return (
      <div className="flex items-center gap-2">
        <MessageSquare className="w-4 h-4 text-blue-500 shrink-0" />
        <span className="text-sm text-gray-900">{lead.canal}</span>
      </div>
    );
  }
  return (
    <div className="flex items-center gap-2">
      <Mail className="w-4 h-4 text-gray-500 shrink-0" />
      <span className="text-sm text-gray-900">{label}</span>
    </div>
  );
}

type StatusCountMap = { todos: number } & Record<LeadStatusKey, number>;

function LeadStatusQuickFilters({
  activeStatus,
  counts,
  onSelect,
}: {
  activeStatus: string;
  counts: StatusCountMap;
  onSelect: (status: string) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      <button
        type="button"
        onClick={() => onSelect("")}
        className={`touch-manipulation rounded-full border px-3 py-2 text-xs font-semibold transition sm:py-1.5 ${
          activeStatus === ""
            ? "border-slate-900 bg-slate-900 text-white"
            : "border-slate-300 bg-white text-gray-800 hover:bg-gray-50"
        }`}
      >
        Todos ({counts.todos})
      </button>
      {LEAD_STATUS_KEYS.map((key) => {
        const active = activeStatus === key;
        const base = LEAD_STATUS[key].className;
        return (
          <button
            key={key}
            type="button"
            onClick={() => onSelect(key)}
            className={`touch-manipulation rounded-full border px-3 py-2 text-xs font-semibold transition sm:py-1.5 ${
              active ? `${base} ring-2 ring-slate-900/25 ring-offset-1` : `${base} opacity-85 hover:opacity-100`
            }`}
          >
            {LEAD_STATUS[key].label} ({counts[key]})
          </button>
        );
      })}
    </div>
  );
}

function LeadsDashboardPageInner() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [rawLeads, setRawLeads] = useState<Lead[]>([]);
  const [metrics, setMetrics] = useState<LeadMetrics>({
    total: 0,
    quentes: 0,
    emAnalise: 0,
    convertidos: 0,
    taxaConversao: 0,
    ultimaCaptacao: "",
  });
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    cidade: "",
    status: "",
    canal: "",
    origem: "",
    dateFrom: "",
    dateTo: "",
  });
  const [detailLead, setDetailLead] = useState<Lead | null>(null);
  const [statusFeedback, setStatusFeedback] = useState<string | null>(null);

  useEffect(() => {
    const status = searchParams.get("status");
    const canal = searchParams.get("canal");
    const nextStatus =
      typeof status === "string" && isLeadStatusKey(status.trim()) ? status.trim() : "";
    setFilters((prev) => ({
      ...prev,
      status: nextStatus,
      ...(canal !== null ? { canal } : {}),
    }));
  }, [searchParams]);

  const updateStatusFilter = useCallback(
    (status: string) => {
      setFilters((f) => ({ ...f, status }));
      const params = new URLSearchParams(searchParams.toString());
      if (!status) params.delete("status");
      else params.set("status", status);
      const q = params.toString();
      const basePath = pathname || "/dashboard/leads";
      router.replace(q ? `${basePath}?${q}` : basePath, { scroll: false });
    },
    [router, pathname, searchParams]
  );

  const loadLeads = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/leads", { credentials: "include" });
      const data = await response.json();

      if (!response.ok) {
        console.error(data.error || "Erro ao carregar leads");
        setRawLeads([]);
        return;
      }

      setRawLeads(data.leads || []);
    } catch (error) {
      console.error("Erro ao carregar leads:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadLeads();
  }, [loadLeads]);

  const leadsAfterNonStatusFilters = useMemo(() => {
    let list: Lead[] = [...rawLeads];

    if (filters.cidade) {
      list = list.filter((lead) =>
        lead.cidade.toLowerCase().includes(filters.cidade.toLowerCase())
      );
    }
    if (filters.origem.trim()) {
      const o = filters.origem.trim().toLowerCase();
      list = list.filter(
        (lead) =>
          (lead.origem || "").toLowerCase().includes(o) ||
          (lead.canal || "").toLowerCase().includes(o) ||
          getOrigemLabel(lead).toLowerCase().includes(o)
      );
    }
    if (filters.canal) {
      list = list.filter((lead) => {
        if (filters.canal === "busca-personalizada") {
          return isBuscaPersonalizada(lead);
        }
        if (filters.canal === "pagina_suporte") {
          return isSuporteLead(lead);
        }
        return lead.canal === filters.canal;
      });
    }
    if (filters.dateFrom) {
      const from = new Date(filters.dateFrom);
      from.setHours(0, 0, 0, 0);
      list = list.filter((lead) => {
        const d = new Date(lead.createdAt || lead.data);
        return !Number.isNaN(d.getTime()) && d >= from;
      });
    }
    if (filters.dateTo) {
      const to = new Date(filters.dateTo);
      to.setHours(23, 59, 59, 999);
      list = list.filter((lead) => {
        const d = new Date(lead.createdAt || lead.data);
        return !Number.isNaN(d.getTime()) && d <= to;
      });
    }

    return list;
  }, [
    rawLeads,
    filters.cidade,
    filters.origem,
    filters.canal,
    filters.dateFrom,
    filters.dateTo,
  ]);

  const leads = useMemo(() => {
    if (!filters.status) return leadsAfterNonStatusFilters;
    return leadsAfterNonStatusFilters.filter(
      (lead) => normalizeLeadStatus(lead.status) === filters.status
    );
  }, [leadsAfterNonStatusFilters, filters.status]);

  const statusCounts = useMemo((): StatusCountMap => {
    const counts: StatusCountMap = {
      todos: leadsAfterNonStatusFilters.length,
      novo: 0,
      em_espera: 0,
      em_atendimento: 0,
      atendido: 0,
      arquivado: 0,
    };
    for (const lead of leadsAfterNonStatusFilters) {
      const k = normalizeLeadStatus(lead.status);
      counts[k] += 1;
    }
    return counts;
  }, [leadsAfterNonStatusFilters]);

  useEffect(() => {
    if (!detailLead) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDetailLead(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [detailLead]);

  const calculateMetrics = useCallback((leadsData: Lead[]) => {
    const total = leadsData.length;
    const quentes = leadsData.filter((l) => l.status === "quente").length;
    const emAnalise = leadsData.filter((l) => l.status === "em_análise").length;
    const convertidos = leadsData.filter((l) => l.status === "convertido").length;
    const taxaConversao = total > 0 ? (convertidos / total) * 100 : 0;

    const ultimaCaptacao =
      leadsData.length > 0
        ? new Date(leadsData[0].data || leadsData[0].createdAt).toLocaleDateString("pt-BR")
        : "N/A";

    setMetrics({
      total,
      quentes,
      emAnalise,
      convertidos,
      taxaConversao: Math.round(taxaConversao * 100) / 100,
      ultimaCaptacao,
    });
  }, []);

  useEffect(() => {
    calculateMetrics(leads);
  }, [leads, calculateMetrics]);

  function exportToCSV() {
    const headers = [
      "Data",
      "Nome",
      "Email",
      "Telefone",
      "Cidade",
      "Origem",
      "Página",
      "Assunto",
      "Tipo imóvel",
      "Faixa valor",
      "Finalidade",
      "Status",
      "Canal",
    ];
    const rows = leads.map((lead) => [
      new Date(lead.createdAt || lead.data).toLocaleString("pt-BR"),
      lead.nome,
      formatEmailDisplay(lead.email) === "—" ? "Não informado" : lead.email,
      lead.telefone,
      lead.cidade,
      getOrigemLabel(lead),
      lead.pagina || "",
      lead.assunto || "",
      lead.tipoImovel || "",
      lead.faixaValor || "",
      lead.finalidade || "",
      lead.status,
      lead.canal || "",
    ]);

    const csvContent = [
      headers.join(","),
      ...rows.map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `leads-${new Date().toISOString().split("T")[0]}.csv`);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  return (
    <div className="min-h-[calc(100vh-80px)] bg-gray-50 p-6 pb-64">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Painel de Leads</h1>
          <p className="text-gray-600">Monitore e gerencie seus leads de forma inteligente</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white rounded-xl p-6 shadow-lg border border-gray-200"
          >
            <div className="flex items-center justify-between mb-2">
              <Users className="w-8 h-8 text-[#0E3A59]" />
              <span className="text-2xl font-bold text-gray-900">{metrics.total}</span>
            </div>
            <p className="text-sm text-gray-600">Total de Leads</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-xl p-6 shadow-lg border border-gray-200"
          >
            <div className="flex items-center justify-between mb-2">
              <Flame className="w-8 h-8 text-red-500" />
              <span className="text-2xl font-bold text-red-600">{metrics.quentes}</span>
            </div>
            <p className="text-sm text-gray-600">🔥 Leads Quentes</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white rounded-xl p-6 shadow-lg border border-gray-200"
          >
            <div className="flex items-center justify-between mb-2">
              <TrendingUp className="w-8 h-8 text-green-500" />
              <span className="text-2xl font-bold text-green-600">
                {metrics.taxaConversao.toFixed(1)}%
              </span>
            </div>
            <p className="text-sm text-gray-600">Taxa de Conversão</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-white rounded-xl p-6 shadow-lg border border-gray-200"
          >
            <div className="flex items-center justify-between mb-2">
              <Clock className="w-8 h-8 text-blue-500" />
              <span className="text-sm font-semibold text-gray-900">{metrics.ultimaCaptacao}</span>
            </div>
            <p className="text-sm text-gray-600">Última Captação</p>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-white rounded-xl p-6 shadow-lg border border-gray-200 mb-6"
        >
          <div className="flex items-center gap-4 mb-4">
            <Filter className="w-5 h-5 text-[#0E3A59]" />
            <h2 className="text-lg font-semibold text-gray-900">Filtros</h2>
          </div>
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-gray-500">Atalhos:</span>
            <button
              type="button"
              onClick={() => setFilters((f) => ({ ...f, origem: "", canal: "" }))}
              className="rounded-full border border-gray-200 bg-white px-3 py-1 text-xs font-medium text-gray-700 hover:bg-gray-50"
            >
              Limpar origem/canal
            </button>
            <button
              type="button"
              onClick={() =>
                setFilters((f) => ({
                  ...f,
                  origem: "suporte",
                  canal: "pagina_suporte",
                }))
              }
              className="inline-flex items-center gap-1 rounded-full border border-emerald-300 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-900 hover:bg-emerald-100"
            >
              <LifeBuoy className="h-3.5 w-3.5" aria-hidden />
              Só suporte (/suporte)
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Cidade</label>
              <input
                type="text"
                value={filters.cidade}
                onChange={(e) => setFilters({ ...filters, cidade: e.target.value })}
                placeholder="Filtrar por cidade..."
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0E3A59] focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Origem (texto)</label>
              <input
                type="text"
                value={filters.origem}
                onChange={(e) => setFilters({ ...filters, origem: e.target.value })}
                placeholder="ex.: suporte, landing..."
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0E3A59] focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
              <select
                value={filters.status}
                onChange={(e) => updateStatusFilter(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0E3A59] focus:border-transparent"
              >
                <option value="">Todos</option>
                <option value="novo">Novo</option>
                <option value="em_espera">Em espera</option>
                <option value="em_atendimento">Em atendimento</option>
                <option value="atendido">Atendido</option>
                <option value="arquivado">Arquivado</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Canal</label>
              <select
                value={filters.canal}
                onChange={(e) => setFilters({ ...filters, canal: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0E3A59] focus:border-transparent"
              >
                <option value="">Todos</option>
                <option value="busca-personalizada">Busca personalizada</option>
                <option value="pagina_suporte">Página /suporte (Fale conosco)</option>
                <option value="WhatsApp">WhatsApp</option>
                <option value="formulário">Formulário</option>
                <option value="compartilhamento">Compartilhamento</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Data inicial</label>
              <input
                type="date"
                value={filters.dateFrom}
                onChange={(e) => setFilters({ ...filters, dateFrom: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0E3A59] focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Data final</label>
              <input
                type="date"
                value={filters.dateTo}
                onChange={(e) => setFilters({ ...filters, dateTo: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0E3A59] focus:border-transparent"
              />
            </div>
          </div>
          <div className="mt-4 flex justify-end">
            <button
              onClick={exportToCSV}
              className="flex items-center gap-2 px-4 py-2 bg-[#0E3A59] text-white rounded-lg hover:bg-[#125074] transition-colors"
            >
              <Download className="w-4 h-4" />
              Exportar CSV
            </button>
          </div>
          {statusFeedback && (
            <p className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
              {statusFeedback}
            </p>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.55 }}
          className="mb-4 rounded-xl border border-gray-200 bg-white p-4 shadow-lg"
        >
          <p className="mb-3 text-sm font-medium text-gray-700">Filtro rápido por status</p>
          <LeadStatusQuickFilters
            activeStatus={filters.status}
            counts={statusCounts}
            onSelect={(s) => {
              setStatusFeedback(null);
              updateStatusFilter(s);
            }}
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="relative overflow-visible rounded-xl border border-gray-200 bg-white shadow-lg"
        >
          <div className="overflow-visible">
            <table className="w-full min-w-[1100px]">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">
                    Data
                  </th>
                  <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Nome
                  </th>
                  <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Telefone
                  </th>
                  <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Origem
                  </th>
                  <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Cidade
                  </th>
                  <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider max-w-[100px]">
                    Tipo
                  </th>
                  <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider max-w-[100px]">
                    Faixa
                  </th>
                  <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider max-w-[120px]">
                    Finalidade
                  </th>
                  <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">
                    Ações
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {loading ? (
                  <tr>
                    <td colSpan={10} className="px-6 py-8 text-center text-gray-500">
                      Carregando leads...
                    </td>
                  </tr>
                ) : leads.length === 0 ? (
                  <tr>
                    <td colSpan={10} className="px-6 py-8 text-center text-gray-500">
                      Nenhum lead encontrado com os filtros aplicados.
                    </td>
                  </tr>
                ) : (
                  leads.map((lead, index) => (
                    <motion.tr
                      key={lead._id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.7 + index * 0.03 }}
                      className={`align-top transition-colors hover:bg-gray-50 ${
                        normalizeLeadStatus(lead.status) === "novo"
                          ? isSuporteLead(lead)
                            ? "bg-emerald-50/60"
                            : "bg-sky-50/70"
                          : ""
                      }`}
                    >
                      <td className="px-3 py-3 whitespace-nowrap text-xs text-gray-600">
                        {new Date(lead.createdAt || lead.data).toLocaleString("pt-BR", {
                          day: "2-digit",
                          month: "2-digit",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </td>
                      <td className="px-3 py-3">
                        <div className="text-sm font-medium text-gray-900">{lead.nome}</div>
                      </td>
                      <td className="px-3 py-3">
                        <div className="text-sm text-gray-900">{lead.telefone}</div>
                      </td>
                      <td className="px-3 py-3">
                        <OrigemCell lead={lead} />
                      </td>
                      <td className="px-3 py-3 whitespace-nowrap text-sm text-gray-900">{lead.cidade}</td>
                      <td className="px-3 py-3 max-w-[100px]">
                        <p className="text-xs text-gray-700 line-clamp-2" title={lead.tipoImovel || ""}>
                          {lead.tipoImovel || "—"}
                        </p>
                      </td>
                      <td className="px-3 py-3 max-w-[100px]">
                        <p className="text-xs text-gray-700 line-clamp-2" title={lead.faixaValor || ""}>
                          {lead.faixaValor || "—"}
                        </p>
                      </td>
                      <td className="px-3 py-3 max-w-[120px]">
                        <p className="text-xs text-gray-700 line-clamp-2" title={lead.finalidade || ""}>
                          {lead.finalidade || "—"}
                        </p>
                      </td>
                      <td className="relative z-10 overflow-visible px-3 py-3 whitespace-nowrap align-middle">
                        <StatusDropdownBadge
                          leadId={lead._id}
                          currentStatus={lead.status}
                          onUpdate={(newStatus, ctx) => {
                            setStatusFeedback(null);
                            setRawLeads((prev) =>
                              prev.map((l) =>
                                l._id === lead._id ? { ...l, status: newStatus } : l
                              )
                            );
                            if (ctx?.phase === "rollback") {
                              console.error(
                                "Rollback de status aplicado",
                                lead._id,
                                ctx.previousStatus,
                                "->",
                                newStatus
                              );
                            }
                          }}
                          onError={(message) => setStatusFeedback(message)}
                        />
                      </td>
                      <td className="px-3 py-3 whitespace-nowrap">
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setDetailLead(lead)}
                            className="text-sm font-medium text-[#0E3A59] hover:underline focus:outline-none focus:ring-2 focus:ring-[#0E3A59] rounded"
                          >
                            Detalhes
                          </button>
                          <a
                            href={whatsappLeadHref(lead.telefone)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-md border border-green-200 bg-green-50 px-2 py-1 text-xs font-medium text-green-800 hover:bg-green-100"
                          >
                            <Phone className="w-3.5 h-3.5 shrink-0" aria-hidden />
                            WhatsApp
                          </a>
                        </div>
                      </td>
                    </motion.tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </motion.div>
        <div className="h-32" aria-hidden />
      </div>

      <AnimatePresence>
        {detailLead && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="lead-detail-title"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
            onClick={() => setDetailLead(null)}
          >
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              transition={{ type: "spring", damping: 26, stiffness: 320 }}
              className="bg-white rounded-2xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto border border-gray-200"
              onClick={(e: MouseEvent) => e.stopPropagation()}
            >
              <div className="sticky top-0 flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-white rounded-t-2xl">
                <h2 id="lead-detail-title" className="text-lg font-semibold text-gray-900">
                  Detalhes do lead
                </h2>
                <button
                  type="button"
                  onClick={() => setDetailLead(null)}
                  className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-[#0E3A59]"
                  aria-label="Fechar"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="px-6 py-5 space-y-4 text-sm">
                <DetailRow label="Nome" value={detailLead.nome} />
                <DetailRow label="WhatsApp" value={detailLead.telefone} />
                <DetailRow label="E-mail" value={formatEmailDisplay(detailLead.email) === "—" ? "Não informado" : detailLead.email} />
                <DetailRow label="Cidade" value={detailLead.cidade} />
                {isSuporteLead(detailLead) && (
                  <>
                    <DetailRow label="Página" value={detailLead.pagina || "/suporte"} />
                    <DetailRow label="Assunto" value={detailLead.assunto?.trim() || "—"} />
                  </>
                )}
                <DetailRow
                  label="property_id"
                  value={detailLead.property_id?.trim() ? detailLead.property_id : "—"}
                />
                <DetailRow
                  label="user_id"
                  value={detailLead.user_id?.trim() ? detailLead.user_id : "—"}
                />
                <DetailRow label="Tipo de imóvel" value={detailLead.tipoImovel || "—"} />
                <DetailRow label="Faixa de valor" value={detailLead.faixaValor || "—"} />
                <DetailRow label="Finalidade" value={detailLead.finalidade || "—"} />
                <DetailRow label="Prazo" value={detailLead.prazo || "—"} />
                {detailLead.updatedAt && (
                  <DetailRow
                    label="Atualizado em"
                    value={new Date(detailLead.updatedAt).toLocaleString("pt-BR")}
                  />
                )}
                <div>
                  <span className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
                    Observações
                  </span>
                  <p className="text-gray-900 whitespace-pre-wrap">
                    {detailLead.observacoes?.trim() || "—"}
                  </p>
                </div>
                <DetailRow label="Origem (sistema)" value={detailLead.origem} />
                <DetailRow label="Canal" value={detailLead.canal || "—"} />
                <DetailRow label="Origem (legível)" value={getOrigemLabel(detailLead)} />
                {!isBuscaPersonalizada(detailLead) && detailLead.mensagem && (
                  <div>
                    <span className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
                      Mensagem
                    </span>
                    <p className="text-gray-900 whitespace-pre-wrap text-sm">{detailLead.mensagem}</p>
                  </div>
                )}
                {isBuscaPersonalizada(detailLead) && detailLead.mensagem && (
                  <div>
                    <span className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
                      Registro interno
                    </span>
                    <p className="text-gray-600 whitespace-pre-wrap text-xs font-mono bg-gray-50 p-3 rounded-lg">
                      {detailLead.mensagem}
                    </p>
                  </div>
                )}
              </div>
              <div className="px-6 py-4 border-t border-gray-100 bg-gray-50 rounded-b-2xl flex flex-col sm:flex-row gap-2">
                <a
                  href={whatsappLeadHref(detailLead.telefone)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 py-2.5 rounded-lg border border-green-300 bg-green-50 text-green-900 font-medium text-center hover:bg-green-100 transition-colors"
                >
                  Abrir WhatsApp com o lead
                </a>
                <button
                  type="button"
                  onClick={() => setDetailLead(null)}
                  className="flex-1 py-2.5 rounded-lg bg-[#0E3A59] text-white font-medium hover:bg-[#125074] transition-colors"
                >
                  Fechar
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <span className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-0.5">{label}</span>
      <p className="text-gray-900">{value || "—"}</p>
    </div>
  );
}

export default function LeadsDashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[40vh] flex-col items-center justify-center gap-2 text-gray-600">
          <p className="text-sm">Carregando leads…</p>
        </div>
      }
    >
      <LeadsDashboardPageInner />
    </Suspense>
  );
}

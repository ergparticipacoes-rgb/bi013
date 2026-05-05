"use client";

import { useState, useEffect, useCallback, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { Home, TrendingUp, Filter, Edit, Trash2, Copy, CheckCircle, XCircle, Star, CalendarRange, Eye } from "lucide-react";
import type { ImovelDemo } from "@/data/imoveis-demo";
import { isDestaqueAtivo } from "@/lib/property-destaque";
import { emitUiFeedback } from "@/lib/ui-feedback";

type AdminRow = ImovelDemo & {
  mongoId: string;
  docStatus: string;
  /** Destaque com vigência na vitrine (`destaque` + `destaqueFim` > agora). */
  destaqueAtivoVitrine: boolean;
  destaqueOrigem?: string | null;
  destaqueFimISO?: string | null;
  adminReviewPending?: boolean;
  contatoWhatsapp?: string;
  contatoTelefone?: string;
};

function contatoTemMinDigitos(row: AdminRow): boolean {
  const d = (s: string | undefined) => (s || "").replace(/\D/g, "");
  return d(row.contatoWhatsapp).length >= 10 || d(row.contatoTelefone).length >= 10;
}

function mapMongoToRow(doc: Record<string, unknown>): AdminRow {
  const fin = doc.finalidade === "locacao" ? "aluguel" : doc.finalidade === "temporada" ? "temporada" : "venda";
  const valor = doc.valor != null ? Number(doc.valor) : 0;
  const preco =
    fin === "temporada"
      ? `R$ ${valor.toLocaleString("pt-BR")}/dia`
      : fin === "aluguel"
        ? `R$ ${valor.toLocaleString("pt-BR")}/mês`
        : `R$ ${valor.toLocaleString("pt-BR")}`;
  const idNum =
    typeof doc.legacyNumericId === "number"
      ? doc.legacyNumericId
      : parseInt(String(doc._id).replace(/\D/g, "").slice(-8), 10) || 0;
  return {
    id: idNum,
    mongoId: String(doc._id),
    titulo: String(doc.titulo ?? ""),
    localizacao: String(doc.cidade ?? ""),
    preco,
    descricao: String(doc.descricao ?? ""),
    dormitorios: Number(doc.quartos) || 0,
    banheiros: Number(doc.banheiros) || 0,
    area: Number(doc.metragem) || 0,
    tipo: String(doc.tipo ?? ""),
    capa: String(doc.imagemCapa ?? "/img/capas/capa-1.webp"),
    imagens: Array.isArray(doc.imagens) ? (doc.imagens as string[]) : [],
    slug: String(doc.slug ?? ""),
    cidade: String(doc.cidade ?? ""),
    bairro: String(doc.bairro ?? ""),
    finalidade: fin as ImovelDemo["finalidade"],
    isDemo: Boolean(doc.isDemo),
    vagas: Number(doc.vagas) || 0,
    docStatus: String(doc.status ?? ""),
    destaqueAtivoVitrine: isDestaqueAtivo({
      destaque: Boolean(doc.destaque),
      destaqueFim: doc.destaqueFim as Date | string | null | undefined,
    }),
    destaqueOrigem: (doc as { destaqueOrigem?: string | null }).destaqueOrigem ?? null,
    destaqueFimISO: (() => {
      if (doc.destaqueFim == null) return null;
      const d = doc.destaqueFim instanceof Date ? doc.destaqueFim : new Date(String(doc.destaqueFim));
      return Number.isNaN(d.getTime()) ? null : d.toISOString();
    })(),
    adminReviewPending: doc.adminReviewPending === true,
    contatoWhatsapp: String((doc as { contato?: { whatsapp?: string } }).contato?.whatsapp ?? ""),
    contatoTelefone: String((doc as { contato?: { telefone?: string } }).contato?.telefone ?? ""),
  };
}

type FilterKind =
  | "todos"
  | "demo"
  | "reais"
  | "pendente"
  | "publicado"
  | "aguardando_conferencia"
  | "revisados"
  | "sem_foto"
  | "sem_contato";

const FILA_QUERY_VALUES: FilterKind[] = [
  "todos",
  "demo",
  "reais",
  "pendente",
  "publicado",
  "aguardando_conferencia",
  "revisados",
  "sem_foto",
  "sem_contato",
];

function AdminImoveisPageInner() {
  const searchParams = useSearchParams();
  const [filterKind, setFilterKind] = useState<FilterKind>("todos");
  const [filterFinalidade, setFilterFinalidade] = useState<"todos" | "venda" | "aluguel" | "temporada">("todos");
  const [filterCidade, setFilterCidade] = useState<string>("todas");
  const [allImoveis, setAllImoveis] = useState<AdminRow[]>([]);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/imoveis", { credentials: "include" });
      const data = await res.json();
      if (!data.success || !Array.isArray(data.documents)) {
        setAllImoveis([]);
        return;
      }
      setAllImoveis(data.documents.map((d: Record<string, unknown>) => mapMongoToRow(d)));
    } catch {
      setAllImoveis([]);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    const fila = searchParams.get("fila");
    if (fila && FILA_QUERY_VALUES.includes(fila as FilterKind)) {
      setFilterKind(fila as FilterKind);
    }
  }, [searchParams]);

  const filteredImoveis = allImoveis.filter((imovel) => {
    if (filterKind === "demo" && !imovel.isDemo) return false;
    if (filterKind === "reais" && imovel.isDemo) return false;
    if (filterKind === "pendente" && imovel.docStatus !== "pendente") return false;
    if (filterKind === "publicado" && imovel.docStatus !== "publicado") return false;
    if (filterKind === "aguardando_conferencia") {
      if (imovel.isDemo || !imovel.adminReviewPending) return false;
    }
    if (filterKind === "revisados") {
      if (imovel.isDemo || imovel.adminReviewPending) return false;
    }
    if (filterKind === "sem_foto") {
      if (imovel.isDemo) return false;
      if ((imovel.imagens?.length ?? 0) > 0) return false;
    }
    if (filterKind === "sem_contato") {
      if (imovel.isDemo || contatoTemMinDigitos(imovel)) return false;
    }
    if (filterFinalidade !== "todos" && imovel.finalidade !== filterFinalidade) return false;
    if (filterCidade !== "todas" && (!imovel.cidade || imovel.cidade.toLowerCase() !== filterCidade.toLowerCase())) return false;
    return true;
  });

  async function postHighlightManual(
    mongoId: string,
    payload: { action: "apply" | "remove"; durationDays?: number; destaqueFim?: string }
  ) {
    const res = await fetch(`/api/admin/imoveis/${mongoId}/highlight-manual`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok || !data.success) {
      emitUiFeedback(typeof data.error === "string" ? data.error : "Erro ao atualizar destaque manual", "error");
      return false;
    }
    emitUiFeedback("Destaque manual atualizado.", "success");
    await load();
    return true;
  }

  async function patchProperty(mongoId: string, payload: Record<string, unknown>) {
    const res = await fetch(`/api/admin/imoveis/${mongoId}`, {
      method: "PATCH",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok || !data.success) {
      emitUiFeedback(data.error || "Erro ao atualizar", "error");
      return false;
    }
    emitUiFeedback("Status atualizado.", "success");
    await load();
    return true;
  }

  const cidades = ["todas", "Santos", "Guarujá", "Praia Grande", "São Vicente", "Itanhaém", "Peruíbe", "Bertioga", "Cubatão", "Mongaguá"];

  const handleConvertToReal = (id: string) => {
    // Em produção, chamaria API para converter
    emitUiFeedback(`Converter imóvel ${id} para real (funcionalidade em desenvolvimento)`, "info");
  };

  const handleClone = (imovel: ImovelDemo) => {
    // Em produção, chamaria API para clonar
    emitUiFeedback(`Clonar imóvel ${imovel.titulo} (funcionalidade em desenvolvimento)`, "info");
  };

  const handleDelete = async (mongoId: string) => {
    try {
      const res = await fetch(`/api/admin/imoveis/${mongoId}`, {
        method: "DELETE",
        credentials: "include",
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        emitUiFeedback(data.error || "Erro ao excluir", "error");
        return;
      }
      emitUiFeedback("Imóvel removido com sucesso.", "success");
      await load();
    } catch {
      emitUiFeedback("Erro ao excluir", "error");
    }
  };

  return (
    <main className="min-h-screen bg-neutral013soft p-6 md:p-10">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-playfair font-bold text-gray-900 mb-2">
            Gerenciar Imóveis
          </h1>
          <p className="text-gray-600">
            Gerencie todos os imóveis da plataforma, incluindo imóveis demonstrativos.
          </p>
        </div>

        {/* Filtros */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="bg-white rounded-xl shadow-lg border border-gray-200/60 p-6 mb-6">
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Exibir
              </label>
              <select
                value={filterKind}
                onChange={(e) => setFilterKind(e.target.value as FilterKind)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-white focus:ring-2 focus:ring-accent-500"
              >
                <option value="todos">Todos</option>
                <option value="demo">Demo</option>
                <option value="reais">Reais</option>
                <option value="pendente">Status: pendente (legado)</option>
                <option value="publicado">Publicados</option>
                <option value="aguardando_conferencia">Aguardando conferência</option>
                <option value="revisados">Conferidos / sem fila</option>
                <option value="sem_foto">Sem foto (sem imagens no anúncio)</option>
                <option value="sem_contato">Sem contato válido (heurística)</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tipo
              </label>
              <select
                value={filterFinalidade}
                onChange={(e) => setFilterFinalidade(e.target.value as any)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-white focus:ring-2 focus:ring-accent-500"
              >
                <option value="todos">Todos</option>
                <option value="venda">Venda</option>
                <option value="aluguel">Aluguel</option>
                <option value="temporada">Temporada</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Cidade
              </label>
              <select
                value={filterCidade}
                onChange={(e) => setFilterCidade(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-white focus:ring-2 focus:ring-accent-500"
              >
                {cidades.map(cidade => (
                  <option key={cidade} value={cidade}>
                    {cidade === "todas" ? "Todas" : cidade}
                  </option>
                ))}
              </select>
            </div>
          </div>
          </div>
        </motion.div>

        {/* Estatísticas */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-6">
          <div className="bg-white rounded-xl shadow-lg border border-gray-200/60 p-4">
            <div className="flex items-center gap-2 mb-2">
              <Home className="w-5 h-5 text-accent-500" />
              <span className="text-sm font-medium text-gray-600">Total</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">{allImoveis.length}</p>
          </div>
          <div className="bg-white rounded-xl shadow-lg border border-gray-200/60 p-4">
            <div className="flex items-center gap-2 mb-2">
              <Home className="w-5 h-5 text-amber-500" />
              <span className="text-sm font-medium text-gray-600">Demo</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">
              {allImoveis.filter((i) => i.isDemo).length}
            </p>
          </div>
          <div className="bg-white rounded-xl shadow-lg border border-gray-200/60 p-4">
            <div className="flex items-center gap-2 mb-2">
              <Home className="w-5 h-5 text-green-500" />
              <span className="text-sm font-medium text-gray-600">Reais</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">
              {allImoveis.filter((i) => !i.isDemo).length}
            </p>
          </div>
          <div className="bg-white rounded-xl shadow-lg border border-gray-200/60 p-4">
            <div className="flex items-center gap-2 mb-2">
              <Filter className="w-5 h-5 text-orange-500" />
              <span className="text-sm font-medium text-gray-600">Pend. (status legado)</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">
              {allImoveis.filter((i) => i.docStatus === "pendente").length}
            </p>
          </div>
          <div className="bg-white rounded-xl shadow-lg border border-amber-200/80 p-4">
            <div className="flex items-center gap-2 mb-2">
              <CheckCircle className="w-5 h-5 text-amber-600" />
              <span className="text-sm font-medium text-gray-600">Aguard. conferência</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">
              {allImoveis.filter((i) => !i.isDemo && i.adminReviewPending).length}
            </p>
          </div>
        </div>

        {/* Lista de Imóveis */}
        <div className="bg-white rounded-xl shadow-lg border border-gray-200/60 overflow-hidden">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900">
              {filteredImoveis.length} {filteredImoveis.length === 1 ? "imóvel" : "imóveis"}
            </h2>
          </div>
          <div className="divide-y divide-gray-200">
            {filteredImoveis.map((imovel, index) => (
              <motion.div
                key={imovel.mongoId}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <div className="p-6 hover:bg-gray-50 transition-colors">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-semibold text-gray-900">{imovel.titulo}</h3>
                      {imovel.isDemo && (
                        <span className="px-2 py-1 bg-amber-100 text-amber-700 text-xs font-bold rounded-full">
                          Demo
                        </span>
                      )}
                      <span className="px-2 py-1 bg-slate-100 text-slate-700 text-xs font-bold rounded-full">
                        {imovel.docStatus || "—"}
                      </span>
                      {!imovel.isDemo && imovel.adminReviewPending && (
                        <span className="px-2 py-1 bg-amber-100 text-amber-900 text-xs font-bold rounded-full">
                          Conferência
                        </span>
                      )}
                      {imovel.destaqueAtivoVitrine && (
                        <span className="px-2 py-1 bg-amber-200 text-amber-900 text-xs font-bold rounded-full flex items-center gap-1">
                          <Star className="w-3 h-3" />
                          Destaque
                          {imovel.destaqueOrigem === "admin_manual" ? (
                            <span className="ml-1 rounded bg-white/80 px-1 text-[10px] font-semibold text-amber-950">
                              manual
                            </span>
                          ) : null}
                        </span>
                      )}
                      {imovel.isTrending && (
                        <span className="px-2 py-1 bg-gradient-to-r from-amber-500 to-amber-600 text-white text-xs font-bold rounded-full flex items-center gap-1">
                          <TrendingUp className="w-3 h-3" />
                          Tendência
                        </span>
                      )}
                      <span className={`px-2 py-1 text-xs font-bold rounded-full ${
                        imovel.finalidade === "venda" ? "bg-green-100 text-green-700" :
                        imovel.finalidade === "aluguel" ? "bg-blue-100 text-blue-700" :
                        "bg-amber-100 text-amber-700"
                      }`}>
                        {imovel.finalidade === "venda" ? "Venda" :
                         imovel.finalidade === "aluguel" ? "Aluguel" : "Temporada"}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mb-2">
                      {imovel.cidade} • {imovel.bairro}
                    </p>
                    {imovel.destaqueAtivoVitrine && imovel.destaqueFimISO && (
                      <p className="text-xs text-amber-800 mb-1">
                        Destaque na vitrine até{" "}
                        {new Date(imovel.destaqueFimISO).toLocaleString("pt-BR", {
                          dateStyle: "short",
                          timeStyle: "short",
                        })}
                      </p>
                    )}
                    <p className="text-lg font-bold text-accent-600">
                      {(() => {
                        const formatNumber = (num: number | string): string => {
                          const numValue = typeof num === "string" 
                            ? parseFloat(num.replace(/[^\d]/g, "")) 
                            : num;
                          if (isNaN(numValue)) return num.toString();
                          return numValue.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
                        };
                        if (imovel.finalidade === "temporada" && imovel.valorDiaria) {
                          return `R$ ${formatNumber(imovel.valorDiaria)}/noite`;
                        }
                        if (imovel.finalidade === "aluguel") {
                          return `R$ ${formatNumber(imovel.preco)}/mês`;
                        }
                        return imovel.preco || "R$ 0";
                      })()}
                    </p>
                    <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                      <span>{imovel.dormitorios} quartos</span>
                      <span>{imovel.banheiros} banheiros</span>
                      <span>{imovel.area}m²</span>
                      {imovel.vagas && imovel.vagas > 0 && <span>{imovel.vagas} vagas</span>}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Link
                      href={
                        imovel.slug?.trim()
                          ? `/imoveis/${encodeURIComponent(imovel.slug.trim())}`
                          : `/imoveis/${encodeURIComponent(String(imovel.id))}`
                      }
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 text-gray-600 hover:text-accent-600 hover:bg-accent-50 rounded-lg transition-colors"
                      title="Visualizar anúncio"
                    >
                      <Eye className="w-5 h-5" />
                    </Link>
                    <button
                      onClick={() => handleClone(imovel)}
                      className="p-2 text-gray-600 hover:text-accent-600 hover:bg-accent-50 rounded-lg transition-colors"
                      title="Clonar imóvel"
                    >
                      <Copy className="w-5 h-5" />
                    </button>
                    <Link
                      href={`/dashboard/imoveis/editar/${imovel.mongoId}`}
                      className="p-2 text-gray-600 hover:text-accent-600 hover:bg-accent-50 rounded-lg transition-colors"
                      title="Editar imóvel"
                    >
                      <Edit className="w-5 h-5" />
                    </Link>
                    {!imovel.isDemo && imovel.adminReviewPending && (
                      <button
                        type="button"
                        onClick={() => void patchProperty(imovel.mongoId, { adminReviewPending: false })}
                        className="px-2 py-1.5 text-xs font-semibold text-green-800 bg-green-50 hover:bg-green-100 rounded-lg border border-green-200"
                        title="Marcar conferência como feita (não altera publicação)"
                      >
                        Conferido
                      </button>
                    )}
                    {imovel.docStatus === "pendente" && (
                      <>
                        <button
                          type="button"
                          onClick={() => void patchProperty(imovel.mongoId, { status: "publicado" })}
                          className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                          title="Aprovar (publicar)"
                        >
                          <CheckCircle className="w-5 h-5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void patchProperty(imovel.mongoId, { status: "rejeitado" })}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Rejeitar"
                        >
                          <XCircle className="w-5 h-5" />
                        </button>
                      </>
                    )}
                    {(!imovel.destaqueAtivoVitrine || imovel.destaqueOrigem === "admin_manual") && (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            void postHighlightManual(imovel.mongoId, { action: "apply", durationDays: 30 });
                          }}
                          className="px-2 py-1.5 text-xs font-semibold text-amber-900 bg-amber-100 hover:bg-amber-200 rounded-lg border border-amber-300/80"
                          title="Destaque operacional (30 dias) — não usa plano nem Mercado Pago"
                        >
                          Manual 30d
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const t = new Date().toISOString().slice(0, 10);
                            const fim = `${t}T23:59:59`;
                            void postHighlightManual(imovel.mongoId, { action: "apply", destaqueFim: fim });
                          }}
                          className="p-2 text-amber-800 bg-amber-50 hover:bg-amber-100 rounded-lg border border-amber-200"
                          title="Destaque manual com data final"
                        >
                          <CalendarRange className="w-5 h-5" />
                        </button>
                      </>
                    )}
                    {imovel.destaqueOrigem === "admin_manual" && (
                      <button
                        type="button"
                        onClick={() => {
                          void postHighlightManual(imovel.mongoId, { action: "remove" });
                        }}
                        className="px-2 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg border border-slate-300"
                        title="Remove apenas destaque aplicado como manual pelo admin"
                      >
                        Encerrar manual
                      </button>
                    )}
                    {imovel.isDemo && (
                      <button
                        onClick={() => handleConvertToReal(imovel.mongoId)}
                        className="px-3 py-2 text-sm font-medium text-green-700 bg-green-50 hover:bg-green-100 rounded-lg transition-colors"
                        title="Converter para real"
                      >
                        Converter
                      </button>
                    )}
                    <button
                      onClick={() => handleDelete(imovel.mongoId)}
                      className="p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      title="Excluir imóvel"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}

export default function AdminImoveisPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-neutral013soft p-10">
          <p className="text-sm text-gray-600">Carregando imóveis…</p>
        </main>
      }
    >
      <AdminImoveisPageInner />
    </Suspense>
  );
}

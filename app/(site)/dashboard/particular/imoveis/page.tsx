"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { 
  Edit,
  Trash2,
  Star,
  MapPin,
  Eye,
  MessageSquare,
  Image as ImageIcon,
  Plus,
  Loader2,
} from "lucide-react";
import HighlightPurchaseModal from "@/components/HighlightPurchaseModal";
import { computePropertyLimitState } from "@/lib/property-limit";
import { useMe } from "@/contexts/MeContext";
import { emitUiFeedback } from "@/lib/ui-feedback";

interface Imovel {
  id: string;
  titulo: string;
  tipo: string;
  finalidade: "venda" | "aluguel" | "temporada";
  cidade: string;
  bairro: string;
  descricao: string;
  areaUtil?: number;
  areaTotal?: number;
  quartos?: number;
  banheiros?: number;
  garagem?: number;
  preco: number;
  fotos: string[];
  telefone: string;
  status: "ativo" | "inativo" | "pendente" | "publicado" | "pausado";
  /** Destaque vigente (destaque + destaqueFim > agora). */
  destaque: boolean;
  destaqueFim: string | null;
  expiresAt?: string | null;
  createdAt: string;
  visualizacoes?: number;
  contatos?: number;
}

function ParticularImoveisPageInner() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { user, loading, error } = useMe();
  const [imoveis, setImoveis] = useState<Imovel[]>([]);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedImovel, setSelectedImovel] = useState<Imovel | null>(null);
  const [createdBannerVisible, setCreatedBannerVisible] = useState(false);
  const created = searchParams.get("created");
  const reativado = searchParams.get("reativado");
  const [reativadoBannerVisible, setReativadoBannerVisible] = useState(false);

  useEffect(() => {
    if (loading) return;
    if (!user || error) {
      router.replace("/auth/login?redirect=/dashboard/particular/imoveis");
      return;
    }
    if (user.role !== "particular") {
      router.replace("/dashboard/pro");
      return;
    }
    void loadImoveis();
  }, [loading, user, error, router]);

  useEffect(() => {
    if (created !== "true") return;
    setCreatedBannerVisible(true);
    const params = new URLSearchParams(searchParams.toString());
    params.delete("created");
    const nextQuery = params.toString();
    router.replace(nextQuery ? `${pathname}?${nextQuery}` : pathname, { scroll: false });
  }, [created, pathname, router, searchParams]);

  useEffect(() => {
    if (reativado !== "true") return;
    setReativadoBannerVisible(true);
    const params = new URLSearchParams(searchParams.toString());
    params.delete("reativado");
    const nextQuery = params.toString();
    router.replace(nextQuery ? `${pathname}?${nextQuery}` : pathname, { scroll: false });
  }, [pathname, reativado, router, searchParams]);

  const loadImoveis = async () => {
    try {
      const res = await fetch("/api/imoveis?mine=1", { credentials: "include" });
      const data = await res.json();
      if (!data.success || !Array.isArray(data.raw)) {
        setImoveis([]);
        return;
      }
      const mapped: Imovel[] = data.raw.map(
        (d: {
          _id: string;
          titulo: string;
          tipo: string;
          finalidade?: string;
          cidade: string;
          bairro?: string;
          descricao?: string;
          valor?: number;
          quartos?: number;
          banheiros?: number;
          vagas?: number;
          metragem?: number;
          imagens?: string[];
          status?: string;
          destaque?: boolean;
          destaqueFim?: string | Date | null;
          expiresAt?: string | Date | null;
          updatedAt?: string | Date;
          contato?: { telefone?: string };
        }) => {
          const fim = d.destaqueFim ? new Date(d.destaqueFim) : null;
          const highlightActive = Boolean(
            d.destaque && fim && !Number.isNaN(fim.getTime()) && fim.getTime() > Date.now()
          );
          return {
            id: d._id,
            titulo: d.titulo,
            tipo: d.tipo,
            finalidade: (d.finalidade === "locacao"
              ? "aluguel"
              : d.finalidade === "temporada"
                ? "temporada"
                : "venda") as Imovel["finalidade"],
            cidade: d.cidade,
            bairro: d.bairro || "",
            descricao: d.descricao || "",
            areaUtil: d.metragem,
            quartos: d.quartos,
            banheiros: d.banheiros,
            garagem: d.vagas,
            preco: d.valor ?? 0,
            fotos: d.imagens || [],
            telefone: d.contato?.telefone || "",
            status:
              d.status === "publicado"
                ? "publicado"
                : d.status === "pendente"
                  ? "pendente"
                  : d.status === "pausado"
                    ? "pausado"
                    : "ativo",
            destaque: highlightActive,
            destaqueFim: fim && !Number.isNaN(fim.getTime()) ? fim.toISOString() : null,
            expiresAt:
              d.expiresAt != null && !Number.isNaN(new Date(d.expiresAt).getTime())
                ? new Date(d.expiresAt).toISOString()
                : null,
            createdAt:
              d.updatedAt != null
                ? new Date(d.updatedAt).toISOString()
                : new Date().toISOString(),
          };
        }
      );
      setImoveis(mapped);
    } catch {
      setImoveis([]);
    }
  };

  const handleEdit = (id: string) => {
    router.push(`/dashboard/particular/imoveis/${id}/editar`);
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/imoveis/${id}`, { method: "DELETE", credentials: "include" });
      const data = await res.json();
      if (!res.ok || !data.success) {
        emitUiFeedback(data.error || "Não foi possível excluir.", "error");
        return;
      }
      await loadImoveis();
      emitUiFeedback("Imóvel removido com sucesso.", "success");
    } catch {
      emitUiFeedback("Erro ao excluir imóvel. Tente novamente.", "error");
    }
  };

  const handleDestacar = (imovel: Imovel) => {
    setSelectedImovel(imovel);
    setShowPaymentModal(true);
  };

  const handleReativar = (imovelId: string) => {
    router.push(`/api/mercadopago/reativar-imovel?id=${imovelId}`);
  };

  if (loading || !user || error || user.role !== "particular") {
    return (
      <div className="flex min-h-[40vh] flex-col items-center justify-center gap-2 text-gray-600">
        <Loader2 className="h-8 w-8 animate-spin text-accent-600" />
        <p className="text-sm">Carregando…</p>
      </div>
    );
  }

  const limit = computePropertyLimitState(user.limiteImoveis, imoveis);
  const { cadastroBloqueado } = limit;
  const planosEscadaHref = "/dashboard/particular/planos";

  return (
    <div className="min-h-screen bg-neutral013bg transition-colors duration-500 ease-in-out">
        <section className="px-6 pb-6 pt-8 md:px-10 md:pb-8 md:pt-10 lg:px-20">
          <div className="max-w-7xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0, 0, 0.58, 1] }}
            >
              <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                  <h1 className="text-2xl font-semibold text-gray-900 md:text-3xl">
                    Seus imóveis
                  </h1>
                  <p className="mt-1 text-sm text-gray-500 md:text-base">
                    Gerencie, edite e potencialize seus anúncios na região 013.
                  </p>
                </div>
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  {cadastroBloqueado ? (
                    <Link
                      href={planosEscadaHref}
                      className="inline-flex items-center gap-2 px-6 py-3 bg-amber-600 text-white font-semibold rounded-lg hover:bg-amber-700 transition-all duration-300 shadow-md hover:shadow-xl"
                    >
                      <Plus className="w-5 h-5" />
                      <span>Desbloquear novos anúncios</span>
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={() => router.push("/dashboard/particular/cadastrar")}
                      className="inline-flex items-center gap-2 px-6 py-3 bg-accent-500 text-white font-semibold rounded-lg hover:bg-accent-600 transition-all duration-300 shadow-md hover:shadow-xl"
                    >
                      <Plus className="w-5 h-5" />
                      <span>Cadastrar Novo Imóvel</span>
                    </button>
                  )}
                </motion.div>
              </div>
              {createdBannerVisible && (
                <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
                  Imóvel publicado com sucesso.
                </div>
              )}
              {reativadoBannerVisible && (
                <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
                  Anúncio reativado por mais 30 dias.
                </div>
              )}
              {imoveis.length > 0 && (
                <div className="mb-6 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm md:p-5">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-sm text-gray-600 md:text-base">
                      Seu imóvel pode performar mais. Destaque e apareça primeiro nas buscas.
                    </p>
                    <Link href="/dashboard/particular/planos" className="text-sm font-medium text-slate-600 hover:text-slate-900">
                      Ver opções de destaque
                    </Link>
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        </section>

        {/* Lista de Imóveis */}
        <section className="px-6 pb-12 md:px-10 md:pb-14 lg:px-20">
          <div className="max-w-7xl mx-auto">
            {imoveis.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, ease: [0, 0, 0.58, 1] }}
              >
                <div className="text-center py-16 md:py-24">
                  <div className="inline-flex items-center justify-center w-20 h-20 bg-gray-100 rounded-full mb-6">
                    <ImageIcon className="w-10 h-10 text-gray-400" />
                  </div>
                  <h2 className="text-2xl md:text-3xl font-playfair font-semibold text-gray-900 mb-4">
                    Nenhum imóvel cadastrado
                  </h2>
                  <p className="text-gray-600 mb-8 max-w-md mx-auto">
                    Comece cadastrando seu primeiro imóvel para aumentar sua visibilidade na Busca Imóveis 013®.
                  </p>
                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    {cadastroBloqueado ? (
                      <Link
                        href={planosEscadaHref}
                        className="inline-flex items-center gap-2 px-8 py-4 bg-amber-600 text-white font-semibold rounded-lg hover:bg-amber-700 transition-all duration-300 shadow-lg hover:shadow-xl"
                      >
                        <Plus className="w-5 h-5" />
                        <span>Desbloquear novos anúncios</span>
                      </Link>
                    ) : (
                      <button
                        type="button"
                        onClick={() => router.push("/dashboard/particular/cadastrar")}
                        className="inline-flex items-center gap-2 px-8 py-4 bg-accent-500 text-white font-semibold rounded-lg hover:bg-accent-600 transition-all duration-300 shadow-lg hover:shadow-xl"
                      >
                        <Plus className="w-5 h-5" />
                        <span>Cadastrar Primeiro Imóvel</span>
                      </button>
                    )}
                  </motion.div>
                </div>
              </motion.div>
            ) : (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, ease: [0, 0, 0.58, 1] }}
              >
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {imoveis.map((imovel, i) => {
                    const agora = Date.now();
                    const expTs = imovel.expiresAt ? new Date(imovel.expiresAt).getTime() : NaN;
                    const isExpired = Number.isFinite(expTs) && expTs <= agora;
                    return (
                    <motion.div
                      key={imovel.id}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.1, duration: 0.4 }}
                      whileHover={{ y: -4, scale: 1.01 }}
                      viewport={{ once: true }}
                    >
                      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition-all duration-200 hover:shadow-md">
                      <div className="relative h-48 bg-gray-200">
                        {imovel.fotos.length > 0 ? (
                          <img src={imovel.fotos[0]} alt={imovel.titulo} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <ImageIcon className="w-12 h-12 text-gray-400" />
                          </div>
                        )}
                        {imovel.destaque && (
                          <div className="absolute top-2 right-2 max-w-[min(100%,220px)] bg-accent-500 text-white px-3 py-1.5 rounded-full text-[10px] sm:text-xs font-semibold leading-tight text-right">
                            <span className="flex items-center gap-1 justify-end">
                              <Star className="w-3 h-3 fill-current shrink-0" />
                              Destaque ativo
                            </span>
                            {imovel.destaqueFim && (
                              <span className="block font-normal opacity-95 mt-0.5">
                                até{" "}
                                {new Date(imovel.destaqueFim).toLocaleDateString("pt-BR")}
                              </span>
                            )}
                          </div>
                        )}
                        {(imovel.status === "inativo" || isExpired) && (
                          <div className="absolute top-2 left-2 bg-gray-500 text-white px-3 py-1 rounded-full text-xs font-semibold">
                            {isExpired ? "Expirado" : "Inativo"}
                          </div>
                        )}
                      </div>
                      <div className="p-6">
                        <h3 className="text-lg font-semibold text-gray-900 mb-1">{imovel.titulo}</h3>
                        <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
                          <MapPin className="w-4 h-4" />
                          <span>{imovel.cidade}</span>
                          {imovel.bairro && <span>• {imovel.bairro}</span>}
                        </div>
                        <div className="flex items-center gap-4 text-sm text-gray-500 mb-3">
                          <span>{imovel.tipo}</span>
                          <span>•</span>
                          <span className="capitalize">{imovel.finalidade}</span>
                        </div>
                        <p className="text-2xl font-bold text-primary-800 mb-4">
                          R$ {imovel.preco.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                        </p>
                        {(imovel.visualizacoes || imovel.contatos) && (
                          <div className="flex items-center gap-4 text-xs text-gray-500 pb-4 border-b border-gray-100 mb-4">
                            {imovel.visualizacoes && (
                              <div className="flex items-center gap-1">
                                <Eye className="w-3 h-3" />
                                <span>{imovel.visualizacoes}</span>
                              </div>
                            )}
                            {imovel.contatos && (
                              <div className="flex items-center gap-1">
                                <MessageSquare className="w-3 h-3" />
                                <span>{imovel.contatos}</span>
                              </div>
                            )}
                          </div>
                        )}
                        <div className="mt-4 flex flex-col gap-2">
                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() => handleEdit(imovel.id)}
                              className="flex h-9 min-w-0 items-center justify-center gap-1 rounded-lg border border-gray-300 bg-white px-2 text-xs font-medium text-gray-700 hover:bg-gray-100"
                            >
                              <Edit className="h-4 w-4 shrink-0" aria-hidden />
                              Editar
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                window.open(`/imoveis/${imovel.id}`, "_blank", "noopener,noreferrer")
                              }
                              className="flex h-9 min-w-0 items-center justify-center gap-1 rounded-lg border border-gray-300 bg-white px-2 text-xs font-medium text-gray-700 hover:bg-gray-100"
                            >
                              <Eye className="h-4 w-4 shrink-0" aria-hidden />
                              Ver anúncio
                            </button>
                          </div>

                          <div className="flex items-center justify-between gap-2">
                            {isExpired ? (
                              <button
                                type="button"
                                onClick={() => handleReativar(imovel.id)}
                                className="bg-red-500 hover:bg-red-600 text-white text-sm px-3 py-2 rounded"
                              >
                                Reativar anúncio - R$ 19,90
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleDestacar(imovel)}
                                className={`flex h-9 min-w-0 items-center justify-center gap-1 rounded-lg px-2 text-xs font-medium transition ${
                                  imovel.destaque
                                    ? "cursor-not-allowed border border-amber-300 bg-amber-50 text-amber-700"
                                    : "bg-accent-500 text-white hover:bg-accent-600"
                                }`}
                                disabled={imovel.destaque}
                              >
                                <Star className="h-4 w-4 shrink-0" aria-hidden />
                                {imovel.destaque ? "Já destacado" : "Destacar imóvel"}
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => handleDelete(imovel.id)}
                              title="Excluir imóvel"
                              aria-label="Excluir imóvel"
                              className="group flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 shadow-sm transition-all hover:border-red-500 hover:bg-red-500 hover:text-white"
                            >
                              <Trash2 className="h-5 w-5 shrink-0 text-current" aria-hidden />
                            </button>
                          </div>
                        </div>
                      </div>
                      </div>
                    </motion.div>
                  )})}
                </div>
              </motion.div>
            )}
          </div>
        </section>

        {showPaymentModal && selectedImovel && (
          <HighlightPurchaseModal
            propertyId={selectedImovel.id}
            propertyTitle={selectedImovel.titulo}
            loginRedirect="/dashboard/particular/imoveis"
            onClose={() => {
              setShowPaymentModal(false);
              setSelectedImovel(null);
              void loadImoveis();
            }}
          />
        )}
    </div>
  );
}

export default function MeusImoveisPage() {
  return (
    <Suspense fallback={null}>
      <ParticularImoveisPageInner />
    </Suspense>
  );
}

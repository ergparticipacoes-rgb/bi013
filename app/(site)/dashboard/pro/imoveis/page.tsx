"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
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
import ProDestaqueModal from "@/components/ProDestaqueModal";
import { ProLimitBlockedBanner, ProNearLimitBanner } from "@/components/PropertyLimitUpsells";
import { computePropertyLimitState } from "@/lib/property-limit";
import { useMe } from "@/contexts/MeContext";
import { buildPlanosNextUpgradeHref } from "@/lib/plans";
import PageHeader from "@/components/dashboard/PageHeader";
import { apiFetch } from "@/lib/api-client";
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
  createdAt: string;
  visualizacoes?: number;
  contatos?: number;
}

export default function ProImoveisPage() {
  const router = useRouter();
  const { user, loading, error } = useMe();
  const [imoveis, setImoveis] = useState<Imovel[]>([]);
  const [showDestaqueModal, setShowDestaqueModal] = useState(false);
  const [selectedImovel, setSelectedImovel] = useState<Imovel | null>(null);
  const [destaquesRestantesIncluso, setDestaquesRestantesIncluso] = useState(0);

  useEffect(() => {
    if (loading) return;
    if (!user || error) {
      router.replace("/auth/login?redirect=/dashboard/pro/imoveis");
      return;
    }
    if (user.role !== "profissional") {
      router.replace("/dashboard/particular/imoveis");
      return;
    }
    if (!user.plano && (user.limiteImoveis ?? 0) <= 0) {
      router.replace("/planos?needPlan=1");
      return;
    }
    void loadImoveis();
    void loadPlanHighlightSummary();
  }, [loading, user, error, router]);

  const loadPlanHighlightSummary = async () => {
    try {
      const res = await apiFetch("/api/pro/plan-summary");
      const data = await res.json();
      if (data.success && typeof data.destaquesRestantes === "number") {
        setDestaquesRestantesIncluso(data.destaquesRestantes);
      }
    } catch {
      setDestaquesRestantesIncluso(0);
    }
  };

  const loadImoveis = async () => {
    try {
      const res = await apiFetch("/api/imoveis?mine=1");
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
    router.push(`/dashboard/pro/imoveis/${id}/editar`);
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await apiFetch(`/api/imoveis/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok || !data.success) {
        emitUiFeedback(data.error || "Não foi possível excluir.", "error");
        return;
      }
      emitUiFeedback("Imóvel removido com sucesso.", "success");
      await loadImoveis();
    } catch {
      emitUiFeedback("Erro ao excluir.", "error");
    }
  };

  const handleDestacar = async (imovel: Imovel) => {
    setSelectedImovel(imovel);
    await loadPlanHighlightSummary();
    setShowDestaqueModal(true);
  };

  // Calcular estatísticas
  const totalVisualizacoes = imoveis.reduce((sum, im) => sum + (im.visualizacoes || 0), 0);
  const totalContatos = imoveis.reduce((sum, im) => sum + (im.contatos || 0), 0);
  const totalDestaques = imoveis.filter((im) => im.destaque).length;
  const imoveisAtivos = imoveis.filter((im) =>
    ["ativo", "publicado", "pendente", "pausado"].includes(im.status)
  ).length;

  const profissionalSemAcesso =
    !user ||
    user.role !== "profissional" ||
    (!user.plano && (user.limiteImoveis ?? 0) <= 0);

  if (loading || error || profissionalSemAcesso) {
    return (
      <div className="flex min-h-[40vh] flex-col items-center justify-center gap-2 text-gray-600">
        <Loader2 className="h-8 w-8 animate-spin text-accent-600" />
        <p className="text-sm">
          {!loading && user?.role === "profissional" && !user.plano && (user.limiteImoveis ?? 0) <= 0
            ? "Redirecionando…"
            : "Carregando…"}
        </p>
      </div>
    );
  }

  const limit = computePropertyLimitState(user.limiteImoveis, imoveis);
  const { cadastroBloqueado, nearLimit, limiteMax, ativosCount } = limit;
  const planosUpgradeHref = buildPlanosNextUpgradeHref(user.plano);

  return (
    <div className="min-h-screen bg-neutral013bg transition-colors duration-500 ease-in-out">
        <section className="border-b border-gray-100 bg-white px-6 py-8 md:px-10 lg:px-20">
          <div className="mx-auto max-w-7xl">
            <PageHeader
              title="Meus imóveis"
              subtitle="Gerencie seus anúncios ativos."
              action={
                <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                  {cadastroBloqueado ? (
                    <Link
                      href={planosUpgradeHref}
                      className="inline-flex items-center gap-2 rounded-lg bg-amber-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-amber-700"
                    >
                      <Plus className="h-5 w-5" />
                      <span>Fazer upgrade do plano</span>
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={() => router.push("/dashboard/pro/cadastrar")}
                      className="inline-flex items-center gap-2 rounded-lg bg-accent-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-accent-600"
                    >
                      <Plus className="h-5 w-5" />
                      <span>Cadastrar novo imóvel</span>
                    </button>
                  )}
                </motion.div>
              }
              className="mb-0 flex flex-col gap-4 md:flex-row md:items-center md:justify-between"
            />
          </div>
        </section>

        <section className="border-b border-gray-100 bg-white px-6 py-4 md:px-10">
          <div className="mx-auto max-w-7xl space-y-3">
            {nearLimit && !cadastroBloqueado && (
              <ProNearLimitBanner
                ativosCount={ativosCount}
                limiteMax={limiteMax}
                planosPath={planosUpgradeHref}
              />
            )}
            {cadastroBloqueado && (
              <ProLimitBlockedBanner imoveisPath="/dashboard/pro/imoveis" planosPath={planosUpgradeHref} />
            )}
          </div>
        </section>

        {/* Estatísticas */}
        {imoveis.length > 0 && (
          <section className="py-8 px-6 md:px-10 lg:px-20 bg-gradient-to-b from-gray-50/30 to-white">
            <div className="max-w-7xl mx-auto">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, ease: [0, 0, 0.58, 1] }}
              >
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
                  <motion.div
                    whileHover={{ y: -2, scale: 1.02 }}
                  >
                    <div className="bg-white rounded-xl shadow-sm hover:shadow-md border border-gray-100/80 p-4 md:p-6 transition-all duration-300">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-primary-50 flex items-center justify-center ring-1 ring-primary-100">
                          <ImageIcon className="w-5 h-5 text-primary-600" />
                        </div>
                        <div>
                          <p className="text-xl md:text-2xl font-bold text-gray-900">{imoveis.length}</p>
                          <p className="text-xs text-gray-500 font-medium">Total de imóveis</p>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                  <motion.div
                    whileHover={{ y: -2, scale: 1.02 }}
                  >
                    <div className="bg-white rounded-xl shadow-sm hover:shadow-md border border-gray-100/80 p-4 md:p-6 transition-all duration-300">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-green-50 flex items-center justify-center ring-1 ring-green-100">
                          <Star className="w-5 h-5 text-green-600" />
                        </div>
                        <div>
                          <p className="text-xl md:text-2xl font-bold text-gray-900">{imoveisAtivos}</p>
                          <p className="text-xs text-gray-500 font-medium">Imóveis ativos</p>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                  <motion.div
                    whileHover={{ y: -2, scale: 1.02 }}
                  >
                    <div className="bg-white rounded-xl shadow-sm hover:shadow-md border border-gray-100/80 p-4 md:p-6 transition-all duration-300">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-accent-50 flex items-center justify-center ring-1 ring-accent-100">
                          <Eye className="w-5 h-5 text-accent-600" />
                        </div>
                        <div>
                          <p className="text-xl md:text-2xl font-bold text-gray-900">{totalVisualizacoes}</p>
                          <p className="text-xs text-gray-500 font-medium">Visualizações</p>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                  <motion.div
                    whileHover={{ y: -2, scale: 1.02 }}
                  >
                    <div className="bg-white rounded-xl shadow-sm hover:shadow-md border border-gray-100/80 p-4 md:p-6 transition-all duration-300">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center ring-1 ring-blue-100">
                          <MessageSquare className="w-5 h-5 text-blue-600" />
                        </div>
                        <div>
                          <p className="text-xl md:text-2xl font-bold text-gray-900">{totalContatos}</p>
                          <p className="text-xs text-gray-500 font-medium">Contatos</p>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                </div>
              </motion.div>
            </div>
          </section>
        )}

        {/* Lista de Imóveis */}
        <section className="py-12 md:py-16 px-6 md:px-10 lg:px-20 bg-gradient-to-b from-white to-gray-50/30">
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
                    <button
                      onClick={() => router.push("/dashboard/pro/cadastrar")}
                      className="inline-flex items-center gap-2 px-8 py-4 bg-accent-500 text-white font-semibold rounded-lg hover:bg-accent-600 transition-all duration-300 shadow-lg hover:shadow-xl"
                    >
                      <Plus className="w-5 h-5" />
                      <span>Cadastrar Primeiro Imóvel</span>
                    </button>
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
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {imoveis.map((imovel, i) => (
                    <motion.div
                      key={imovel.id}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.1, duration: 0.4 }}
                      whileHover={{ y: -4, scale: 1.01 }}
                      viewport={{ once: true }}
                    >
                      <div className="bg-white rounded-xl shadow-sm hover:shadow-md overflow-hidden border border-gray-100/80 transition-all duration-300">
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
                        {imovel.status === "inativo" && (
                          <div className="absolute top-2 left-2 bg-gray-500 text-white px-3 py-1 rounded-full text-xs font-semibold">
                            Inativo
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
                        <div className="flex flex-nowrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleEdit(imovel.id)}
                            className="flex h-9 shrink-0 items-center justify-center gap-1 whitespace-nowrap rounded-lg border border-gray-300 bg-white px-3 text-xs font-medium text-gray-700 hover:bg-gray-100"
                          >
                            <Edit className="h-4 w-4 shrink-0" aria-hidden />
                            Editar
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              window.open(`/imoveis/${imovel.id}`, "_blank", "noopener,noreferrer")
                            }
                            className="flex h-9 shrink-0 items-center justify-center gap-1 whitespace-nowrap rounded-lg border border-gray-300 bg-white px-3 text-xs font-medium text-gray-700 hover:bg-gray-100"
                          >
                            <Eye className="h-4 w-4 shrink-0" aria-hidden />
                            Ver anúncio
                          </button>
                          {!imovel.destaque && (
                            <button
                              type="button"
                              onClick={() => void handleDestacar(imovel)}
                              className="flex h-9 shrink-0 items-center justify-center gap-1 whitespace-nowrap rounded-lg bg-accent-500 px-3 text-xs font-medium text-white hover:bg-accent-600"
                            >
                              <Star className="h-4 w-4 shrink-0" aria-hidden />
                              Destacar
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleDelete(imovel.id)}
                            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-red-300 text-red-600 hover:bg-red-50"
                            aria-label="Excluir imóvel"
                          >
                            <Trash2 className="h-4 w-4 shrink-0" aria-hidden />
                          </button>
                        </div>
                      </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}
          </div>
        </section>

        {showDestaqueModal && selectedImovel && (
          <ProDestaqueModal
            propertyId={selectedImovel.id}
            propertyTitle={selectedImovel.titulo}
            includedRemaining={destaquesRestantesIncluso}
            loginRedirect="/dashboard/pro/imoveis"
            onFinish={() => {
              void loadPlanHighlightSummary();
            }}
            onClose={() => {
              setShowDestaqueModal(false);
              setSelectedImovel(null);
              void loadImoveis();
              void loadPlanHighlightSummary();
            }}
          />
        )}
    </div>
  );
}


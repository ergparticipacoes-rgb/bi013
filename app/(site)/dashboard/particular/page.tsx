"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { 
  Home, 
  MapPin, 
  Image as ImageIcon, 
  Edit,
  Trash2,
  Star,
  TrendingUp,
  Loader2,
  Sparkles,
} from "lucide-react";
import DashboardPrimeiroImovelOnboarding from "@/components/dashboard/DashboardPrimeiroImovelOnboarding";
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
  destaque: boolean;
  createdAt: string;
  visualizacoes?: number;
  contatos?: number;
}


export default function DashboardParticularPage() {
  const router = useRouter();
  const { user, loading, error } = useMe();
  const [imoveis, setImoveis] = useState<Imovel[]>([]);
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
          contato?: { telefone?: string };
        }) => ({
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
          destaque: Boolean((d as { destaque?: boolean }).destaque),
          createdAt: new Date().toISOString(),
        })
      );
      setImoveis(mapped);
    } catch {
      setImoveis([]);
    }
  };

  useEffect(() => {
    if (loading) return;
    if (!user || error) {
      router.replace("/auth/login?redirect=/dashboard/particular");
      return;
    }
    if (user.role === "admin") {
      router.replace("/dashboard/admin");
      return;
    }
    if (user.role === "profissional") {
      const podePainelPro = Boolean(user.plano) || (user.limiteImoveis ?? 0) > 0;
      router.replace(podePainelPro ? "/dashboard/pro" : "/planos?needPlan=1");
      return;
    }
    if (user.role !== "particular") {
      router.replace("/auth/login?redirect=/dashboard/particular");
      return;
    }
    void loadImoveis();
  }, [loading, user, error, router]);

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
      emitUiFeedback("Imóvel removido com sucesso.", "success");
      await loadImoveis();
    } catch {
      emitUiFeedback("Erro ao excluir.", "error");
    }
  };

  // Calcular estatísticas
  const totalDestaques = imoveis.filter(im => im.destaque).length;

  if (loading || !user || error) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 bg-neutral013bg text-gray-600">
        <Loader2 className="h-10 w-10 animate-spin text-accent-600" aria-hidden />
        <p className="text-sm font-medium">Carregando seu painel…</p>
      </div>
    );
  }

  if (user.role !== "particular") {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 bg-neutral013bg text-gray-600">
        <Loader2 className="h-10 w-10 animate-spin text-accent-600" aria-hidden />
        <p className="text-sm font-medium">Redirecionando…</p>
      </div>
    );
  }

  const limit = computePropertyLimitState(user.limiteImoveis, imoveis);
  const { ilimitado, limiteMax, ativosCount, cadastroBloqueado } = limit;
  const planoLabel =
    user.plano === "gratuito" || !user.plano ? "Gratuito" : user.plano;
  const planosEscadaHref = "/dashboard/particular/planos";

  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-slate-50 to-amber-50/20 transition-colors duration-500 ease-in-out">
      <section className="px-6 py-7 md:px-10 md:py-8 lg:px-20">
        <div className="mx-auto max-w-[1200px] space-y-7">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0, 0, 0.58, 1] }}
            className="rounded-3xl border border-slate-200 bg-white/90 p-5 shadow-sm backdrop-blur md:p-7"
          >
            <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
              <div className="space-y-3">
                <div className="inline-flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-amber-900">
                  <Sparkles className="h-3.5 w-3.5" />
                  Painel particular
                </div>
                <h1 className="text-3xl font-bold tracking-tight text-slate-900 md:text-4xl">
                  Bem-vindo ao seu painel
                </h1>
                <p className="max-w-2xl text-sm leading-relaxed text-slate-600 md:text-base">
                  Gerencie seus imóveis e acompanhe seus resultados na Busca Imóveis 013.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
                  Plano atual: {planoLabel}
                </span>
                {user.clientCode && (
                  <span className="inline-flex items-center rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-700">
                    Código: {user.clientCode}
                  </span>
                )}
                <span className="inline-flex items-center rounded-full border border-amber-200 bg-amber-100 px-3 py-1 text-xs font-medium text-amber-900">
                  {ativosCount} imóvel{ativosCount === 1 ? "" : "eis"} ativo{ativosCount === 1 ? "" : "s"}
                </span>
                <span className="inline-flex items-center rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-600">
                  {totalDestaques} destaque{totalDestaques === 1 ? "" : "s"}
                </span>
              </div>
            </div>
          </motion.div>

          {cadastroBloqueado && imoveis.length > 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <p className="text-lg font-semibold text-slate-900">Você já atingiu o limite do plano gratuito</p>
                  <p className="mt-1 text-sm text-slate-600">
                    Você pode destacar seu imóvel ou anunciar mais pagando de forma avulsa.
                  </p>
                </div>
                <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
                  <Link
                    href="/dashboard/particular/planos"
                    className="inline-flex h-11 items-center justify-center rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 px-4 text-sm font-semibold text-white shadow hover:brightness-105"
                  >
                    Destacar meu imóvel
                  </Link>
                  <Link
                    href={planosEscadaHref}
                    className="inline-flex h-11 items-center justify-center rounded-xl border border-slate-300 px-4 text-sm font-medium text-slate-700 hover:bg-slate-50"
                  >
                    Anunciar mais imóveis
                  </Link>
                  <Link
                    href={planosEscadaHref}
                    className="inline-flex h-11 items-center justify-center rounded-xl border border-primary-500 px-4 text-sm font-medium text-primary-700 hover:bg-primary-50"
                  >
                    Migrar para profissional
                  </Link>
                </div>
              </div>
            </div>
          )}

          {imoveis.length === 0 ? (
            <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
              {cadastroBloqueado ? (
                <div className="mx-auto max-w-2xl space-y-4">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-amber-100 text-amber-700">
                    <Home className="h-7 w-7" />
                  </div>
                  <p className="text-xl font-semibold text-slate-900">Você atingiu o limite do seu plano atual</p>
                  <p className="text-sm text-slate-600">
                    Seu plano permite até{" "}
                    {ilimitado ? "imóveis ilimitados" : `${limiteMax} ${limiteMax === 1 ? "imóvel" : "imóveis"}`}{" "}
                    ativos. Evolua seu plano para publicar novos anúncios.
                  </p>
                  <div className="flex flex-col items-center justify-center gap-2 sm:flex-row">
                    <Link
                      href="/dashboard/particular/planos"
                      className="inline-flex h-11 items-center justify-center rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 px-5 text-sm font-semibold text-white shadow hover:brightness-105"
                    >
                      Destacar meu imóvel
                    </Link>
                    <Link
                      href={planosEscadaHref}
                      className="inline-flex h-11 items-center justify-center rounded-xl border border-slate-300 px-5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                    >
                      Ver opções
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="space-y-5">
                  <p className="text-sm text-slate-600">
                    Cadastre seu primeiro imóvel e acompanhe seus resultados por aqui.
                  </p>
                  <DashboardPrimeiroImovelOnboarding hrefCadastrar="/dashboard/particular/cadastrar" />
                </div>
              )}
            </div>
          ) : (
            <>
              <div className="relative overflow-hidden rounded-3xl border border-slate-700 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-5 shadow-xl md:p-6">
                <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(245,158,11,0.1),transparent_55%)]" />
                <div className="relative">
                  <h2 className="mb-2 text-center text-2xl font-bold tracking-tight text-white md:text-3xl">
                    Três formas de ir além do anúncio gratuito
                  </h2>
                  <p className="mx-auto mb-6 max-w-2xl text-center text-sm leading-relaxed text-white md:text-base">
                    Mais visibilidade, mais contatos e mais oportunidades.
                  </p>
                </div>
                <div className="relative grid grid-cols-1 gap-6 md:grid-cols-3">
                  <div className="flex flex-col items-center rounded-2xl border border-amber-400 bg-slate-700 p-5 text-center text-white shadow-lg ring-2 ring-amber-300/40 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl">
                    <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full border border-amber-200/70 bg-amber-300/45 text-white shadow-sm">
                      <Star className="h-6 w-6" />
                    </div>
                    <p className="text-lg font-semibold text-white">Destacar imóvel</p>
                    <p className="mb-5 mt-3 text-sm leading-relaxed text-white">Apareça primeiro para compradores da região.</p>
                    <Link
                      href="/dashboard/particular/imoveis"
                      className="inline-flex h-11 items-center justify-center rounded-xl bg-amber-500 px-4 text-sm font-semibold text-white shadow-md transition hover:bg-amber-400 hover:brightness-105"
                    >
                      Destacar agora
                    </Link>
                  </div>
                  <div className="flex flex-col items-center rounded-2xl border border-slate-700 bg-slate-800 p-5 text-center text-white transition-all duration-300 hover:bg-slate-700">
                    <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full border border-white/60 bg-white/35 text-white shadow-sm">
                      <Home className="h-6 w-6" />
                    </div>
                    <p className="text-lg font-medium text-white">Anunciar mais</p>
                    <p className="mb-5 mt-3 text-sm leading-relaxed text-white">Desbloqueie novas vagas para seus próximos anúncios.</p>
                    <Link
                      href={planosEscadaHref}
                      className="inline-flex h-10 items-center justify-center rounded-xl border border-slate-500 px-4 text-sm font-medium text-white transition hover:bg-slate-700"
                    >
                      Ver opções
                    </Link>
                  </div>
                  <div className="flex flex-col items-center rounded-2xl border border-slate-700 bg-slate-800 p-5 text-center text-white transition-all duration-300 hover:bg-slate-700">
                    <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full border border-white/60 bg-white/35 text-white shadow-sm">
                      <Sparkles className="h-6 w-6" />
                    </div>
                    <p className="text-lg font-medium text-white">Plano profissional</p>
                    <p className="mb-5 mt-3 text-sm leading-relaxed text-white">Acesse mais recursos e escale sua carteira.</p>
                    <Link
                      href={planosEscadaHref}
                      className="inline-flex h-10 items-center justify-center rounded-xl border border-slate-500 px-4 text-sm font-medium text-white transition hover:bg-slate-700"
                    >
                      Migrar plano
                    </Link>
                  </div>
                </div>
              </div>

              <div className="mt-7 space-y-5">
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-semibold text-slate-900 md:text-3xl">Seus imóveis</h2>
                  <Link
                    href="/dashboard/particular/imoveis"
                    className="inline-flex h-10 items-center justify-center rounded-xl border border-slate-300 px-4 text-sm font-medium text-slate-700 hover:bg-slate-50"
                  >
                    Ver todos
                  </Link>
                </div>
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  {imoveis.map((imovel, i) => (
                    <motion.div
                      key={imovel.id}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.08, duration: 0.35 }}
                      whileHover={{ y: -4 }}
                      viewport={{ once: true }}
                      className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all hover:shadow-md"
                    >
                      <div className="relative h-52 bg-slate-200">
                        {imovel.fotos.length > 0 ? (
                          <img src={imovel.fotos[0]} alt={imovel.titulo} className="h-full w-full object-cover" />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center">
                            <ImageIcon className="h-12 w-12 text-slate-400" />
                          </div>
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent" />
                        {imovel.destaque && (
                          <div className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-amber-500 px-3 py-1 text-xs font-semibold text-white">
                            <Star className="h-3 w-3 fill-current" />
                            Destaque
                          </div>
                        )}
                      </div>
                      <div className="p-6">
                        <h3 className="text-xl font-semibold text-slate-900">{imovel.titulo}</h3>
                        <div className="mt-2 flex items-center gap-2 text-sm text-slate-600">
                          <MapPin className="h-4 w-4" />
                          <span>{imovel.cidade}</span>
                          {imovel.bairro && <span>• {imovel.bairro}</span>}
                        </div>
                        <p className="mt-3 text-2xl font-bold text-primary-800">
                          R$ {imovel.preco.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                        </p>
                        <div className="mt-5 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
                          <Link
                            href={`/imoveis/${imovel.id}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex h-10 flex-1 items-center justify-center rounded-xl border border-slate-300 px-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
                          >
                            Ver
                          </Link>
                          <button
                            onClick={() => handleEdit(imovel.id)}
                            className="inline-flex h-10 flex-1 items-center justify-center gap-1 rounded-xl border border-slate-300 px-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
                          >
                            <Edit className="h-4 w-4" />
                            Editar
                          </button>
                          <Link
                            href="/dashboard/particular/imoveis"
                            className="inline-flex h-10 flex-1 items-center justify-center gap-1 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 px-3 text-sm font-semibold text-white hover:brightness-105"
                          >
                            <Star className="h-4 w-4" />
                            Destacar
                          </Link>
                          <button
                            onClick={() => handleDelete(imovel.id)}
                            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-red-200 text-red-600 hover:bg-red-50"
                            aria-label="Excluir imóvel"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  );
}

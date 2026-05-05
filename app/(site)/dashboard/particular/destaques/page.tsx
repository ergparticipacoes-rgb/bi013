"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { 
  Star,
  Sparkles,
  TrendingUp,
  Target,
  Zap,
  CheckCircle,
  ArrowRight,
  MapPin,
  Image as ImageIcon,
  Loader2,
} from "lucide-react";
import PaymentModal from "@/components/PaymentModal";
import { useMe } from "@/contexts/MeContext";

interface Imovel {
  id: string;
  titulo: string;
  cidade: string;
  bairro?: string;
  fotos: string[];
  preco: number;
  destaque: boolean;
  visualizacoes?: number;
  contatos?: number;
}

export default function DestaquesPage() {
  const router = useRouter();
  const { user, loading, error } = useMe();
  const [imoveis, setImoveis] = useState<Imovel[]>([]);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedImovel, setSelectedImovel] = useState<Imovel | null>(null);

  useEffect(() => {
    if (loading) return;
    if (!user || error) {
      router.replace("/auth/login?redirect=/dashboard/particular/destaques");
      return;
    }
    if (user.role !== "particular") {
      router.replace("/dashboard/pro");
      return;
    }
    void loadImoveis();
  }, [loading, user, error, router]);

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
          cidade: string;
          bairro?: string;
          valor?: number;
          imagens?: string[];
          destaque?: boolean;
        }) => ({
          id: d._id,
          titulo: d.titulo,
          cidade: d.cidade,
          bairro: d.bairro,
          fotos: d.imagens || [],
          preco: d.valor ?? 0,
          destaque: Boolean(d.destaque),
        })
      );
      setImoveis(mapped);
    } catch {
      setImoveis([]);
    }
  };

  const handleDestacar = (imovel: Imovel) => {
    setSelectedImovel(imovel);
    setShowPaymentModal(true);
  };

  const beneficios = [
    {
      icon: TrendingUp,
      title: "Até 10x mais visualizações",
      description: "Seu imóvel aparece em destaque nas buscas e recebe muito mais atenção dos compradores.",
    },
    {
      icon: Target,
      title: "Alcance segmentado",
      description: "Promoção direcionada em até 10km de raio, conectando você a compradores qualificados.",
    },
    {
      icon: Zap,
      title: "Visibilidade imediata",
      description: "Resultados rápidos e mensuráveis, com relatórios de performance em tempo real.",
    },
    {
      icon: Star,
      title: "Badge de destaque",
      description: "Seu imóvel ganha um selo especial que aumenta a confiança e chama atenção.",
    },
  ];

  const imoveisSemDestaque = imoveis.filter(im => !im.destaque);
  const imoveisComDestaque = imoveis.filter(im => im.destaque);

  if (loading || !user || error || user.role !== "particular") {
    return (
      <div className="flex min-h-[40vh] flex-col items-center justify-center gap-2 text-gray-600">
        <Loader2 className="h-8 w-8 animate-spin text-accent-600" />
        <p className="text-sm">Carregando…</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral013bg transition-colors duration-500 ease-in-out">
        {/* Header */}
        <section className="py-10 md:py-12 px-6 md:px-10 lg:px-20 bg-gradient-to-b from-white to-gray-50/30 border-b border-gray-100">
          <div className="max-w-7xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0, 0, 0.58, 1] }}
            >
              <div className="text-center md:text-left">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-accent-50 rounded-full mb-4">
                <Sparkles className="w-8 h-8 text-accent-600" />
              </div>
              <h1 className="text-3xl md:text-4xl font-playfair font-semibold text-gray-900 mb-2">
                Destaques & Upsell
              </h1>
              <p className="text-gray-600 max-w-2xl">
                Aumente a visibilidade dos seus imóveis e alcance até 10x mais compradores com nosso plano de destaque premium.
              </p>
              <div className="mt-4 flex flex-wrap gap-2 text-xs font-medium text-gray-600">
                <span className="rounded-full border border-accent-200 bg-accent-50/80 px-3 py-1 text-accent-900">
                  Mais visibilidade na busca
                </span>
                <span className="rounded-full border border-gray-200 bg-white px-3 py-1">
                  Ativação após pagamento aprovado (Mercado Pago)
                </span>
              </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Benefícios */}
        <section className="py-12 md:py-16 px-6 md:px-10 lg:px-20 bg-white">
          <div className="max-w-7xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, ease: [0, 0, 0.58, 1] }}
            >
              <div className="mb-12">
              <h2 className="text-2xl md:text-3xl font-playfair font-semibold text-gray-900 mb-8 text-center">
                Por que destacar seu imóvel?
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {beneficios.map((beneficio, index) => {
                  const Icon = beneficio.icon;
                  return (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: index * 0.1, duration: 0.4 }}
                      whileHover={{ y: -4, scale: 1.02 }}
                    >
                      <div className="bg-gradient-to-br from-white to-gray-50 rounded-xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition-all duration-300 text-center">
                      <div className="w-16 h-16 bg-accent-50 rounded-xl flex items-center justify-center mb-4 mx-auto">
                        <Icon className="w-8 h-8 text-accent-600" />
                      </div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-3">
                        {beneficio.title}
                      </h3>
                      <p className="text-sm text-gray-600 leading-relaxed">
                        {beneficio.description}
                      </p>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Plano Premium */}
        <section className="py-12 md:py-16 px-6 md:px-10 lg:px-20 bg-gradient-to-b from-accent-50/30 via-white to-white">
          <div className="max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, ease: [0, 0, 0.58, 1] }}
            >
              <div className="bg-white rounded-xl border-2 border-accent-500/50 shadow-xl p-8 md:p-10">
              <div className="text-center mb-8">
                <div className="inline-flex items-center justify-center w-20 h-20 bg-accent-500 rounded-full mb-4">
                  <Star className="w-10 h-10 text-white" />
                </div>
                <h2 className="text-3xl md:text-4xl font-playfair font-semibold text-gray-900 mb-2">
                  Plano Destaque Premium
                </h2>
                <p className="text-gray-600 mb-6">
                  Alcance máximo para seu imóvel na Busca Imóveis 013®
                </p>
                <div className="flex items-baseline justify-center gap-2 mb-8">
                  <span className="text-5xl font-bold text-gray-900">R$ 39,90</span>
                  <span className="text-gray-500">/mês</span>
                </div>
              </div>

              <div className="space-y-4 mb-8">
                {[
                  "Aparece em destaque nas buscas",
                  "Alcance segmentado em até 10km",
                  "Badge exclusivo de destaque",
                  "Relatórios de performance",
                  "Até 10x mais visualizações",
                  "Suporte prioritário",
                ].map((item, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.05, duration: 0.3 }}
                  >
                    <div className="flex items-center gap-3">
                      <CheckCircle className="w-5 h-5 text-accent-500 flex-shrink-0" />
                      <span className="text-gray-700">{item}</span>
                    </div>
                  </motion.div>
                ))}
              </div>

              <motion.div
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <button
                  onClick={() => setShowPaymentModal(true)}
                  className="w-full py-4 bg-accent-500 text-white font-semibold rounded-lg hover:bg-accent-600 transition-all duration-300 shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
                >
                  <span>Destacar Imóvel Agora</span>
                  <ArrowRight className="w-5 h-5" />
                </button>
              </motion.div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Imóveis com Destaque */}
        {imoveisComDestaque.length > 0 && (
          <section className="py-12 md:py-16 px-6 md:px-10 lg:px-20 bg-white">
            <div className="max-w-7xl mx-auto">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, ease: [0, 0, 0.58, 1] }}
              >
                <h2 className="text-2xl md:text-3xl font-playfair font-semibold text-gray-900 mb-8">
                  Imóveis em Destaque
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {imoveisComDestaque.map((imovel, i) => (
                    <motion.div
                      key={imovel.id}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.1, duration: 0.4 }}
                      whileHover={{ y: -4, scale: 1.01 }}
                      viewport={{ once: true }}
                    >
                      <div className="bg-white rounded-xl shadow-md overflow-hidden border-2 border-accent-200">
                      <div className="relative h-48 bg-gray-200">
                        {imovel.fotos.length > 0 ? (
                          <img src={imovel.fotos[0]} alt={imovel.titulo} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <ImageIcon className="w-12 h-12 text-gray-400" />
                          </div>
                        )}
                        <div className="absolute top-2 right-2 bg-accent-500 text-white px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1">
                          <Star className="w-3 h-3 fill-current" />
                          Em Destaque
                        </div>
                      </div>
                      <div className="p-6">
                        <h3 className="text-lg font-semibold text-gray-900 mb-1">{imovel.titulo}</h3>
                        <div className="flex items-center gap-2 text-sm text-gray-600 mb-3">
                          <MapPin className="w-4 h-4" />
                          <span>{imovel.cidade}</span>
                          {imovel.bairro && <span>• {imovel.bairro}</span>}
                        </div>
                        <p className="text-2xl font-bold text-primary-800">
                          R$ {imovel.preco.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                        </p>
                      </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            </div>
          </section>
        )}

        {/* Imóveis sem Destaque */}
        {imoveisSemDestaque.length > 0 && (
          <section className="py-12 md:py-16 px-6 md:px-10 lg:px-20 bg-gradient-to-b from-white to-gray-50/30">
            <div className="max-w-7xl mx-auto">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, ease: [0, 0, 0.58, 1] }}
              >
                <h2 className="text-2xl md:text-3xl font-playfair font-semibold text-gray-900 mb-8">
                  Seus Imóveis Disponíveis para Destaque
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {imoveisSemDestaque.map((imovel, i) => (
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
                      </div>
                      <div className="p-6">
                        <h3 className="text-lg font-semibold text-gray-900 mb-1">{imovel.titulo}</h3>
                        <div className="flex items-center gap-2 text-sm text-gray-600 mb-3">
                          <MapPin className="w-4 h-4" />
                          <span>{imovel.cidade}</span>
                          {imovel.bairro && <span>• {imovel.bairro}</span>}
                        </div>
                        <p className="text-2xl font-bold text-primary-800 mb-4">
                          R$ {imovel.preco.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                        </p>
                        <button
                          onClick={() => handleDestacar(imovel)}
                          className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-accent-500 text-white rounded-lg hover:bg-accent-600 text-sm font-medium transition-colors"
                        >
                          <Star className="w-4 h-4" />
                          Destacar por R$ 39,90/mês
                        </button>
                      </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            </div>
          </section>
        )}

        {/* Mensagem se não houver imóveis */}
        {imoveis.length === 0 && (
          <section className="py-12 md:py-16 px-6 md:px-10 lg:px-20 bg-white">
            <div className="max-w-2xl mx-auto text-center">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, ease: [0, 0, 0.58, 1] }}
              >
                <div className="py-16">
                <div className="inline-flex items-center justify-center w-20 h-20 bg-gray-100 rounded-full mb-6">
                  <ImageIcon className="w-10 h-10 text-gray-400" />
                </div>
                <h2 className="text-2xl md:text-3xl font-playfair font-semibold text-gray-900 mb-4">
                  Nenhum imóvel cadastrado
                </h2>
                <p className="text-gray-600 mb-8">
                  Cadastre seu primeiro imóvel para começar a usar nossos serviços de destaque.
                </p>
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <button
                    onClick={() => router.push("/dashboard/particular")}
                    className="inline-flex items-center gap-2 px-8 py-4 bg-accent-500 text-white font-semibold rounded-lg hover:bg-accent-600 transition-all duration-300 shadow-lg hover:shadow-xl"
                  >
                    <span>Cadastrar Imóvel</span>
                    <ArrowRight className="w-5 h-5" />
                  </button>
                </motion.div>
                </div>
              </motion.div>
            </div>
          </section>
        )}

        {/* Modal de Pagamento */}
        {showPaymentModal && (
          <PaymentModal
            plan={{
              id: "destaque",
              name: "Destaque Premium",
              price: { monthly: 39.9 },
            }}
            billingCycle="monthly"
            onClose={() => {
              setShowPaymentModal(false);
              setSelectedImovel(null);
            }}
          />
        )}
    </div>
  );
}


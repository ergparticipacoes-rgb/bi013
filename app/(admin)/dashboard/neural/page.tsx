// app/(admin)/dashboard/neural/page.tsx
// Painel Neural - v6.2

"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  TrendingUp,
  Users,
  Eye,
  MessageSquare,
  DollarSign,
  BarChart3,
  Clock,
  Zap,
} from "lucide-react";

interface NeuralMetrics {
  totalImoveis: number;
  leadsHoje: number;
  tempoMedioSessao: number;
  conversaoWhatsApp: number;
  leadsQuentes: number;
  visualizacoesTotal: number;
  abTestStats: Record<string, { A: number; B: number }>;
}

export default function NeuralDashboardPage() {
  const [metrics, setMetrics] = useState<NeuralMetrics>({
    totalImoveis: 0,
    leadsHoje: 0,
    tempoMedioSessao: 0,
    conversaoWhatsApp: 0,
    leadsQuentes: 0,
    visualizacoesTotal: 0,
    abTestStats: {},
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadMetrics();
  }, []);

  async function loadMetrics() {
    try {
      // Carregar métricas reais
      let totalImoveis = 0;
      try {
        const ir = await fetch("/api/imoveis?limit=1", { credentials: "include" });
        const ij = await ir.json();
        totalImoveis = ij.count ?? ij.results?.length ?? 0;
      } catch {
        totalImoveis = 0;
      }
      
      // Carregar analytics (mock)
      const analyticsRes = await fetch("/api/analytics");
      const analytics = analyticsRes.ok ? await analyticsRes.json() : { events: [] };

      // Calcular métricas
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      const eventsToday = analytics.events?.filter(
        (e: any) => new Date(e.timestamp) >= today
      ) || [];

      const leads = eventsToday.filter((e: any) => e.type === "lead");
      const whatsappLeads = leads.filter((e: any) => e.data?.canalPreferido === "whatsapp");
      
      // Calcular tempo médio de sessão (mock)
      const views = analytics.events?.filter((e: any) => e.type === "view") || [];
      const avgTime = views.length > 0
        ? views.reduce((sum: number, e: any) => sum + (e.data?.timeOnPage || 0), 0) / views.length
        : 0;

      // A/B Test stats
      const abStats = getABTestStatsLocal();

      setMetrics({
        totalImoveis,
        leadsHoje: leads.length,
        tempoMedioSessao: Math.round(avgTime),
        conversaoWhatsApp: leads.length > 0 ? Math.round((whatsappLeads.length / leads.length) * 100) : 0,
        leadsQuentes: 0, // Seria calculado via API de leads
        visualizacoesTotal: views.length,
        abTestStats: abStats,
      });

      setLoading(false);
    } catch (error) {
      console.error("Erro ao carregar métricas:", error);
      setLoading(false);
    }
  }

  function getABTestStatsLocal(): Record<string, { A: number; B: number }> {
    try {
      if (typeof window === "undefined") return {};
      const stored = localStorage.getItem("abTestUsage");
      if (!stored) return {};

      const usage = JSON.parse(stored);
      const stats: Record<string, { A: number; B: number }> = {};

      usage.forEach((item: { key: string; variant: "A" | "B" }) => {
        if (!stats[item.key]) {
          stats[item.key] = { A: 0, B: 0 };
        }
        if (item.variant === "A" || item.variant === "B") {
          stats[item.key][item.variant]++;
        }
      });

      return stats;
    } catch {
      return {};
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0E3A59] mx-auto mb-4"></div>
          <p className="text-gray-600">Carregando métricas neurais...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            🧠 Painel Neural v6.2
          </h1>
          <p className="text-gray-600">
            Visão completa de performance e inteligência da plataforma
          </p>
        </motion.div>

        {/* Métricas Principais */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <MetricCard
            icon={TrendingUp}
            title="Total de Imóveis"
            value={metrics.totalImoveis}
            color="blue"
          />
          <MetricCard
            icon={Users}
            title="Leads Hoje"
            value={metrics.leadsHoje}
            color="green"
          />
          <MetricCard
            icon={Clock}
            title="Tempo Médio"
            value={`${metrics.tempoMedioSessao}s`}
            color="purple"
          />
          <MetricCard
            icon={MessageSquare}
            title="Conversão WhatsApp"
            value={`${metrics.conversaoWhatsApp}%`}
            color="orange"
          />
        </div>

        {/* Métricas Secundárias */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <MetricCard
            icon={Eye}
            title="Visualizações Total"
            value={metrics.visualizacoesTotal}
            color="indigo"
            large
          />
          <MetricCard
            icon={Zap}
            title="Leads Quentes 🔥"
            value={metrics.leadsQuentes}
            color="red"
            large
          />
        </div>

        {/* A/B Test Performance */}
        {Object.keys(metrics.abTestStats).length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl shadow-lg p-6 mb-8"
          >
            <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <BarChart3 className="w-6 h-6" />
              Performance A/B Testing
            </h2>
            <div className="space-y-4">
              {Object.entries(metrics.abTestStats).map(([key, stats]) => (
                <div key={key} className="border-b border-gray-200 pb-4 last:border-0">
                  <p className="font-semibold text-gray-700 mb-2">{key}</p>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Variante A</p>
                      <p className="text-2xl font-bold text-blue-600">{stats.A}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Variante B</p>
                      <p className="text-2xl font-bold text-green-600">{stats.B}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Informações */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-blue-50 border border-blue-200 rounded-lg p-4"
        >
          <p className="text-sm text-blue-800">
            📊 <strong>Painel Neural v6.2</strong> — Dados atualizados em tempo real. 
            Métricas incluem análise de comportamento, lead scoring e A/B testing.
          </p>
        </motion.div>
      </div>
    </div>
  );
}

function MetricCard({
  icon: Icon,
  title,
  value,
  color,
  large = false,
}: {
  icon: any;
  title: string;
  value: string | number;
  color: string;
  large?: boolean;
}) {
  const colorClasses = {
    blue: "bg-blue-500",
    green: "bg-green-500",
    purple: "bg-purple-500",
    orange: "bg-orange-500",
    indigo: "bg-indigo-500",
    red: "bg-red-500",
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className={`bg-white rounded-xl shadow-lg p-6 ${large ? "md:col-span-1" : ""}`}
    >
      <div className="flex items-center justify-between mb-4">
        <div className={`${colorClasses[color as keyof typeof colorClasses]} rounded-lg p-3`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
      </div>
      <h3 className="text-sm font-medium text-gray-600 mb-1">{title}</h3>
      <p className={`font-bold ${large ? "text-4xl" : "text-3xl"} text-gray-900`}>
        {value}
      </p>
    </motion.div>
  );
}


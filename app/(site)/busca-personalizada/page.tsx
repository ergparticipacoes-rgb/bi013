"use client";

import { useState, FormEvent } from "react";
import Link from "next/link";
import { Logo013Icon } from "@/components/Logo013";
import { getSiteWhatsAppHref } from "@/lib/site-whatsapp";
import { motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";
import {
  Sparkles,
  Search,
  Users,
  CheckCircle2,
  Target,
  Compass,
  ShieldCheck,
  ArrowLeft,
  ArrowRight,
  Send,
} from "lucide-react";

const CIDADES = [
  "Santos",
  "São Vicente",
  "Praia Grande",
  "Guarujá",
  "Cubatão",
  "Mongaguá",
  "Itanhaém",
  "Peruíbe",
  "Bertioga",
];

const TIPOS_IMOVEL = ["Casa", "Apartamento", "Terreno", "Comercial", "Outro"] as const;

const FAIXAS_VALOR = [
  "até 200k",
  "200–400k",
  "400–700k",
  "acima de 700k",
] as const;

const FINALIDADES = [
  "Moradia",
  "Investimento",
  "Segunda residência",
  "Outro",
] as const;

const PRAZOS = [
  "Imediato",
  "até 3 meses",
  "até 6 meses",
  "sem prazo definido",
] as const;

const initialForm = {
  nome: "",
  whatsapp: "",
  cidade: "",
  tipoImovel: "",
  faixaValor: "",
  finalidade: "",
  prazo: "",
  observacoes: "",
};

const fieldClass =
  "box-border w-full min-w-0 max-w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3.5 text-base text-white placeholder:text-white/40 transition-all duration-300 focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent/40 [&>option]:bg-[#0A2238] [&>option]:text-white sm:text-[15px]";

/** Cards premium — elevação suave, sem “template animado” */
const cardStepClass =
  "group relative flex min-h-0 min-w-0 flex-col rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur-md p-4 shadow-[0_10px_30px_rgba(0,0,0,0.15)] transition-all duration-300 ease-out hover:-translate-y-1 hover:border-accent/35 hover:bg-white/[0.06] sm:p-5 md:p-6";

const cardDiferencialClass =
  "group relative flex min-h-0 min-w-0 flex-col rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur-md p-4 shadow-[0_10px_30px_rgba(0,0,0,0.15)] transition-all duration-300 ease-out hover:-translate-y-1 hover:border-accent/35 hover:bg-white/[0.06] sm:p-5 md:p-6";

function formatWhatsAppBR(value: string): string {
  const d = value.replace(/\D/g, "").slice(0, 11);
  if (d.length === 0) return "";
  if (d.length <= 2) return `(${d}`;
  if (d.length <= 7) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

function digitsCount(s: string): number {
  return s.replace(/\D/g, "").length;
}

function CardIcon({ icon: Icon }: { icon: LucideIcon }) {
  return (
    <div className="mb-4 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-accent/20 bg-accent/10 text-accent shadow-inner transition-all duration-300 group-hover:scale-105 group-hover:bg-accent/15">
      <Icon className="h-5 w-5 text-accent" strokeWidth={2} aria-hidden />
    </div>
  );
}

export default function BuscaPersonalizadaPage() {
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const scrollToForm = () => {
    document.getElementById("secao-busca")?.scrollIntoView({ behavior: "smooth" });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (
      !form.nome.trim() ||
      !form.whatsapp.trim() ||
      !form.cidade ||
      !form.tipoImovel ||
      !form.faixaValor ||
      !form.finalidade ||
      !form.prazo
    ) {
      setError("Preencha todos os campos obrigatórios.");
      return;
    }
    if (digitsCount(form.whatsapp) < 10) {
      setError("Informe um WhatsApp válido com DDD (ex.: (13) 99999-9999).");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nome: form.nome.trim(),
          telefone: form.whatsapp.trim(),
          cidade: form.cidade,
          tipo_imovel: form.tipoImovel,
          valor: form.faixaValor,
          finalidade: form.finalidade,
          prazo: form.prazo,
          observacoes: form.observacoes.trim(),
          origem: "landing_busca013",
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok || !data.success) {
        const msg =
          typeof data.error === "string"
            ? data.error
            : "Não foi possível enviar. Tente novamente.";
        setError(msg);
        return;
      }

      if (typeof data.whatsappUrl === "string" && data.whatsappUrl) {
        window.open(data.whatsappUrl, "_blank");
      }
      setSuccess(true);
    } catch {
      setError("Erro de conexão. Verifique sua internet e tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  const steps: { title: string; body: string; icon: LucideIcon }[] = [
    {
      title: "Você informa o que procura",
      body: "Descreve o tipo de imóvel, cidade, faixa de valor e objetivo.",
      icon: Search,
    },
    {
      title: "A equipe Busca Imóveis 013 analisa seu perfil",
      body: "Fazemos uma busca direcionada na nossa base e também junto à rede de corretores parceiros.",
      icon: Users,
    },
    {
      title: "Você recebe opções realmente alinhadas",
      body: "Selecionamos oportunidades compatíveis com seu perfil, para você avaliar com mais clareza e objetividade.",
      icon: CheckCircle2,
    },
  ];

  const diferenciais: { title: string; hint: string; icon: LucideIcon }[] = [
    {
      title: "Busca direcionada conforme seu perfil",
      hint: "Menos ruído, mais alinhamento com o que você procura.",
      icon: Target,
    },
    {
      title: "Acesso a oportunidades além dos portais comuns",
      hint: "Mais chances de encontrar opções relevantes.",
      icon: Compass,
    },
    {
      title: "Apoio de corretores parceiros selecionados",
      hint: "Atendimento com apoio humano e visão prática.",
      icon: ShieldCheck,
    },
    {
      title: "Mais clareza na escolha, sem perda de tempo",
      hint: "Processo mais objetivo do início ao contato.",
      icon: Sparkles,
    },
  ];

  function resetNovaSolicitacao() {
    setForm(initialForm);
    setSuccess(false);
    setError(null);
    setLoading(false);
  }

  const ctaButtonClass =
    "inline-flex w-full max-w-md items-center justify-center gap-2 px-5 py-3.5 text-center text-[15px] sm:w-auto sm:max-w-none sm:px-6 sm:text-base rounded-lg bg-accent text-primary font-semibold shadow-lg shadow-black/20 transition-all duration-300 hover:brightness-110 hover:scale-[1.02] focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 focus-visible:ring-offset-2 focus-visible:ring-offset-primary";

  return (
    <div className="flex min-h-[60vh] w-full min-w-0 flex-col overflow-x-hidden bg-[#061525] text-white">
      {/* Hero — sem pattern; gradiente único */}
      <section className="relative overflow-hidden bg-gradient-to-b from-primary via-primary/95 to-primary/90 text-white">
        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-5 sm:py-20 md:px-6 md:py-24">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mx-auto flex w-full min-w-0 max-w-3xl flex-col items-center gap-6 text-center sm:gap-7 md:gap-8"
          >
            <header className="flex w-full min-w-0 flex-col items-center text-center">
              <div className="flex flex-col items-center gap-3 sm:flex-row sm:items-center sm:justify-center sm:gap-4 md:gap-5">
                <Link
                  href="/"
                  prefetch
                  className="group shrink-0 rounded-lg p-0.5 outline-none transition-opacity hover:opacity-95 focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-primary"
                  aria-label="Busca Imóveis 013 — Página inicial"
                >
                  <div className="relative transition-transform duration-300 group-hover:scale-[1.03]">
                    <div className="absolute inset-0 rounded-lg bg-gradient-to-br from-accent-500/25 to-accent-600/10 blur-md opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                    <Logo013Icon className="relative" size="hero" />
                  </div>
                </Link>
                <div className="flex min-w-0 flex-col items-center text-center">
                  <span className="font-serif text-xl font-semibold tracking-tight text-white sm:text-2xl md:text-3xl">
                    Busca Imóveis 013
                  </span>
                  <span className="mt-2 max-w-[min(100%,22rem)] text-[11px] font-medium leading-relaxed tracking-[0.08em] text-white/65 text-balance sm:mt-2.5 sm:max-w-none sm:text-sm sm:tracking-[0.12em] md:text-base">
                    Litoral Sul/SP • Baixada Santista
                  </span>
                </div>
              </div>
            </header>

            <div className="h-px w-16 bg-gradient-to-r from-transparent via-white/25 to-transparent sm:w-20" aria-hidden />

            <p className="inline-flex flex-wrap items-center justify-center gap-2 text-accent text-xs font-medium uppercase tracking-wider sm:text-sm">
              <Sparkles className="h-4 w-4 shrink-0 text-accent" aria-hidden />
              Consultoria imobiliária
            </p>

            <h1 className="max-w-[min(100%,40rem)] font-serif text-[1.65rem] font-bold leading-snug text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.5)] text-balance sm:text-3xl sm:leading-tight md:max-w-4xl md:text-4xl lg:text-5xl">
              Encontre o imóvel certo com uma busca mais inteligente e personalizada.
            </h1>

            <p className="max-w-2xl text-base leading-[1.65] text-white/80 text-pretty sm:text-lg sm:leading-relaxed md:text-xl">
              Informe o perfil do imóvel que você procura e receba opções alinhadas, com apoio direto da equipe Busca Imóveis 013 e
              corretores parceiros.
            </p>

            <div className="flex w-full min-w-0 justify-center">
              <button type="button" onClick={scrollToForm} className={ctaButtonClass}>
                Quero encontrar meu imóvel
                <ArrowRight className="h-5 w-5 shrink-0" aria-hidden />
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Como funciona */}
      <section className="relative border-t border-white/5 bg-[#0A2238] py-12 sm:py-16 md:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-5 md:px-6">
          <h2 className="mb-4 text-center font-serif text-[22px] font-bold leading-snug text-white text-balance sm:text-[24px] md:text-[26px] lg:text-[28px]">
            Como funciona
          </h2>
          <p className="mx-auto mb-10 max-w-2xl text-center text-base leading-relaxed text-white/70 text-pretty sm:mb-12 sm:text-[15px] md:mb-14 md:text-lg">
            Um processo consultivo em três etapas, com análise do seu perfil e busca direcionada com apoio humano.
          </p>
          <div className="grid grid-cols-1 gap-5 sm:gap-6 md:grid-cols-3 md:gap-7 md:items-stretch">
            {steps.map((step, i) => {
              const Icon = step.icon;
              return (
                <motion.article
                  key={step.title}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.08, duration: 0.4 }}
                  className={cardStepClass}
                >
                  <p className="mb-3 text-[10px] font-medium uppercase tracking-[0.12em] text-white/45 sm:text-[11px] sm:tracking-[0.18em]">
                    Passo {i + 1}
                  </p>
                  <CardIcon icon={Icon} />
                  <div
                    className="mb-4 h-px w-12 max-w-full shrink-0 bg-gradient-to-r from-accent/50 to-transparent"
                    aria-hidden
                  />
                  <h3 className="mb-3 text-base font-semibold leading-snug text-white text-pretty sm:text-lg">
                    {step.title}
                  </h3>
                  <p className="min-w-0 max-w-full text-sm leading-7 text-white/72 break-words sm:max-w-[28rem] md:text-[15px]">
                    {step.body}
                  </p>
                </motion.article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Formulário */}
      <section
        id="secao-busca"
        className="relative scroll-mt-24 border-t border-white/10 bg-[#0A2238] py-10 sm:py-12 md:py-16"
      >
        <div className="mx-auto flex w-full min-w-0 max-w-3xl flex-col items-center px-4 md:px-6">
          {success ? (
            <div
              className="mx-auto w-full max-w-xl rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-10 text-center shadow-xl shadow-black/30 backdrop-blur-md sm:px-6 md:px-8 md:py-12"
              role="status"
            >
              <h2 className="mb-4 font-serif text-xl font-semibold leading-snug text-white text-balance sm:text-2xl">
                Solicitação recebida com sucesso
              </h2>
              <p className="mb-8 text-sm leading-relaxed text-white/70 sm:text-base">
                Já estamos analisando seu perfil e em breve você receberá opções alinhadas ao que procura.
              </p>
              <div className="flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center sm:justify-center">
                <a
                  href={getSiteWhatsAppHref()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center rounded-xl bg-accent px-6 py-3 text-center text-[15px] font-medium text-primary shadow-lg transition hover:brightness-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
                >
                  Falar no WhatsApp
                </a>
                <button
                  type="button"
                  onClick={resetNovaSolicitacao}
                  className="inline-flex items-center justify-center rounded-xl border border-white/20 px-6 py-3 text-[15px] font-medium text-white transition hover:bg-white/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/20"
                >
                  Nova busca
                </button>
              </div>
            </div>
          ) : loading ? (
            <div
              className="w-full rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-10 text-center shadow-2xl shadow-black/40 backdrop-blur-md sm:px-6 md:py-12"
              role="status"
              aria-live="polite"
            >
              <p className="text-base text-white/80 sm:text-lg">Enviando sua solicitação...</p>
            </div>
          ) : (
            <div className="flex w-full flex-col gap-5 rounded-2xl border border-white/10 bg-white/5 p-4 shadow-2xl shadow-black/50 backdrop-blur-lg sm:p-5 md:gap-8 md:p-8 lg:p-10">
              <div className="text-center sm:text-left">
                <h2 className="mb-3 font-serif text-xl font-bold leading-snug text-white text-balance sm:text-2xl md:mb-4 md:text-3xl">
                  Solicite sua busca personalizada
                </h2>
                <p className="text-sm leading-relaxed text-white/70 sm:text-base">
                  Preencha os dados abaixo. Nossa equipe entrará em contato pelo WhatsApp informado.
                </p>
              </div>

              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-400/40 bg-red-950/50 px-4 py-3 text-left text-sm text-red-100"
                >
                  {error}
                </div>
              )}

              <form id="form-busca" onSubmit={handleSubmit} className="min-w-0 space-y-4 md:space-y-6">
              <div className="min-w-0">
                <label htmlFor="nome" className="mb-1.5 block text-sm font-medium text-white/80">
                  Nome completo <span className="text-red-400">*</span>
                </label>
                <input
                  id="nome"
                  type="text"
                  autoComplete="name"
                  value={form.nome}
                  onChange={(e) => setForm((f) => ({ ...f, nome: e.target.value }))}
                  className={fieldClass}
                  placeholder="Seu nome"
                />
              </div>

              <div className="min-w-0">
                <label htmlFor="whatsapp" className="mb-1.5 block text-sm font-medium text-white/80">
                  WhatsApp <span className="text-red-400">*</span>
                </label>
                <input
                  id="whatsapp"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  value={form.whatsapp}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, whatsapp: formatWhatsAppBR(e.target.value) }))
                  }
                  className={fieldClass}
                  placeholder="(11) 99999-9999"
                />
              </div>

              <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 md:gap-6">
                <div className="min-w-0">
                  <label htmlFor="cidade" className="mb-1.5 block text-sm font-medium text-white/80">
                    Cidade <span className="text-red-400">*</span>
                  </label>
                  <select
                    id="cidade"
                    value={form.cidade}
                    onChange={(e) => setForm((f) => ({ ...f, cidade: e.target.value }))}
                    className={fieldClass}
                  >
                    <option value="">Selecione</option>
                    {CIDADES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="min-w-0">
                  <label htmlFor="tipoImovel" className="mb-1.5 block text-sm font-medium text-white/80">
                    Tipo de imóvel <span className="text-red-400">*</span>
                  </label>
                  <select
                    id="tipoImovel"
                    value={form.tipoImovel}
                    onChange={(e) => setForm((f) => ({ ...f, tipoImovel: e.target.value }))}
                    className={fieldClass}
                  >
                    <option value="">Selecione</option>
                    {TIPOS_IMOVEL.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 md:gap-6">
                <div className="min-w-0">
                  <label htmlFor="faixaValor" className="mb-1.5 block text-sm font-medium text-white/80">
                    Faixa de valor <span className="text-red-400">*</span>
                  </label>
                  <select
                    id="faixaValor"
                    value={form.faixaValor}
                    onChange={(e) => setForm((f) => ({ ...f, faixaValor: e.target.value }))}
                    className={fieldClass}
                  >
                    <option value="">Selecione</option>
                    {FAIXAS_VALOR.map((f) => (
                      <option key={f} value={f}>
                        {f}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="min-w-0">
                  <label htmlFor="finalidade" className="mb-1.5 block text-sm font-medium text-white/80">
                    Finalidade <span className="text-red-400">*</span>
                  </label>
                  <select
                    id="finalidade"
                    value={form.finalidade}
                    onChange={(e) => setForm((f) => ({ ...f, finalidade: e.target.value }))}
                    className={fieldClass}
                  >
                    <option value="">Selecione</option>
                    {FINALIDADES.map((f) => (
                      <option key={f} value={f}>
                        {f}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="min-w-0">
                <label htmlFor="prazo" className="mb-1.5 block text-sm font-medium text-white/80">
                  Prazo <span className="text-red-400">*</span>
                </label>
                <select
                  id="prazo"
                  value={form.prazo}
                  onChange={(e) => setForm((f) => ({ ...f, prazo: e.target.value }))}
                  className={fieldClass}
                >
                  <option value="">Selecione</option>
                  {PRAZOS.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>

              <div className="min-w-0">
                <label htmlFor="observacoes" className="mb-1.5 block text-sm font-medium text-white/80">
                  Observações
                </label>
                <textarea
                  id="observacoes"
                  rows={4}
                  value={form.observacoes}
                  onChange={(e) => setForm((f) => ({ ...f, observacoes: e.target.value }))}
                  className={`${fieldClass} resize-y min-h-[120px]`}
                  placeholder="Detalhes adicionais sobre o que você procura (opcional)"
                />
              </div>

              <div className="flex w-full min-w-0 justify-center pt-0 md:pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex w-full max-w-md items-center justify-center gap-2 rounded-lg bg-accent px-5 py-3.5 text-center text-[15px] font-semibold text-primary shadow-lg transition-all duration-300 hover:brightness-110 hover:scale-[1.02] focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/50 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A2238] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:scale-100 disabled:hover:brightness-100 sm:min-w-[280px] sm:px-6 sm:text-base"
                >
                  <Send className="h-5 w-5 shrink-0" aria-hidden />
                  Solicitar busca personalizada
                </button>
              </div>
            </form>
            </div>
          )}
        </div>
      </section>

      {/* Diferenciais */}
      <section className="relative border-t border-white/5 bg-[#0B253F] py-12 sm:py-16 md:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-5 md:px-6">
          <h2 className="mb-4 text-center font-serif text-[22px] font-bold leading-snug text-white text-balance sm:text-[24px] md:text-[26px] lg:text-[28px]">
            Por que busca personalizada?
          </h2>
          <p className="mx-auto mb-10 max-w-xl text-center text-sm leading-relaxed text-white/50 text-pretty sm:mb-12">
            Benefícios pensados para quem busca clareza e resultado.
          </p>
          <ul className="mx-auto grid max-w-4xl grid-cols-1 gap-5 md:grid-cols-2 md:gap-6 md:items-stretch">
            {diferenciais.map((item, i) => (
              <motion.li
                key={item.title}
                initial={{ opacity: 0, x: -8 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                className={cardDiferencialClass}
              >
                <CardIcon icon={item.icon} />
                <h3 className="text-base font-semibold leading-snug text-white text-pretty sm:text-lg">{item.title}</h3>
                <p className="mt-2 min-w-0 text-sm leading-7 text-white/72 break-words md:text-[15px]">{item.hint}</p>
              </motion.li>
            ))}
          </ul>
        </div>
      </section>

      {/* CTA final */}
      <section className="relative border-t border-white/5 bg-gradient-to-b from-primary via-primary/95 to-primary/90 py-12 sm:py-16 md:py-20">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-5 md:px-6">
          <h2 className="mb-8 font-serif text-xl font-bold leading-snug text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.35)] text-balance sm:text-2xl md:text-3xl">
            Prefere uma busca mais direta, com opções alinhadas ao que você realmente procura?
          </h2>
          <div className="flex w-full min-w-0 justify-center">
            <button type="button" onClick={scrollToForm} className={ctaButtonClass}>
              Solicitar busca personalizada
              <ArrowRight className="h-5 w-5 shrink-0" aria-hidden />
            </button>
          </div>
        </div>
      </section>

      <Link
        href="/"
        className="fixed bottom-16 left-4 z-50 rounded-md p-1.5 text-white/55 transition-colors hover:text-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/45 focus-visible:ring-offset-2 focus-visible:ring-offset-[#061525]"
        aria-label="Voltar à página inicial"
      >
        <ArrowLeft className="h-4 w-4" strokeWidth={2} aria-hidden />
      </Link>
    </div>
  );
}

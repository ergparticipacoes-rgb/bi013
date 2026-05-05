// app/(site)/imoveis/[id]/PropertyDetailContent.tsx
"use client";

import { Imovel } from "@/data/imoveis-demo-expanded";
import PropertyGallery from "../components/PropertyGallery";
import Recomendados from "../components/Recomendados";
import ShareMenuPopover from "../components/ShareMenuPopover";
import {
  ArrowLeft,
  MapPin,
  ArrowUp,
  Share2,
  Bed,
  Bath,
  Car,
  Ruler,
  Home,
  type LucideIcon,
} from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { trackImovelView } from "@/lib/recommendationEngine";
import { trackView, trackClick } from "@/lib/dataLayerNeural";
import { getUserProfile, updateLastVisit } from "@/lib/userProfile";
import { imovelListingHrefForCidadeNome } from "@/lib/seo/imoveis-local-cidades";
import { CARACTERISTICAS_LABEL_BY_VALUE } from "@/lib/property-caracteristicas";

interface PropertyDetailContentProps {
  imovel: Imovel;
}

function getSiteBaseUrl(): string {
  const raw = (
    process.env.NEXT_PUBLIC_BASE_URL ||
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.NEXT_PUBLIC_APP_URL ||
    ""
  ).trim();
  return raw.replace(/\/$/, "");
}

function getImovelPublicPath(imovel: Imovel): string {
  const seg = imovel.slug?.trim() || String(imovel.id);
  return `/imoveis/${encodeURIComponent(seg)}`;
}

function getImovelListingAbsoluteUrl(imovel: Imovel): string {
  const base = getSiteBaseUrl();
  const path = getImovelPublicPath(imovel);
  if (typeof window !== "undefined" && !base) {
    return `${window.location.origin}${path}`;
  }
  return base ? `${base}${path}` : path;
}

function buildWaInteresse(imovel: Imovel, listingUrl: string): string {
  const b = (imovel.bairro || "").trim();
  const loc = b ? `${imovel.cidade} (${b})` : imovel.cidade;
  return `Olá, tenho interesse no imóvel "${imovel.titulo}" em ${loc} que vi no Busca Imóveis 013. Pode me passar mais informações?

${listingUrl}`.trim();
}

function buildWaAnunciante(imovel: Imovel, listingUrl: string): string {
  const b = (imovel.bairro || "").trim();
  const loc = b ? `${imovel.cidade} (${b})` : imovel.cidade;
  return `Olá, gostaria de falar com o anunciante sobre o imóvel "${imovel.titulo}" em ${loc} na Busca Imóveis 013.

${listingUrl}`.trim();
}

function buildWhatsappHref(digits: string, body: string): string {
  return `https://wa.me/${digits}?text=${encodeURIComponent(body)}`;
}

/** WhatsApp institucional Busca Imóveis 013 — simulação de financiamento (não confundir com contato do anunciante). */
const BI013_FINANCIAMENTO_WHATSAPP = "5513982259477";

function buildWaFinanciamento(imovel: Imovel, listingUrl: string): string {
  const b = (imovel.bairro || "").trim();
  const loc = b ? `${imovel.cidade} — ${b}` : imovel.cidade;
  return `Olá, vi este imóvel no Busca Imóveis 013 e gostaria de simular financiamento para ele: ${listingUrl}

Imóvel: ${imovel.titulo}
Local: ${loc}
Valor: ${imovel.preco}`.trim();
}

/** Rollback: `false` restaura o card anterior (âmbar + CTA azul centralizado). */
const PREMIUM_FINANCE_CARD = true;

function resolveWhatsappDigits(imovel: Imovel, fallbackDigits: string): string {
  const raw =
    imovel.contato?.whatsapp?.trim() ||
    imovel.contato?.telefone?.trim() ||
    "";
  let d = raw.replace(/\D/g, "");
  if (d.length >= 10 && d.length <= 11 && !d.startsWith("55")) {
    d = `55${d}`;
  }
  if (d.length >= 12) return d;
  return fallbackDigits;
}

export default function PropertyDetailContent({ imovel }: PropertyDetailContentProps) {
  const badgeColors = {
    venda: "bg-green-600",
    locacao: "bg-blue-600",
    temporada: "bg-amber-600",
  };

  const badgeText = {
    venda: "Venda",
    locacao: "Aluguel",
    temporada: "Temporada",
  };

  const fallbackDigits =
    (process.env.NEXT_PUBLIC_SITE_WHATSAPP_FALLBACK || "5513982259477").replace(/\D/g, "") ||
    "5513982259477";
  const listingUrlStatic = getImovelListingAbsoluteUrl(imovel);
  const [pageUrl, setPageUrl] = useState(listingUrlStatic);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [leadModalOpen, setLeadModalOpen] = useState(false);
  const [leadMode, setLeadMode] = useState<"interesse" | "anunciante">("interesse");
  const [leadNome, setLeadNome] = useState("");
  const [leadWhatsapp, setLeadWhatsapp] = useState("");
  const [leadError, setLeadError] = useState<string | null>(null);
  const [leadSubmitting, setLeadSubmitting] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setPageUrl(window.location.href);
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const status = (params.get("status") || "").toLowerCase();
    const action = (params.get("action") || "").toLowerCase();
    const success = params.get("success");

    let message: string | null = null;
    if (status === "published" || action === "created") {
      message = "Imóvel publicado com sucesso";
    } else if (status === "updated" || action === "updated") {
      message = "Imóvel atualizado com sucesso";
    } else if (success === "1") {
      message = "Ação concluída com sucesso";
    }

    if (!message) return;
    setToastMessage(message);
    const timeout = window.setTimeout(() => setToastMessage(null), 3800);

    const cleaned = new URL(window.location.href);
    cleaned.searchParams.delete("status");
    cleaned.searchParams.delete("action");
    cleaned.searchParams.delete("success");
    window.history.replaceState({}, "", `${cleaned.pathname}${cleaned.search}${cleaned.hash}`);

    return () => window.clearTimeout(timeout);
  }, []);

  const whatsappDigits = resolveWhatsappDigits(imovel, fallbackDigits);
  const waInteresseUrl = buildWhatsappHref(whatsappDigits, buildWaInteresse(imovel, pageUrl));
  const waAnuncianteUrl = buildWhatsappHref(whatsappDigits, buildWaAnunciante(imovel, pageUrl));
  const waFinanciamentoUrl = buildWhatsappHref(
    BI013_FINANCIAMENTO_WHATSAPP,
    buildWaFinanciamento(imovel, pageUrl)
  );

  const ownerProfileIdRaw = (imovel.ownerUserId || imovel.contato?.userId || "").trim();
  const ownerProfileId = /^[0-9a-fA-F]{24}$/.test(ownerProfileIdRaw) ? ownerProfileIdRaw : null;
  const leadOwnerId = ownerProfileIdRaw;

  const sharePopoverAnchorRef = useRef<HTMLElement | null>(null);
  const [shareOpen, setShareOpen] = useState(false);
  const shareTitle = imovel.titulo;
  const shareTextShort = `Confira este imóvel na Busca Imóveis 013: ${imovel.titulo}`;

  const handleCompartilhar = async (anchorEl: HTMLButtonElement) => {
    sharePopoverAnchorRef.current = anchorEl;
    const url = typeof window !== "undefined" ? window.location.href : pageUrl;
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: shareTitle,
          text: shareTextShort,
          url,
        });
        trackClick(imovel.id, imovel.cidade, imovel.tipo, "share_native");
        return;
      } catch (e) {
        if ((e as Error).name === "AbortError") return;
      }
    }
    setShareOpen(true);
  };

  const timeOnPageRef = useRef(0);

  useEffect(() => {
    updateLastVisit();
    trackImovelView(imovel);
    getUserProfile();

    const startTime = Date.now();
    const interval = setInterval(() => {
      const elapsed = Math.floor((Date.now() - startTime) / 1000);
      timeOnPageRef.current = elapsed;
      trackView(imovel.id, imovel.cidade, imovel.tipo, elapsed);
    }, 5000);

    return () => {
      clearInterval(interval);
      trackView(imovel.id, imovel.cidade, imovel.tipo, timeOnPageRef.current);
    };
  }, [imovel]);

  useEffect(() => {
    const jsonLd = {
      "@context": "https://schema.org",
      "@type": "RealEstateListing",
      name: imovel.titulo,
      description: imovel.descricao,
      address: {
        "@type": "PostalAddress",
        addressLocality: imovel.cidade,
        addressRegion: "SP",
        addressCountry: "BR",
      },
      numberOfRooms: imovel.dormitorios,
      numberOfBathroomsTotal: imovel.banheiros,
      floorSize: {
        "@type": "QuantitativeValue",
        value: imovel.area,
        unitCode: "MTK",
      },
      offers: {
        "@type": "Offer",
        price: imovel.preco.replace(/[^\d,]/g, "").replace(",", "."),
        priceCurrency: "BRL",
      },
      category:
        imovel.tipo_negocio === "venda" ? "ForSale" : imovel.tipo_negocio === "locacao" ? "ForRent" : "ForRent",
    };

    const script = document.createElement("script");
    script.type = "application/ld+json";
    script.text = JSON.stringify(jsonLd);
    document.head.appendChild(script);

    return () => {
      script.remove();
    };
  }, [imovel]);

  const [showBackToTop, setShowBackToTop] = useState(false);

  useEffect(() => {
    const handleScroll = () => setShowBackToTop(window.scrollY > 400);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

  const ctaPrimaryClass =
    "inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-green-600 px-4 py-3.5 text-center text-base font-bold text-white shadow-md transition hover:bg-green-700 active:scale-[0.99]";
  const ctaSecondaryClass =
    "inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border-2 border-[#25D366] bg-white px-4 py-3 text-center text-sm font-bold text-[#0a5c36] shadow-sm transition hover:bg-green-50 active:scale-[0.99]";
  const shareBtnClass =
    "inline-flex w-full items-center justify-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-100";

  const localLinha = imovel.bairro ? `${imovel.bairro}, ${imovel.cidade}` : imovel.cidade;
  const nomeExibicao =
    imovel.contato?.nome?.trim() || imovel.user?.name?.trim() || "Anunciante";
  const renderCharacteristicValue = (value: string | number): string => {
    const numeric = typeof value === "number" ? value : Number(value);
    if (!Number.isFinite(numeric) || numeric <= 0) return "-";
    return String(numeric);
  };

  const normalizeLeadPhone = (value: string) => {
    const digits = value.replace(/\D/g, "");
    if (!digits) return "";
    return digits.startsWith("55") ? digits : `55${digits}`;
  };

  const openLeadModal = (mode: "interesse" | "anunciante") => {
    setLeadMode(mode);
    setLeadError(null);
    setLeadModalOpen(true);
  };

  const submitLeadAndContinue = async () => {
    const nome = leadNome.trim();
    const whatsappDigitsLead = normalizeLeadPhone(leadWhatsapp);
    if (nome.length < 2) {
      setLeadError("Informe um nome válido (mínimo 2 caracteres).");
      return;
    }
    if (whatsappDigitsLead.replace(/\D/g, "").length < 10) {
      setLeadError("Informe um WhatsApp válido com DDD.");
      return;
    }
    if (!leadOwnerId) {
      setLeadError("Não foi possível identificar o anunciante deste imóvel.");
      return;
    }

    const message =
      leadMode === "interesse" ? buildWaInteresse(imovel, pageUrl) : buildWaAnunciante(imovel, pageUrl);
    setLeadSubmitting(true);
    setLeadError(null);
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          propertyId: String(imovel.id),
          propertyTitle: imovel.titulo,
          ownerId: leadOwnerId,
          nome,
          whatsapp: whatsappDigitsLead,
          message,
          origem: "detalhe-imovel",
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        setLeadError(typeof data.error === "string" ? data.error : "Não foi possível salvar seu contato.");
        setLeadSubmitting(false);
        return;
      }

      const targetUrl = leadMode === "interesse" ? waInteresseUrl : waAnuncianteUrl;
      setLeadModalOpen(false);
      setToastMessage("Lead registrado com sucesso. Redirecionando para o WhatsApp...");
      window.open(targetUrl, "_blank", "noopener,noreferrer");
    } catch {
      setLeadError("Erro ao salvar lead. Tente novamente.");
    } finally {
      setLeadSubmitting(false);
    }
  };

  const renderConversionBlock = () => (
    <div className="space-y-5">
      <p className="text-3xl font-extrabold leading-tight tracking-tight text-[#0E3A59] md:text-4xl">{imovel.preco}</p>

      <div className="space-y-3">
        <h2 className="text-lg font-bold leading-snug text-gray-900 md:text-xl">{imovel.titulo}</h2>
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold capitalize text-gray-800">
            {imovel.tipo}
          </span>
          <span
            className={`rounded-full px-3 py-1 text-xs font-bold text-white shadow ${badgeColors[imovel.tipo_negocio]}`}
          >
            {badgeText[imovel.tipo_negocio]}
          </span>
        </div>
        <div className="flex items-start gap-2 text-sm text-gray-600">
          <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#0E3A59]" aria-hidden />
          <span>{localLinha}</span>
        </div>
        {ownerProfileId && (
          <Link
            href={`/anunciante/${ownerProfileId}`}
            className="w-full"
          >
            <div className="w-full flex justify-end">
              <span className="md:hidden text-right leading-tight text-sm text-gray-600 hover:text-primary cursor-pointer">
                Ver imóveis
              </span>
              <span className="hidden md:inline text-right leading-tight text-sm text-gray-600 hover:text-primary cursor-pointer">
                Ver imóveis deste <br />
                anunciante
              </span>
            </div>
          </Link>
        )}
      </div>

      <div className="mt-2">
        <p className="text-xs text-gray-500">Publicado por</p>
        <p className="text-sm font-semibold text-gray-900">{nomeExibicao}</p>
      </div>

      <div className="flex flex-col gap-3 pt-1">
        <button
          type="button"
          className={ctaPrimaryClass}
          onClick={() => {
            trackClick(imovel.id, imovel.cidade, imovel.tipo, "whatsapp_interesse");
            openLeadModal("interesse");
          }}
        >
          <FaWhatsapp className="h-5 w-5 shrink-0" aria-hidden />
          Tenho interesse neste imóvel
        </button>
        <button
          type="button"
          className={ctaSecondaryClass}
          onClick={() => {
            trackClick(imovel.id, imovel.cidade, imovel.tipo, "whatsapp_anunciante");
            openLeadModal("anunciante");
          }}
        >
          <FaWhatsapp className="h-5 w-5 shrink-0" aria-hidden />
          Falar com o anunciante
        </button>
      </div>

      <div className="mt-8 border-t border-gray-100 pt-6">
        <button
          type="button"
          className={shareBtnClass}
          onClick={(e) => void handleCompartilhar(e.currentTarget)}
          aria-expanded={shareOpen}
          aria-haspopup="true"
        >
          <Share2 className="h-4 w-4 shrink-0" aria-hidden />
          Compartilhar
        </button>
      </div>
    </div>
  );

  const charItems: { Icon: LucideIcon; value: string | number; label: string }[] = [
    { Icon: Bed, value: imovel.dormitorios, label: "Quartos" },
    { Icon: Bath, value: imovel.banheiros, label: "Banheiros" },
    { Icon: Car, value: imovel.vagas, label: "Vagas" },
    { Icon: Ruler, value: imovel.area, label: "Área (m²)" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white pb-10">
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="fixed right-4 top-4 z-[70] max-w-sm rounded-xl border border-emerald-200 bg-white px-4 py-3 shadow-xl"
            role="status"
            aria-live="polite"
          >
            <p className="text-sm font-semibold text-emerald-700">{toastMessage}</p>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showBackToTop && (
          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            onClick={scrollToTop}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="fixed bottom-6 right-4 z-[55] flex items-center justify-center rounded-full bg-[#0E3A59] p-3.5 text-white shadow-xl lg:bottom-8"
            aria-label="Voltar ao topo"
            type="button"
          >
            <ArrowUp className="h-5 w-5" />
          </motion.button>
        )}
      </AnimatePresence>

      <div className="border-b border-gray-100 bg-white/90 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-2 px-4 py-3 text-sm text-gray-600 sm:px-6">
          <Link
            href="/imoveis"
            className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg text-[#0E3A59] hover:bg-gray-100 lg:hidden"
            aria-label="Voltar para imóveis"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <Link href="/" className="font-medium hover:text-[#0E3A59]">
            Início
          </Link>
          <span className="text-gray-300">/</span>
          <Link href="/imoveis" className="font-medium hover:text-[#0E3A59]">
            Imóveis
          </Link>
          <span className="text-gray-300">/</span>
          <Link href={imovelListingHrefForCidadeNome(imovel.cidade)} className="font-medium hover:text-[#0E3A59]">
            {imovel.cidade}
          </Link>
        </div>
      </div>

      <div className="mx-auto hidden max-w-7xl px-6 py-4 lg:block">
        <Link href="/imoveis" className="inline-flex items-center gap-2 font-medium text-gray-600 hover:text-[#0E3A59]">
          <ArrowLeft className="h-5 w-5" />
          Voltar para listagem
        </Link>
      </div>

      <main className="mx-auto max-w-7xl px-4 pb-12 pt-6 sm:px-6">
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(280px,360px)] lg:gap-10">
          <div className="flex min-w-0 flex-col gap-8">
            <PropertyGallery
              imagens={imovel.imagens}
              titulo={imovel.titulo}
              capa={imovel.capa}
              externalVideoUrl={imovel.externalVideoUrl}
              imagensInternas={imovel.imagensInternas}
              isDemo={imovel.isDemo}
            />

            <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm lg:hidden">
              {renderConversionBlock()}
            </section>

            <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
              <h2 className="mb-3 text-xl font-bold text-gray-900">Sobre o imóvel</h2>
              <p className="whitespace-pre-line leading-relaxed text-gray-700">{imovel.descricao}</p>
            </section>

            <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
              <h2 className="mb-4 text-xl font-bold text-gray-900">Características</h2>
              <div className="grid grid-cols-2 justify-items-center gap-3 sm:grid-cols-4">
                {charItems.map(({ Icon, value, label }) => (
                  <div
                    key={label}
                    className="flex w-full flex-col items-center rounded-xl border border-gray-200/90 bg-gray-50/80 px-3 py-5 text-center shadow-sm"
                  >
                    <Icon
                      className="mb-2 h-8 w-8 shrink-0 text-[#0E3A59]"
                      strokeWidth={1.65}
                      aria-hidden
                    />
                    <span className="text-2xl font-bold tabular-nums text-gray-900">
                      {renderCharacteristicValue(value)}
                    </span>
                    <span className="mt-1 text-[11px] font-semibold uppercase tracking-wide text-gray-500">
                      {label}
                    </span>
                  </div>
                ))}
              </div>
            </section>

            {(imovel.caracteristicas ?? []).length > 0 && (
              <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                <h2 className="mb-4 text-xl font-bold text-gray-900">Diferenciais do imóvel</h2>
                <div className="flex flex-wrap gap-2.5">
                  {(imovel.caracteristicas ?? []).map((slug) => (
                    <span
                      key={slug}
                      className="inline-flex items-center rounded-full bg-slate-100 px-3 py-1.5 text-sm font-medium text-slate-700"
                    >
                      🏷️ {CARACTERISTICAS_LABEL_BY_VALUE[slug] ?? slug.replace(/_/g, " ")}
                    </span>
                  ))}
                </div>
              </section>
            )}

            {PREMIUM_FINANCE_CARD ? (
              <section
                className="rounded-2xl border border-[#E8C96A] bg-gradient-to-r from-[#F9FAFB] to-[#FFF8E1] p-6 shadow-md transition-shadow hover:shadow-lg md:p-8"
                aria-labelledby="financiamento-imobiliario-heading"
              >
                <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
                  <div className="flex min-w-0 flex-1 gap-4 md:gap-5">
                    <div
                      className="flex shrink-0 items-center justify-center rounded-xl bg-white p-3 text-[#0E3A59] shadow-sm"
                      aria-hidden
                    >
                      <Home className="h-8 w-8 md:h-9 md:w-9" strokeWidth={1.65} />
                    </div>
                    <div className="min-w-0 space-y-2 text-left">
                      <h2
                        id="financiamento-imobiliario-heading"
                        className="text-lg font-bold tracking-tight text-gray-900 md:text-xl"
                      >
                        Financiamento imobiliário
                      </h2>
                      <p className="text-sm leading-relaxed text-gray-700 md:text-[15px]">
                        Quer financiar este imóvel? Faça uma simulação rápida e receba orientação especializada pelo
                        WhatsApp.
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-col items-center gap-3 md:items-end">
                    <a
                      href={waFinanciamentoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex w-full min-w-0 max-w-sm items-center justify-center gap-2 rounded-xl bg-[#E8C96A] px-6 py-3 text-center text-sm font-semibold text-black shadow-md transition hover:scale-[1.02] hover:bg-[#d4b85c] hover:shadow-lg md:w-auto md:min-w-[220px]"
                      onClick={() => trackClick(imovel.id, imovel.cidade, imovel.tipo, "whatsapp_financiamento_bi013")}
                    >
                      <FaWhatsapp className="h-5 w-5 shrink-0 text-[#128C7E]" aria-hidden />
                      Simular financiamento
                    </a>
                    <p className="max-w-xs text-center text-xs text-gray-500 md:text-right">
                      Atendimento com correspondente autorizado
                    </p>
                  </div>
                </div>
              </section>
            ) : (
              /* OLD FINANCE CARD — fallback: defina PREMIUM_FINANCE_CARD = false */
              <section
                className="rounded-2xl border border-amber-200/80 bg-gradient-to-br from-amber-50/95 via-white to-[#faf7f0] p-6 shadow-sm md:p-7"
                aria-labelledby="financiamento-imobiliario-heading"
              >
                <div className="flex gap-4 sm:items-start sm:gap-6">
                  <div
                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-amber-200/70 bg-white/90 text-[#0E3A59] shadow-sm sm:h-[52px] sm:w-[52px]"
                    aria-hidden
                  >
                    <Home className="h-6 w-6 sm:h-[26px] sm:w-[26px]" strokeWidth={1.75} />
                  </div>
                  <div className="min-w-0 flex-1 space-y-2.5 text-left">
                    <h2
                      id="financiamento-imobiliario-heading"
                      className="text-lg font-bold tracking-tight text-gray-900 sm:text-xl"
                    >
                      Financiamento imobiliário
                    </h2>
                    <p className="text-sm leading-relaxed text-gray-700 md:text-[15px] md:leading-relaxed">
                      Quer financiar este imóvel? Faça uma simulação rápida e receba orientação pelo WhatsApp.
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex justify-center md:mt-5">
                  <a
                    href={waFinanciamentoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[50px] w-full max-w-md items-center justify-center gap-2 rounded-xl bg-[#0E3A59] px-5 py-3.5 text-center text-sm font-bold text-white shadow-md transition hover:bg-[#0a2f4a] active:scale-[0.99] sm:min-h-[52px] sm:w-auto sm:min-w-[260px]"
                    onClick={() => trackClick(imovel.id, imovel.cidade, imovel.tipo, "whatsapp_financiamento_bi013")}
                  >
                    <FaWhatsapp className="h-5 w-5 shrink-0" aria-hidden />
                    Simular financiamento
                  </a>
                </div>

                <p className="mx-auto mt-3 max-w-xl text-center text-sm leading-snug text-gray-500">
                  Atendimento realizado por correspondente autorizado, com suporte especializado em financiamento
                  imobiliário.
                </p>
              </section>
            )}

            <Recomendados imovelAtual={imovel} />
          </div>

          <aside className="hidden lg:block">
            <div className="sticky top-24 rounded-2xl border border-gray-200 bg-white p-6 shadow-lg">
              {renderConversionBlock()}
            </div>
          </aside>
        </div>
      </main>

      <ShareMenuPopover
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        anchorRef={sharePopoverAnchorRef}
        shareUrl={pageUrl}
        shareTitle={shareTitle}
        shareText={shareTextShort}
      />
      <AnimatePresence>
        {leadModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[75] flex items-center justify-center bg-black/65 p-4"
          >
            <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-2xl md:p-6">
              <h3 className="text-lg font-semibold text-gray-900">
                Para conectar você ao anunciante, informe seu nome e WhatsApp.
              </h3>
              <div className="mt-4 space-y-3">
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">Nome</label>
                  <input
                    type="text"
                    value={leadNome}
                    onChange={(e) => setLeadNome(e.target.value)}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-gray-400 focus:outline-none"
                    placeholder="Seu nome"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">WhatsApp</label>
                  <input
                    type="tel"
                    value={leadWhatsapp}
                    onChange={(e) => setLeadWhatsapp(e.target.value)}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-gray-400 focus:outline-none"
                    placeholder="(13) 99999-9999"
                  />
                </div>
                {leadError ? <p className="text-sm font-medium text-red-600">{leadError}</p> : null}
              </div>
              <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setLeadModalOpen(false)}
                  className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={() => void submitLeadAndContinue()}
                  disabled={leadSubmitting}
                  className="rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-50"
                >
                  {leadSubmitting ? "Salvando..." : "Continuar para o WhatsApp"}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// app/(site)/imoveis/components/PropertyGallery.tsx
"use client";

import { useMemo, useState, useCallback, useRef, useEffect } from "react";
import Image from "next/image";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination, Thumbs, Keyboard } from "swiper/modules";
import type { Swiper as SwiperType } from "swiper";
import { ChevronLeft, ChevronRight, ImageIcon, PlayCircle } from "lucide-react";
import DemoCoverBadge from "./DemoCoverBadge";
import { DEMO_INTERNA_ROOM_ALTS } from "@/lib/demo-image-paths";
import { extractYouTubeId, extractYouTubeVideoId, getYouTubeThumbnail } from "@/lib/youtube";
import { ImageLightboxViewer, type LightboxOriginRect } from "@/components/ImageLightboxViewer";

import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import "swiper/css/thumbs";

const LOCAL_PLACEHOLDER = "/img/capas/capa-1.webp";

export interface PropertyGalleryProps {
  imagens: string[];
  titulo: string;
  capa?: string;
  externalVideoUrl?: string;
  imovelId?: number | string;
  tipo?: string;
  imagensInternas?: string[];
  isDemo?: boolean;
}

function normalizeUrl(u: string): string | null {
  const t = u?.trim();
  if (!t) return null;
  if (t.startsWith("http://") || t.startsWith("https://") || t.startsWith("/")) return t;
  return null;
}

/** Evita segunda “capa” no carrossel (qualquer URL que aponte para `/img/capas/`). */
function isCapasPath(u: string): boolean {
  return u.includes("/img/capas/");
}

/**
 * 1ª slide: sempre `capa` (quando existir).
 * Demais: `imagens` + `imagensInternas`, sem duplicar a capa e sem outras entradas em `/img/capas/`.
 */
function buildGallerySources(
  imagens: string[],
  capa: string | undefined,
  internas: string[] | undefined
): string[] {
  const out: string[] = [];
  const push = (raw: string | null | undefined, allowCapas: boolean) => {
    const u = normalizeUrl(raw || "");
    if (!u || out.includes(u)) return;
    if (!allowCapas && isCapasPath(u)) return;
    out.push(u);
  };

  const capNorm = normalizeUrl(capa || "");
  if (capNorm) {
    push(capNorm, true);
  }

  for (const x of imagens || []) {
    const u = normalizeUrl(x || "");
    if (!u) continue;
    if (capNorm && u === capNorm) continue;
    push(x, false);
  }
  for (const x of internas || []) {
    const u = normalizeUrl(x || "");
    if (!u) continue;
    if (capNorm && u === capNorm) continue;
    push(x, false);
  }

  if (out.length === 0) push(LOCAL_PLACEHOLDER, true);
  return out;
}

function imageUnoptimized(src: string): boolean {
  return src.startsWith("http://") || src.startsWith("https://") || src.startsWith("data:");
}

type MediaItem =
  | { type: "video"; id: string; thumbnail: string }
  | { type: "image"; url: string; imageIndex: number };

export default function PropertyGallery({
  imagens,
  titulo,
  capa,
  externalVideoUrl,
  imagensInternas,
  isDemo,
}: PropertyGalleryProps) {
  const sources = useMemo(
    () => buildGallerySources(imagens, capa, imagensInternas),
    [imagens, capa, imagensInternas]
  );

  /** Chave estável para remount do Swiper quando a lista de URLs muda (evita estado interno obsoleto). */
  const sourcesKey = useMemo(() => sources.join("|"), [sources]);

  const [thumbsSwiper, setThumbsSwiper] = useState<SwiperType | null>(null);
  const mainSwiperRef = useRef<SwiperType | null>(null);
  const [active, setActive] = useState(0);
  const [videoIframeReady, setVideoIframeReady] = useState(false);
  const [lightboxData, setLightboxData] = useState<{
    index: number;
    rect: LightboxOriginRect;
  } | null>(null);
  const [broken, setBroken] = useState<Set<number>>(() => new Set());
  const warnedBrokenSrc = useRef<Set<string>>(new Set());
  const youtubeId = useMemo(() => {
    const raw = (externalVideoUrl || "").trim();
    return extractYouTubeVideoId(raw) || extractYouTubeId(raw);
  }, [externalVideoUrl]);
  const hasVideo = Boolean(youtubeId);
  const cappedSources = useMemo(() => sources.slice(0, 10), [sources]);
  const galleryItems = useMemo<MediaItem[]>(() => {
    const next: MediaItem[] = [];
    if (youtubeId) {
      next.push({
        type: "video",
        id: youtubeId,
        thumbnail: getYouTubeThumbnail(youtubeId),
      });
    }
    next.push(
      ...cappedSources.map((url, imageIndex) => ({
        type: "image" as const,
        url,
        imageIndex,
      }))
    );
    return next;
  }, [youtubeId, cappedSources]);
  const mediaCount = galleryItems.length;
  const videoSlideIndex = useMemo(
    () => galleryItems.findIndex((item) => item.type === "video"),
    [galleryItems]
  );

  const lightboxImages = useMemo(
    () =>
      cappedSources.map((src, i) => (broken.has(i) ? LOCAL_PLACEHOLDER : src)),
    [cappedSources, broken]
  );

  useEffect(() => {
    if (!externalVideoUrl) return;
    if (!youtubeId && process.env.NODE_ENV === "development") {
      console.warn("[PropertyGallery] externalVideoUrl inválido, renderizando apenas imagens:", externalVideoUrl);
    }
  }, [externalVideoUrl, youtubeId]);

  useEffect(() => {
    setBroken(new Set());
    setActive(0);
    setVideoIframeReady(false);
    warnedBrokenSrc.current.clear();
  }, [sourcesKey]);

  useEffect(() => {
    if (videoSlideIndex >= 0 && active === videoSlideIndex) {
      setVideoIframeReady(true);
    }
  }, [active, videoSlideIndex]);

  const markBroken = useCallback(
    (i: number, failedSrc: string) => {
      if (!warnedBrokenSrc.current.has(failedSrc)) {
        warnedBrokenSrc.current.add(failedSrc);
        console.warn(
          `[BI013][PropertyGallery] Imagem não carregou (404 ou bloqueio). URL: ${failedSrc}. Anúncio: "${titulo}". Exibindo placeholder.`
        );
      }
      setBroken((prev) => new Set(prev).add(i));
    },
    [titulo, sources]
  );

  const srcAt = useCallback(
    (i: number) => {
      if (broken.has(i)) return LOCAL_PLACEHOLDER;
      return cappedSources[i] || LOCAL_PLACEHOLDER;
    },
    [cappedSources, broken]
  );

  const single = mediaCount <= 1;

  if (cappedSources.length === 0 && !hasVideo) {
    return (
      <div className="flex h-96 w-full items-center justify-center rounded-2xl bg-gradient-to-br from-gray-100 to-gray-200">
        <div className="text-center">
          <ImageIcon className="mx-auto mb-2 h-12 w-12 text-gray-400" aria-hidden />
          <p className="text-gray-500">Sem imagens para este imóvel</p>
        </div>
      </div>
    );
  }

  const slideAlt = (index: number) => {
    const item = galleryItems[index];
    if (!item) return titulo;
    if (item.type === "video") {
      return `${titulo} — vídeo`;
    }
    const imageIdx = item.imageIndex;
    if (imageIdx === 0) {
      return `${titulo} — capa (litoral / fachada)`;
    }
    if (isDemo && imageIdx > 0 && imageIdx - 1 < DEMO_INTERNA_ROOM_ALTS.length) {
      return `${titulo} — ${DEMO_INTERNA_ROOM_ALTS[imageIdx - 1]}`;
    }
    return `${titulo} — foto ${index + 1} de ${mediaCount}`;
  };

  return (
    <div className="relative w-full">
      <div className="relative w-full aspect-[16/9] overflow-hidden rounded-xl bg-gray-100 shadow-xl">
        {isDemo && (
          <DemoCoverBadge className="pointer-events-none absolute left-4 top-4 z-30" />
        )}
        <Swiper
          key={`main-${sourcesKey}`}
          modules={[Navigation, Pagination, Thumbs, Keyboard]}
          spaceBetween={0}
          slidesPerView={1}
          observer
          observeParents
          touchEventsTarget="container"
          simulateTouch
          navigation={
            single
              ? false
              : {
                  nextEl: ".pg-next",
                  prevEl: ".pg-prev",
                }
          }
          pagination={
            single
              ? false
              : {
                  clickable: true,
                  dynamicBullets: true,
                }
          }
          thumbs={{ swiper: thumbsSwiper && !thumbsSwiper.destroyed ? thumbsSwiper : null }}
          keyboard={{ enabled: true }}
          onSwiper={(swiper) => {
            mainSwiperRef.current = swiper;
          }}
          onSlideChange={(swiper) => setActive(swiper.activeIndex)}
          className="h-full w-full"
        >
          {galleryItems.map((item, index) => (
            <SwiperSlide
              key={item.type === "video" ? `slide-video-${item.id}` : `slide-image-${index}-${item.url}`}
            >
              {item.type === "video" ? (
                active === index && videoIframeReady ? (
                  <div className="relative aspect-[16/9] w-full bg-black">
                    <iframe
                      src={`https://www.youtube.com/embed/${item.id}`}
                      title="Vídeo do imóvel"
                      loading="lazy"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      allowFullScreen
                      className="absolute inset-0 h-full w-full rounded-xl"
                    />
                  </div>
                ) : (
                  <button
                    type="button"
                    className="relative block w-full aspect-[16/9] bg-black"
                    onClick={() => mainSwiperRef.current?.slideTo(index)}
                  >
                    <Image
                      src={item.thumbnail}
                      alt={slideAlt(index)}
                      fill
                      className="object-cover object-center"
                      sizes="(max-width: 768px) 100vw, min(1100px, 96vw)"
                      unoptimized
                      loading="lazy"
                      placeholder="empty"
                    />
                    <div className="absolute inset-0 bg-black/35" />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <PlayCircle className="h-16 w-16 text-white drop-shadow-lg md:h-20 md:w-20" />
                    </div>
                    <span className="absolute left-3 top-3 rounded-md bg-black/65 px-2 py-1 text-xs font-semibold text-white">
                      Vídeo
                    </span>
                  </button>
                )
              ) : (
                <button
                  type="button"
                  className="relative block w-full aspect-[16/9]"
                  onClick={(e) => {
                    const el = e.currentTarget;
                    const r = el.getBoundingClientRect();
                    setLightboxData({
                      index: item.imageIndex,
                      rect: { top: r.top, left: r.left, width: r.width, height: r.height },
                    });
                  }}
                >
                  <Image
                    src={srcAt(item.imageIndex)}
                    alt={slideAlt(index)}
                    fill
                    className="object-cover object-center rounded-xl"
                    sizes="(max-width: 768px) 100vw, min(1100px, 96vw)"
                    priority={item.imageIndex === 0}
                    loading={item.imageIndex === 0 ? "eager" : "lazy"}
                    placeholder="empty"
                    unoptimized={imageUnoptimized(srcAt(item.imageIndex))}
                    onError={() =>
                      markBroken(item.imageIndex, cappedSources[item.imageIndex] || "")
                    }
                  />
                </button>
              )}
            </SwiperSlide>
          ))}
        </Swiper>

        {!single && (
          <>
            <button
              type="button"
              className="pg-prev absolute left-2 top-1/2 z-20 -translate-y-1/2 rounded-full bg-white/95 p-2.5 text-gray-900 shadow-md ring-1 ring-gray-200/80 transition hover:bg-white md:left-4 md:p-3"
              aria-label="Foto anterior"
            >
              <ChevronLeft className="h-6 w-6 md:h-7 md:w-7" aria-hidden />
            </button>
            <button
              type="button"
              className="pg-next absolute right-2 top-1/2 z-20 -translate-y-1/2 rounded-full bg-white/95 p-2.5 text-gray-900 shadow-md ring-1 ring-gray-200/80 transition hover:bg-white md:right-4 md:p-3"
              aria-label="Próxima foto"
            >
              <ChevronRight className="h-6 w-6 md:h-7 md:w-7" aria-hidden />
            </button>
          </>
        )}

        <div className="pointer-events-none absolute bottom-3 left-1/2 z-10 -translate-x-1/2 rounded-full bg-black/55 px-3 py-1 text-xs font-semibold text-white backdrop-blur-sm">
          {active + 1} / {mediaCount}
        </div>
      </div>

      {!single && (
        <div className="mt-4">
          <Swiper
            key={`thumbs-${sourcesKey}`}
            modules={[Thumbs, Keyboard]}
            observer
            observeParents
            onSwiper={setThumbsSwiper}
            spaceBetween={8}
            slidesPerView="auto"
            watchSlidesProgress
            slideToClickedSlide
            breakpoints={{
              640: { spaceBetween: 10 },
            }}
            className="!px-0"
          >
            {galleryItems.map((item, index) => (
              <SwiperSlide
                key={item.type === "video" ? `thumb-video-${item.id}` : `thumb-${index}-${item.url}`}
                style={{ width: 88, cursor: "pointer" }}
              >
                <div
                  className={`relative aspect-[4/3] overflow-hidden rounded-lg border-2 transition ${
                    active === index
                      ? "border-[#0E3A59] ring-2 ring-[#0E3A59]/20"
                      : "border-transparent opacity-80 hover:opacity-100"
                  }`}
                >
                  {item.type === "video" ? (
                    <>
                      <Image
                        src={item.thumbnail}
                        alt=""
                        fill
                        className="object-cover object-center"
                        sizes="88px"
                        unoptimized
                        loading="lazy"
                        placeholder="empty"
                      />
                      <div className="absolute inset-0 bg-black/30" />
                      <div className="absolute inset-0 flex items-center justify-center">
                        <PlayCircle className="h-6 w-6 text-white drop-shadow-md" />
                      </div>
                      <span className="absolute bottom-1 left-1 rounded bg-black/60 px-1 py-0.5 text-[10px] font-semibold text-white">
                        Vídeo
                      </span>
                    </>
                  ) : (
                    <Image
                      src={srcAt(item.imageIndex)}
                      alt=""
                      fill
                      className="object-cover object-center"
                      sizes="88px"
                      loading="lazy"
                      placeholder="empty"
                      unoptimized={imageUnoptimized(srcAt(item.imageIndex))}
                      onError={() =>
                        markBroken(item.imageIndex, cappedSources[item.imageIndex] || "")
                      }
                    />
                  )}
                </div>
              </SwiperSlide>
            ))}
          </Swiper>
        </div>
      )}
      <ImageLightboxViewer
        images={lightboxImages}
        initialIndex={lightboxData?.index ?? 0}
        isOpen={Boolean(lightboxData)}
        originRect={lightboxData?.rect ?? null}
        onClose={() => setLightboxData(null)}
        imageAltBase={titulo}
      />
    </div>
  );
}

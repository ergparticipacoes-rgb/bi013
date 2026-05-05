"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

/** Snapshot da âncora no momento do clique (evita `DOMRect` “vivo” mudar com scroll). */
export type LightboxOriginRect = Readonly<{
  top: number;
  left: number;
  width: number;
  height: number;
}>;

export interface ImageLightboxViewerProps {
  images: string[];
  initialIndex: number;
  isOpen: boolean;
  onClose: () => void;
  originRect?: LightboxOriginRect | null;
  /** Texto alternativo base (ex.: título do imóvel). */
  imageAltBase?: string;
}

const ANIM_MS = 300;
/** Aguarda o fim da transição de saída antes de desmontar. */
const CLOSE_DELAY_MS = 320;

function clampIndex(index: number, length: number): number {
  if (length <= 0) return 0;
  return Math.min(Math.max(0, index), length - 1);
}

function hasValidOrigin(r: LightboxOriginRect | null | undefined): r is LightboxOriginRect {
  return Boolean(r && r.width > 0 && r.height > 0);
}

export function ImageLightboxViewer({
  images,
  initialIndex,
  isOpen,
  onClose,
  originRect,
  imageAltBase = "Imagem",
}: ImageLightboxViewerProps) {
  const [index, setIndex] = useState(0);
  const [animateIn, setAnimateIn] = useState(false);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleClose = useCallback(() => {
    setAnimateIn(false);
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    closeTimerRef.current = setTimeout(() => {
      closeTimerRef.current = null;
      onClose();
    }, CLOSE_DELAY_MS);
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) {
      setAnimateIn(false);
      if (closeTimerRef.current) {
        clearTimeout(closeTimerRef.current);
        closeTimerRef.current = null;
      }
      return;
    }

    setIndex(clampIndex(initialIndex, images.length));

    setAnimateIn(false);
    let raf2 = 0;
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => setAnimateIn(true));
    });

    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
    };
  }, [isOpen, initialIndex, images.length, originRect]);

  const goPrev = useCallback(() => {
    setIndex((i) => Math.max(0, i - 1));
  }, []);

  const goNext = useCallback(() => {
    setIndex((i) => Math.min(images.length - 1, i + 1));
  }, [images.length]);

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        handleClose();
        return;
      }
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        setIndex((i) => Math.max(0, i - 1));
        return;
      }
      if (e.key === "ArrowRight") {
        e.preventDefault();
        setIndex((i) => Math.min(images.length - 1, i + 1));
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen, images.length, handleClose]);

  if (!isOpen || images.length === 0) {
    return null;
  }

  const current = images[index] ?? "";
  const hasNav = images.length > 1;
  const anchor = hasValidOrigin(originRect) ? originRect : null;
  const useAnchor = anchor !== null;

  const initialFrame: CSSProperties = anchor
    ? {
        position: "fixed",
        top: anchor.top,
        left: anchor.left,
        width: anchor.width,
        height: anchor.height,
        transform: "none",
        maxWidth: "none",
        maxHeight: "none",
      }
    : {
        position: "fixed",
        top: "50%",
        left: "50%",
        width: "min(90vw, 100%)",
        height: "min(90vh, 100%)",
        transform: "translate(-50%, -50%)",
        maxWidth: "90vw",
        maxHeight: "90vh",
      };

  const finalFrame: CSSProperties = {
    position: "fixed",
    top: "50%",
    left: "50%",
    transform: "translate(-50%, -50%)",
    width: "min(90vw, 100%)",
    height: "min(90vh, 100%)",
    maxWidth: "90vw",
    maxHeight: "90vh",
  };

  const frameStyle: CSSProperties = {
    ...(useAnchor ? (animateIn ? finalFrame : initialFrame) : finalFrame),
    transition: useAnchor ? `all ${ANIM_MS}ms ease` : undefined,
    zIndex: 10000,
  };

  const imgClassName = animateIn || !useAnchor ? "h-full w-full object-contain" : "h-full w-full object-cover";

  return (
    <div className="fixed inset-0 z-[9999]" role="presentation">
      <div
        aria-hidden
        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
        style={{
          opacity: animateIn ? 1 : 0,
          transition: `opacity ${ANIM_MS}ms ease`,
        }}
        onClick={handleClose}
      />

      <button
        type="button"
        onClick={handleClose}
        aria-label="Fechar"
        className="absolute right-3 top-3 z-[10001] rounded-full bg-white/90 p-2 text-gray-900 shadow-md ring-1 ring-gray-200/80 transition hover:bg-white md:right-4 md:top-4"
      >
        <X className="h-5 w-5" aria-hidden />
      </button>

      {hasNav && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            goPrev();
          }}
          disabled={index <= 0}
          aria-label="Imagem anterior"
          className="absolute left-4 top-1/2 z-[10001] -translate-y-1/2 rounded-full bg-white/90 p-2.5 text-gray-900 shadow-md ring-1 ring-gray-200/80 transition hover:bg-white disabled:pointer-events-none disabled:opacity-40 md:p-3"
        >
          <ChevronLeft className="h-6 w-6 md:h-7 md:w-7" aria-hidden />
        </button>
      )}

      {hasNav && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            goNext();
          }}
          disabled={index >= images.length - 1}
          aria-label="Próxima imagem"
          className="absolute right-4 top-1/2 z-[10001] -translate-y-1/2 rounded-full bg-white/90 p-2.5 text-gray-900 shadow-md ring-1 ring-gray-200/80 transition hover:bg-white disabled:pointer-events-none disabled:opacity-40 md:p-3"
        >
          <ChevronRight className="h-6 w-6 md:h-7 md:w-7" aria-hidden />
        </button>
      )}

      <div
        role="dialog"
        aria-modal="true"
        aria-label="Visualização de imagens"
        className="pointer-events-none fixed inset-0 flex items-center justify-center"
      >
        <div
          className="overflow-hidden rounded-xl bg-black/20 shadow-2xl ring-1 ring-white/10"
          style={frameStyle}
          onClick={(e) => e.stopPropagation()}
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- URLs dinâmicas; lightbox */}
          <img
            src={current}
            alt={`${imageAltBase} — ${index + 1} de ${images.length}`}
            className={imgClassName}
            draggable={false}
          />
        </div>
      </div>

      <p className="pointer-events-none absolute bottom-4 left-1/2 z-[10001] -translate-x-1/2 text-xs font-medium text-white/90 drop-shadow-md">
        {index + 1} / {images.length}
      </p>
    </div>
  );
}

"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Copy, MessageCircle, Share2 } from "lucide-react";

type ShareMenuPopoverProps = {
  open: boolean;
  onClose: () => void;
  anchorRef: React.RefObject<HTMLElement | null>;
  /** URL canônica da página (detalhe do imóvel). */
  shareUrl: string;
  shareTitle: string;
  /** Linha curta para WhatsApp / compartilhar. */
  shareText: string;
};

/**
 * Menu discreto ao lado do botão "Compartilhar".
 * WhatsApp (link do anúncio), copiar URL, compartilhar nativo (quando existir).
 */
export default function ShareMenuPopover({
  open,
  onClose,
  anchorRef,
  shareUrl,
  shareTitle,
  shareText,
}: ShareMenuPopoverProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState({ top: 0, left: 0 });
  const [copied, setCopied] = useState(false);

  const updatePosition = useCallback(() => {
    const el = anchorRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const panelW = 240;
    let left = rect.left + rect.width / 2 - panelW / 2;
    left = Math.max(8, Math.min(left, window.innerWidth - panelW - 8));
    const top = rect.bottom + 8;
    setPosition({ top, left });
  }, [anchorRef]);

  useLayoutEffect(() => {
    if (open) updatePosition();
  }, [open, updatePosition]);

  useEffect(() => {
    if (!open) return;
    const onScroll = () => updatePosition();
    window.addEventListener("scroll", onScroll, true);
    window.addEventListener("resize", updatePosition);
    return () => {
      window.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("resize", updatePosition);
    };
  }, [open, updatePosition]);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      const t = e.target as Node;
      if (panelRef.current?.contains(t)) return;
      if (anchorRef.current?.contains(t)) return;
      onClose();
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [open, onClose, anchorRef]);

  useLayoutEffect(() => {
    if (!open) return;
    requestAnimationFrame(() => {
      panelRef.current?.querySelector<HTMLButtonElement>("button")?.focus();
    });
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) setCopied(false);
  }, [open]);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  const openWhatsAppShare = () => {
    const body = `${shareText}\n${shareUrl}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(body)}`, "_blank", "noopener,noreferrer");
    onClose();
  };

  const tryNativeShare = async () => {
    if (typeof navigator === "undefined" || !navigator.share) return;
    try {
      await navigator.share({
        title: shareTitle,
        text: shareText,
        url: shareUrl,
      });
      onClose();
    } catch {
      // AbortError = usuário cancelou
    }
  };

  const canNativeShare = typeof navigator !== "undefined" && Boolean(navigator.share);

  if (!open) return null;

  return (
    <div
      ref={panelRef}
      role="menu"
      aria-label="Compartilhar anúncio"
      className="fixed z-[200] w-[240px] rounded-xl border border-gray-200/90 bg-white p-1.5 shadow-xl shadow-black/10"
      style={{ top: position.top, left: position.left }}
    >
      <div className="flex flex-col gap-0.5">
        <button
          type="button"
          role="menuitem"
          onClick={openWhatsAppShare}
          className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2.5 text-left text-sm text-gray-800 hover:bg-gray-50"
        >
          <MessageCircle className="h-4 w-4 shrink-0 text-[#25D366]" aria-hidden />
          WhatsApp
        </button>
        <button
          type="button"
          role="menuitem"
          onClick={copyLink}
          className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2.5 text-left text-sm text-gray-800 hover:bg-gray-50"
        >
          <Copy className="h-4 w-4 shrink-0 text-[#0E3A59]" aria-hidden />
          {copied ? "Link copiado" : "Copiar link"}
        </button>
        {canNativeShare && (
          <button
            type="button"
            role="menuitem"
            onClick={() => void tryNativeShare()}
            className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2.5 text-left text-sm text-gray-800 hover:bg-gray-50"
          >
            <Share2 className="h-4 w-4 shrink-0 text-gray-600" aria-hidden />
            Compartilhar
          </button>
        )}
      </div>
    </div>
  );
}

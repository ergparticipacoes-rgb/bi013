"use client";

import { X } from "lucide-react";

type Props = {
  open: boolean;
  onClose: () => void;
  onContinueSingle: () => void;
  singlePriceLabel: string;
  loadingSingle?: boolean;
};

export default function AnunciarImovelModal({
  open,
  onClose,
  onContinueSingle,
  singlePriceLabel,
  loadingSingle = false,
}: Props) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
      <div
        className="relative w-full max-w-md rounded-2xl border border-gray-100 bg-white p-5 shadow-2xl md:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-700"
          aria-label="Fechar"
        >
          <X className="h-5 w-5" />
        </button>

        <h2 className="mb-2 text-center text-lg font-semibold text-slate-900">Anunciar outro imóvel</h2>
        <p className="mb-6 max-w-sm mx-auto text-center text-sm text-slate-600">
          Adicione mais um imóvel ao seu plano atual.
        </p>

        <div className="mb-4 rounded-xl border border-blue-200 bg-blue-50/40 p-4 text-center transition hover:shadow-md">
          <p className="text-base font-semibold text-slate-900">Anunciar 1 imóvel adicional</p>
          <p className="mb-1 mt-2 text-base font-semibold text-slate-900">{singlePriceLabel}</p>
          <p className="text-xs text-slate-500">Pagamento único • Liberação imediata</p>
        </div>

        <button
          type="button"
          onClick={onContinueSingle}
          disabled={loadingSingle}
          className="w-full mt-2 bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 rounded-lg flex items-center justify-center disabled:opacity-60"
        >
          {loadingSingle ? "Abrindo checkout..." : "Continuar"}
        </button>
      </div>
    </div>
  );
}


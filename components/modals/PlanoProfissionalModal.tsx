"use client";

import { useEffect } from "react";
import { X } from "lucide-react";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export default function PlanoProfissionalModal({ isOpen, onClose, onConfirm }: Props) {
  useEffect(() => {
    if (!isOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={onClose}>
      <div
        className="relative w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute right-4 top-4 text-gray-400 hover:text-gray-600"
          aria-label="Fechar modal"
        >
          <X size={20} />
        </button>

        <h2 className="mb-2 text-xl font-semibold">Plano profissional</h2>
        <p className="mb-6 text-sm text-gray-600">
          Ideal para quem deseja anunciar com frequencia e aumentar a visibilidade dos imoveis.
        </p>

        <div className="mb-6 rounded-xl border p-4">
          <h3 className="mb-1 text-lg font-medium">Plano Start</h3>
          <p className="mb-3 text-sm text-gray-600">Ate 10 imoveis ativos simultaneamente</p>
          <div className="text-2xl font-bold">
            R$ 49,90 <span className="text-sm font-normal text-gray-500">/mes</span>
          </div>
        </div>

        <ul className="mb-6 space-y-2 text-sm text-gray-600">
          <li>✔ Cadastre varios imoveis</li>
          <li>✔ Mais visibilidade nos resultados</li>
          <li>✔ Gestao profissional dos anuncios</li>
        </ul>

        <button
          onClick={onConfirm}
          className="w-full rounded-lg bg-purple-600 py-3 font-medium text-white hover:bg-purple-700"
        >
          Assinar plano profissional
        </button>

        <p className="mt-3 text-center text-xs text-gray-400">Pagamento seguro via Mercado Pago</p>
      </div>
    </div>
  );
}

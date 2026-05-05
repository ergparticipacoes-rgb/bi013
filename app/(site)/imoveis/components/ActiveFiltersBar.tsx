"use client";

import { X } from "lucide-react";
import type { ActiveFilterChip } from "@/lib/imoveis-smart-search";

export type ActiveFiltersBarProps = {
  chips: ActiveFilterChip[];
  onRemove: (chip: ActiveFilterChip) => void;
  onEditarBusca: () => void;
};

export default function ActiveFiltersBar({ chips, onRemove, onEditarBusca }: ActiveFiltersBarProps) {
  if (chips.length === 0) return null;

  return (
    <div
      className="sticky top-0 z-[45] border-b border-gray-200 bg-white px-4 py-3 shadow-sm"
      role="region"
      aria-label="Filtros ativos"
    >
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
          {chips.map((chip) => (
            <span
              key={chip.id}
              className="inline-flex max-w-full items-center gap-1.5 rounded-full bg-gray-100 px-3 py-1 text-sm text-gray-800"
            >
              <span className="truncate">{chip.label}</span>
              <button
                type="button"
                onClick={() => onRemove(chip)}
                className="flex shrink-0 rounded-full p-0.5 text-gray-500 hover:bg-gray-200 hover:text-gray-800"
                aria-label={`Remover filtro ${chip.label}`}
              >
                <X className="h-3.5 w-3.5" aria-hidden />
              </button>
            </span>
          ))}
        </div>
        <button
          type="button"
          onClick={onEditarBusca}
          className="shrink-0 text-sm font-medium text-primary underline decoration-primary/40 underline-offset-2 hover:opacity-90"
        >
          Editar busca
        </button>
      </div>
    </div>
  );
}

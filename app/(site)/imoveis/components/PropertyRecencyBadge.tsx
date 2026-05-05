"use client";

import {
  getPropertyRecencyKind,
  PROPERTY_RECENCY_LABEL_PT,
  parseIsoDate,
  type PropertyRecencyKind,
} from "@/lib/property-recency-label";

const KIND_STYLES: Record<PropertyRecencyKind, string> = {
  novo: "bg-emerald-800/90 text-white ring-1 ring-white/25",
  adicionado_recente: "bg-slate-700/90 text-white ring-1 ring-white/20",
  atualizado_recente: "bg-amber-800/90 text-white ring-1 ring-white/25",
};

interface PropertyRecencyBadgeProps {
  createdAt?: string;
  updatedAt?: string;
  className?: string;
}

/** Etiqueta discreta só quando há datas reais e regras de recência aplicam. */
export default function PropertyRecencyBadge({
  createdAt,
  updatedAt,
  className = "",
}: PropertyRecencyBadgeProps) {
  const created = parseIsoDate(createdAt ?? null);
  const updated = parseIsoDate(updatedAt ?? null);
  const kind = getPropertyRecencyKind(created, updated);
  if (!kind) return null;

  return (
    <span
      className={`pointer-events-none absolute bottom-2 left-2 z-10 max-w-[min(12rem,calc(100%-1rem))] truncate rounded-md px-2 py-1 text-[10px] font-semibold leading-tight shadow-md ${KIND_STYLES[kind]} ${className}`}
    >
      {PROPERTY_RECENCY_LABEL_PT[kind]}
    </span>
  );
}

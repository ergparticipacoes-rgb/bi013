"use client";

/**
 * Selo “Demo” — estilos da pílula; posição via `className` (ex.: `absolute left-4 top-4 z-30`).
 */
export default function DemoCoverBadge({ className = "" }: { className?: string }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-md border border-white/90 bg-[#0a1f2e] px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-white shadow-[0_2px_12px_rgba(0,0,0,0.55)] [text-shadow:0_1px_2px_rgba(0,0,0,0.9)] ${className}`}
      aria-label="Anúncio demonstração"
    >
      Demo
    </span>
  );
}

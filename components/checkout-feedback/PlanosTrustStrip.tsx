import { ShieldCheck } from "lucide-react";

type Variant = "default" | "muted";

export default function PlanosTrustStrip({ variant = "default" }: { variant?: Variant }) {
  if (variant === "muted") {
    return (
      <div className="mx-auto mt-6 flex max-w-2xl flex-wrap justify-center gap-x-4 gap-y-2 text-[11px] sm:text-xs text-white/50">
        <span className="inline-flex items-center gap-1.5">
          <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-white/40" aria-hidden />
          Pagamento seguro
        </span>
        <span className="hidden sm:inline text-white/30" aria-hidden>
          ·
        </span>
        <span>Ativação rápida</span>
        <span className="hidden sm:inline text-white/30" aria-hidden>
          ·
        </span>
        <span>Upgrade simples</span>
      </div>
    );
  }

  return (
    <div className="mx-auto mt-8 flex max-w-3xl flex-wrap justify-center gap-3 text-sm text-white/90">
      <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2">
        <ShieldCheck className="h-4 w-4 text-[#F2D46B]" aria-hidden />
        Pagamento seguro
      </span>
      <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2">
        Ativação rápida após aprovação
      </span>
      <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2">
        Upgrade simples quando precisar
      </span>
    </div>
  );
}

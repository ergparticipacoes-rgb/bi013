import Link from "next/link";
import { FaWhatsapp } from "react-icons/fa";

type Variant = "empty" | "footer";

interface PersonalizedListingLeadCtaProps {
  /** `empty`: destaque após zero resultados · `footer`: discreto ao fim da listagem */
  variant?: Variant;
}

/**
 * Captação de lead para busca personalizada (/busca-personalizada)
 * quando o visitante não encontra o imóvel ideal na listagem.
 */
export default function PersonalizedListingLeadCta({ variant = "footer" }: PersonalizedListingLeadCtaProps) {
  const isEmpty = variant === "empty";

  return (
    <aside
      className={`rounded-2xl border border-gray-200/90 bg-gradient-to-br from-gray-50/95 to-white px-4 py-5 shadow-sm sm:px-6 sm:py-6 ${
        isEmpty ? "mx-auto mt-8 max-w-lg" : "mx-auto mt-10 max-w-3xl"
      }`}
      aria-label="Busca personalizada com a equipe"
    >
      <h2
        className={`font-bold text-gray-900 ${isEmpty ? "text-lg sm:text-xl" : "text-center text-base sm:text-lg"}`}
      >
        Não encontrou o imóvel ideal?
      </h2>
      <p
        className={`mt-2 text-gray-600 leading-relaxed ${isEmpty ? "text-sm sm:text-base" : "text-center text-sm"}`}
      >
        Descreva o que você procura e nossa equipe busca oportunidades compatíveis para você.
      </p>
      <div className={`mt-4 ${isEmpty ? "" : "flex justify-center"}`}>
        <Link
          href="/busca-personalizada"
          className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] px-5 py-3.5 text-center text-sm font-bold text-white shadow-md transition-colors hover:bg-[#1EBE59] sm:w-auto sm:min-w-[240px]"
        >
          <FaWhatsapp className="h-5 w-5 shrink-0" aria-hidden />
          Receber oportunidades no WhatsApp
        </Link>
      </div>
    </aside>
  );
}

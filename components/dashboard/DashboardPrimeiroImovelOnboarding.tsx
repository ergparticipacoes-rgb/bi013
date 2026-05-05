import Link from "next/link";
import type { ReactNode } from "react";
import { PlusCircle } from "lucide-react";

type Variant = "default" | "operador";

interface DashboardPrimeiroImovelOnboardingProps {
  hrefCadastrar: string;
  /** Quando true, não exibe o CTA principal (ex.: limite atingido) */
  cadastroBloqueado?: boolean;
  variant?: Variant;
  /** Aviso acima do título (ex.: plano comercial, operador) */
  topo?: ReactNode;
}

/**
 * Bloco único de onboarding: primeiro imóvel — usado nos painéis particular / pro / operador.
 */
export default function DashboardPrimeiroImovelOnboarding({
  hrefCadastrar,
  cadastroBloqueado = false,
  variant = "default",
  topo,
}: DashboardPrimeiroImovelOnboardingProps) {
  if (cadastroBloqueado) return null;

  const isOperador = variant === "operador";

  return (
    <section
      className="mx-auto max-w-3xl rounded-2xl border border-gray-200 bg-white px-5 py-8 shadow-sm sm:px-8 sm:py-10"
      aria-labelledby="dash-onboarding-primeiro-imovel"
    >
      {topo}
      <h2
        id="dash-onboarding-primeiro-imovel"
        className="text-center text-xl font-bold text-gray-900 sm:text-2xl"
      >
        Publique seu primeiro imóvel em poucos minutos
      </h2>
      <p className="mt-3 text-center text-sm leading-relaxed text-gray-600 sm:text-base">
        Cadastre as principais informações, fotos e contato para começar a receber interessados.
      </p>
      {isOperador && (
        <p className="mt-4 rounded-xl border border-accent-100 bg-accent-50/60 px-4 py-3 text-center text-sm text-gray-700">
          O contato padrão dos anúncios é o <span className="font-semibold text-accent-900">WhatsApp central</span> da
          operação. No cadastro, quando disponível, você pode optar por{" "}
          <span className="font-semibold">contato alternativo</span> do parceiro (modo customizado).
        </p>
      )}
      <div className="mt-8 flex justify-center">
        <Link
          href={hrefCadastrar}
          className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-accent-500 px-6 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-accent-600"
        >
          <PlusCircle className="h-5 w-5 shrink-0" aria-hidden />
          Cadastrar imóvel agora
        </Link>
      </div>
    </section>
  );
}

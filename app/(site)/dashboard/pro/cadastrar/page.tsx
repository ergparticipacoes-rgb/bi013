"use client";

import { Suspense } from "react";
import Link from "next/link";
import CadastrarImovelForm from "@/components/dashboard/CadastrarImovelForm";

export default function ProCadastrarPage() {
  return (
    <Suspense fallback={null}>
      <CadastrarImovelForm
        variant="profissional"
        headerTitle="Novo imóvel"
        headerSubtitle="Preencha as informações para publicar seu anúncio."
        headerAction={
          <Link
            href="/dashboard/pro/imoveis"
            className="inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-800 hover:bg-gray-50"
          >
            Ver meus imóveis
          </Link>
        }
      />
    </Suspense>
  );
}

"use client";

import { Suspense, use } from "react";
import CadastrarImovelForm from "@/components/dashboard/CadastrarImovelForm";

export default function ParticularEditarImovelPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  return (
    <Suspense fallback={null}>
      <CadastrarImovelForm
        variant="particular"
        editPropertyId={id}
        headerTitle="Editar Imóvel"
        headerSubtitle="Atualize as informações do anúncio."
      />
    </Suspense>
  );
}

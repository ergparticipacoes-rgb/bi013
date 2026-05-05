"use client";

import { Suspense } from "react";
import CadastrarImovelForm from "@/components/dashboard/CadastrarImovelForm";

export default function CadastrarImovelPage() {
  return (
    <Suspense fallback={null}>
      <CadastrarImovelForm variant="particular" />
    </Suspense>
  );
}

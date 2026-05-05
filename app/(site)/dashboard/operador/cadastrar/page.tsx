import { Suspense } from "react";
import CadastrarImovelForm from "@/components/dashboard/CadastrarImovelForm";

export default function OperadorCadastrarPage() {
  return (
    <Suspense fallback={null}>
      <CadastrarImovelForm variant="operador_master" />
    </Suspense>
  );
}

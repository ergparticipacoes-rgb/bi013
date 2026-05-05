"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function ProfissionalAnunciarPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/planos");
  }, [router]);

  return (
    <main className="min-h-screen bg-white flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent-600 mx-auto mb-4"></div>
        <p className="text-gray-600">Abrindo planos para profissionais…</p>
      </div>
    </main>
  );
}

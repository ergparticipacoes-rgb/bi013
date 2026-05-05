"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { SESSION_EXPIRED_EVENT } from "@/lib/api-client";

export default function SessionExpiredModal() {
  const [open, setOpen] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const onExpired = () => {
      setOpen(true);
      window.setTimeout(() => setOpen(false), 7000);
    };
    window.addEventListener(SESSION_EXPIRED_EVENT, onExpired);
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, onExpired);
  }, []);

  if (!open) return null;

  return (
    <div className="fixed bottom-4 right-4 z-[100] w-[min(92vw,420px)] rounded-xl border border-amber-200 bg-white p-4 shadow-xl">
      <p className="text-sm font-semibold text-gray-900">Sua sessão expirou.</p>
      <p className="mt-1 text-xs text-gray-600">Faça login novamente para continuar ações importantes.</p>
      <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          Fechar
        </button>
        <button
          type="button"
          onClick={() => router.push("/auth/login")}
          className="rounded-lg bg-primary-900 px-3 py-2 text-sm font-semibold text-white hover:bg-primary-800"
        >
          Fazer login
        </button>
      </div>
    </div>
  );
}


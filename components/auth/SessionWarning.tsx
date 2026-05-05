"use client";

import { useEffect, useState } from "react";
import { apiFetch, SESSION_EXPIRED_EVENT } from "@/lib/api-client";

export default function SessionWarning() {
  const [open, setOpen] = useState(false);
  const [secondsRemaining, setSecondsRemaining] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    const tick = async () => {
      try {
        const res = await apiFetch("/api/auth/session-status", { cache: "no-store", retryOn401: true });
        if (!res.ok) return;
        const data = (await res.json()) as { authenticated?: boolean; secondsRemaining?: number };
        if (cancelled) return;
        if (!data.authenticated) {
          window.dispatchEvent(new CustomEvent(SESSION_EXPIRED_EVENT));
          return;
        }
        const remaining = typeof data.secondsRemaining === "number" ? data.secondsRemaining : null;
        setSecondsRemaining(remaining);
        setOpen(Boolean(remaining !== null && remaining > 0 && remaining <= 120));
      } catch {
        /* noop */
      }
    };

    const interval = window.setInterval(() => {
      void tick();
    }, 30_000);
    void tick();
    return () => {
      cancelled = true;
      window.clearInterval(interval);
    };
  }, []);

  if (!open) return null;

  return (
    <div className="fixed bottom-4 right-4 z-[95] w-[min(92vw,420px)] rounded-xl border border-amber-200 bg-white p-4 shadow-xl">
      <p className="text-sm font-semibold text-gray-900">Você ainda está aí? Sua sessão expira em breve.</p>
      {secondsRemaining !== null ? (
        <p className="mt-1 text-xs text-gray-600">Tempo restante aproximado: {secondsRemaining}s</p>
      ) : null}
      <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={async () => {
            await apiFetch("/api/auth/logout", { method: "POST", retryOn401: false });
            window.dispatchEvent(new CustomEvent(SESSION_EXPIRED_EVENT));
          }}
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          Sair
        </button>
        <button
          type="button"
          onClick={async () => {
            const ok = await apiFetch("/api/auth/refresh", { method: "POST", retryOn401: false });
            if (ok.ok) setOpen(false);
          }}
          className="rounded-lg bg-primary-900 px-3 py-2 text-sm font-semibold text-white hover:bg-primary-800"
        >
          Continuar conectado
        </button>
      </div>
    </div>
  );
}


"use client";

// Arquivo legado mantido apenas como backup temporario.
import { useEffect } from "react";
import { apiFetch } from "@/lib/api-client";

export function useSessionHeartbeat(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return;
    const beat = async () => {
      try {
        // Heartbeat silencioso: evita travar UI por falhas transitórias.
        await apiFetch("/api/auth/session-status", {
          cache: "no-store",
          retryOn401: true,
        });
      } catch {
        /* noop */
      }
    };

    const interval = window.setInterval(() => {
      void beat();
    }, 5 * 60 * 1000);
    void beat();
    return () => {
      window.clearInterval(interval);
    };
  }, [enabled]);
}


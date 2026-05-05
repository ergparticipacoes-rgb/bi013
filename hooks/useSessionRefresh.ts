"use client";

import { useEffect } from "react";

export function useSessionRefresh() {
  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        await fetch("/api/auth/session", {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        });
      } catch (e) {
        if (process.env.NODE_ENV === "development") {
          console.error("Erro ao renovar sessão", e);
        }
      }
    }, 5 * 60 * 1000);

    return () => clearInterval(interval);
  }, []);
}


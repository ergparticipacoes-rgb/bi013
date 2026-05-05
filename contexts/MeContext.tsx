"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { MeResponse } from "@/types/me";

export type MeError = "unauthorized" | "network" | null;

type MeContextValue = {
  user: MeResponse | null;
  loading: boolean;
  error: MeError;
  refetch: () => Promise<void>;
};

const MeContext = createContext<MeContextValue | null>(null);

export function MeProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<MeResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<MeError>(null);

  const refetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/me", { credentials: "include", cache: "no-store" });
      if (res.status === 401) {
        setUser(null);
        setError("unauthorized");
        return;
      }
      const data = (await res.json()) as MeResponse & { error?: string };
      if (!res.ok || !("id" in data)) {
        setUser(null);
        setError("network");
        return;
      }
      setUser(data);
      try {
        if (typeof window !== "undefined" && data.plano) {
          localStorage.setItem("bi013_cache_lastPlan", data.plano);
        }
      } catch {
        /* cache opcional */
      }
    } catch {
      setUser(null);
      setError("network");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refetch();
  }, [refetch]);

  const value = useMemo(
    () => ({ user, loading, error, refetch }),
    [user, loading, error, refetch]
  );

  return <MeContext.Provider value={value}>{children}</MeContext.Provider>;
}

export function useMe(): MeContextValue {
  const ctx = useContext(MeContext);
  if (!ctx) {
    throw new Error("useMe deve ser usado dentro de MeProvider");
  }
  return ctx;
}

/** Para telas fora do DashboardShell (ex.: login) — não lança. */
export function useMeOptional(): MeContextValue | null {
  return useContext(MeContext);
}

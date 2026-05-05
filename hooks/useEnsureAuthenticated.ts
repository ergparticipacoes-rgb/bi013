"use client";

import { useRouter } from "next/navigation";
import { useMeOptional } from "@/contexts/MeContext";

type EnsureAuthOptions = {
  loginRedirect?: string;
  onBlocked?: () => void;
};

export function useEnsureAuthenticated() {
  const me = useMeOptional();
  const router = useRouter();

  return (action: () => void, options: EnsureAuthOptions = {}) => {
    // Fora de provider, mantém comportamento atual para não bloquear telas públicas.
    if (!me) {
      action();
      return;
    }
    if (me.loading || !me.user || me.error) {
      options.onBlocked?.();
      router.push(options.loginRedirect || "/auth/login");
      return;
    }
    action();
  };
}


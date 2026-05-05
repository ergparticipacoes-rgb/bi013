"use client";

import { useCallback, useEffect, useState } from "react";

import { useIdle } from "@/hooks/useIdle";

function isUserInCriticalInteraction(): boolean {
  const active = document.activeElement as HTMLElement | null;
  if (!active) return false;

  const tag = active.tagName?.toLowerCase();
  if (tag === "input" || tag === "textarea" || tag === "select") return true;
  if (active.isContentEditable) return true;

  return false;
}

export function usePwaUpdate() {
  const isIdle = useIdle({ timeoutMs: 45000 });
  const [waitingWorker, setWaitingWorker] = useState<ServiceWorker | null>(null);

  const applyUpdate = useCallback(() => {
    if (!waitingWorker) return;
    waitingWorker.postMessage({ type: "SKIP_WAITING" });
  }, [waitingWorker]);

  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;

    let mounted = true;

    const onControllerChange = () => {
      window.location.reload();
    };

    const bindRegistration = (registration: ServiceWorkerRegistration) => {
      if (!mounted) return;

      if (registration.waiting) {
        setWaitingWorker(registration.waiting);
      }

      registration.addEventListener("updatefound", () => {
        const newWorker = registration.installing;
        if (!newWorker) return;

        newWorker.addEventListener("statechange", () => {
          if (newWorker.state === "installed" && navigator.serviceWorker.controller) {
            setWaitingWorker(newWorker);
          }
        });
      });
    };

    navigator.serviceWorker.getRegistration().then((registration) => {
      if (registration) bindRegistration(registration);
    });

    navigator.serviceWorker.addEventListener("controllerchange", onControllerChange);

    return () => {
      mounted = false;
      navigator.serviceWorker.removeEventListener("controllerchange", onControllerChange);
    };
  }, []);

  useEffect(() => {
    if (!waitingWorker) return;
    if (!isIdle) return;
    if (isUserInCriticalInteraction()) return;
    applyUpdate();
  }, [applyUpdate, isIdle, waitingWorker]);

  return {
    hasUpdate: Boolean(waitingWorker),
    applyUpdate,
  };
}

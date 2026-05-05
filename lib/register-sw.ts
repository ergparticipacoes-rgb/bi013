"use client";

export async function registerServiceWorker() {
  if (typeof window === "undefined") return null;
  if (!("serviceWorker" in navigator)) return null;

  try {
    const registration = await navigator.serviceWorker.register("/sw.js", {
      scope: "/",
    });
    registration.update().catch(() => undefined);
    return registration;
  } catch (error) {
    console.error("Falha ao registrar Service Worker:", error);
    return null;
  }
}

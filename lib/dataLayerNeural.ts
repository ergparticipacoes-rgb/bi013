// lib/dataLayerNeural.ts
// Analytics Neural + Data Layer - v6.2

export interface AnalyticsEvent {
  type: "view" | "click" | "filter" | "search" | "lead" | "share";
  timestamp: number;
  data: {
    imovelId?: number | string;
    cidade?: string;
    tipo?: string;
    filterType?: string;
    filterValue?: string;
    searchTerm?: string;
    page?: string;
    timeOnPage?: number;
    [key: string]: any;
  };
}

// Armazenar eventos localmente
export function trackEvent(event: AnalyticsEvent) {
  if (typeof window === "undefined") return;

  try {
    const stored = localStorage.getItem("analyticsEvents");
    const events: AnalyticsEvent[] = stored ? JSON.parse(stored) : [];

    events.push(event);

    // Manter apenas últimos 100 eventos
    const recent = events.slice(-100);
    localStorage.setItem("analyticsEvents", JSON.stringify(recent));

    // Enviar para API (async, não bloqueia)
    sendToAPI(event).catch(() => {
      // Falha silenciosa, evento já está salvo localmente
    });
  } catch (error) {
    console.error("Erro ao rastrear evento:", error);
  }
}

// Enviar evento para API
async function sendToAPI(event: AnalyticsEvent) {
  try {
    await fetch("/api/analytics", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(event),
    });
  } catch (error) {
    // Falha silenciosa
  }
}

// Helpers específicos
export function trackView(imovelId: number | string, cidade: string, tipo: string, timeOnPage?: number) {
  trackEvent({
    type: "view",
    timestamp: Date.now(),
    data: {
      imovelId,
      cidade,
      tipo,
      timeOnPage,
    },
  });
}

export function trackClick(imovelId: number | string, cidade: string, tipo: string, action: string) {
  trackEvent({
    type: "click",
    timestamp: Date.now(),
    data: {
      imovelId,
      cidade,
      tipo,
      action,
    },
  });
}

export function trackFilter(filterType: string, filterValue: string) {
  trackEvent({
    type: "filter",
    timestamp: Date.now(),
    data: {
      filterType,
      filterValue,
    },
  });
}

export function trackSearch(searchTerm: string) {
  trackEvent({
    type: "search",
    timestamp: Date.now(),
    data: {
      searchTerm,
    },
  });
}

export function trackLead(imovelId: number, canalPreferido: string) {
  trackEvent({
    type: "lead",
    timestamp: Date.now(),
    data: {
      imovelId,
      canalPreferido,
    },
  });
}

// Obter eventos armazenados
export function getStoredEvents(): AnalyticsEvent[] {
  if (typeof window === "undefined") return [];

  try {
    const stored = localStorage.getItem("analyticsEvents");
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    return [];
  }
}

// Limpar eventos antigos (mais de 30 dias)
export function cleanupOldEvents() {
  if (typeof window === "undefined") return;

  try {
    const events = getStoredEvents();
    const thirtyDaysAgo = Date.now() - 30 * 24 * 60 * 60 * 1000;
    const recent = events.filter((e) => e.timestamp > thirtyDaysAgo);
    localStorage.setItem("analyticsEvents", JSON.stringify(recent));
  } catch (error) {
    console.error("Erro ao limpar eventos:", error);
  }
}


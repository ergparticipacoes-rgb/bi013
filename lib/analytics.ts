type EventPayload = {
  name: string;
  data?: Record<string, unknown>;
};

export function trackEvent({ name, data }: EventPayload) {
  if (typeof window === "undefined") return;

  const gtagFn = (window as Window & { gtag?: (...args: unknown[]) => void }).gtag;
  if (typeof gtagFn === "function") {
    gtagFn("event", name, data || {});
  }

  if (process.env.NODE_ENV === "development") {
    console.log("[TRACK EVENT]", name, data);
  }
}


"use client";

import { useEffect, useState } from "react";

interface UseIdleOptions {
  timeoutMs?: number;
}

export function useIdle(options: UseIdleOptions = {}) {
  const { timeoutMs = 45000 } = options;
  const [isIdle, setIsIdle] = useState(false);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | null = null;

    const markActive = () => {
      setIsIdle(false);
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => setIsIdle(true), timeoutMs);
    };

    const events: Array<keyof WindowEventMap> = [
      "mousemove",
      "mousedown",
      "keydown",
      "scroll",
      "touchstart",
      "wheel",
    ];

    events.forEach((eventName) => {
      window.addEventListener(eventName, markActive, { passive: true });
    });

    markActive();

    return () => {
      if (timer) clearTimeout(timer);
      events.forEach((eventName) => {
        window.removeEventListener(eventName, markActive);
      });
    };
  }, [timeoutMs]);

  return isIdle;
}

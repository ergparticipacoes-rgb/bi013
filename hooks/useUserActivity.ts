"use client";

import { useEffect, useRef } from "react";

export function useUserActivity() {
  const lastActivity = useRef(Date.now());

  useEffect(() => {
    const update = () => {
      lastActivity.current = Date.now();
    };

    window.addEventListener("mousemove", update);
    window.addEventListener("keydown", update);
    window.addEventListener("scroll", update);

    return () => {
      window.removeEventListener("mousemove", update);
      window.removeEventListener("keydown", update);
      window.removeEventListener("scroll", update);
    };
  }, []);

  return lastActivity;
}


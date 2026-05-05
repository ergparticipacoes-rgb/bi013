"use client";

import { useEffect, useState } from "react";
import { UI_FEEDBACK_EVENT, type UiFeedbackPayload } from "@/lib/ui-feedback";

export default function UiFeedbackToast() {
  const [payload, setPayload] = useState<UiFeedbackPayload | null>(null);

  useEffect(() => {
    let timer: number | null = null;
    const onFeedback = (event: Event) => {
      const custom = event as CustomEvent<UiFeedbackPayload>;
      setPayload(custom.detail);
      if (timer) window.clearTimeout(timer);
      timer = window.setTimeout(() => setPayload(null), 2800);
    };
    window.addEventListener(UI_FEEDBACK_EVENT, onFeedback);
    return () => {
      window.removeEventListener(UI_FEEDBACK_EVENT, onFeedback);
      if (timer) window.clearTimeout(timer);
    };
  }, []);

  if (!payload) return null;

  const color =
    payload.type === "success"
      ? "border-emerald-200 bg-emerald-50 text-emerald-900"
      : payload.type === "error"
        ? "border-red-200 bg-red-50 text-red-900"
        : "border-blue-200 bg-blue-50 text-blue-900";

  return (
    <div className={`fixed bottom-4 right-4 z-[120] rounded-xl border px-4 py-3 text-sm font-medium shadow-lg ${color}`}>
      {payload.message}
    </div>
  );
}

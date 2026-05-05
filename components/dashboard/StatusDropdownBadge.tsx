"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";

import { apiFetch } from "@/lib/api-client";
import {
  LEAD_STATUS,
  LEAD_STATUS_KEYS,
  type LeadStatusKey,
  normalizeLeadStatus,
} from "@/lib/lead-status";

interface StatusDropdownBadgeProps {
  leadId: string;
  currentStatus: string;
  onUpdate?: (
    newStatus: LeadStatusKey,
    context?: { previousStatus: LeadStatusKey; phase: "optimistic" | "confirmed" | "rollback" }
  ) => void;
  onError?: (message: string) => void;
}

export function StatusDropdownBadge({
  leadId,
  currentStatus,
  onUpdate,
  onError,
}: StatusDropdownBadgeProps) {
  const safeStatus = normalizeLeadStatus(currentStatus);
  const meta = LEAD_STATUS[safeStatus];

  const rootRef = useRef<HTMLDivElement | null>(null);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (rootRef.current?.contains(t)) return;
      setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown, true);
    return () => document.removeEventListener("pointerdown", onPointerDown, true);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  async function handleChange(status: LeadStatusKey) {
    if (status === safeStatus) {
      setOpen(false);
      return;
    }
    const previousStatus = safeStatus;
    setOpen(false);
    onUpdate?.(status, { previousStatus, phase: "optimistic" });
    try {
      setLoading(true);
      const res = await apiFetch(`/api/leads/${leadId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = (await res.json().catch(() => ({}))) as { success?: boolean };
      if (!res.ok || !data.success) {
        throw new Error("patch_failed");
      }
      onUpdate?.(status, { previousStatus, phase: "confirmed" });
    } catch (error) {
      console.error("Falha ao atualizar status do lead", error);
      onUpdate?.(previousStatus, { previousStatus, phase: "rollback" });
      onError?.("Não foi possível atualizar o status do lead.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      ref={rootRef}
      className="relative inline-block min-w-0 max-w-full shrink-0 overflow-visible align-middle"
    >
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        disabled={loading}
        className={`inline-flex max-w-full min-w-0 items-center gap-1 rounded-full border px-3 py-1 text-sm font-medium transition ${meta.className}`}
      >
        <span className="truncate">{meta.label}</span>
        <ChevronDown size={14} className="shrink-0" aria-hidden />
      </button>

      {open && (
        <div
          className="absolute right-0 top-full z-[9999] mt-2 min-w-[180px] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl"
          role="listbox"
          aria-label="Alterar status do lead"
        >
          {LEAD_STATUS_KEYS.map((key) => (
            <button
              key={key}
              type="button"
              role="option"
              aria-selected={key === safeStatus}
              onClick={() => void handleChange(key)}
              disabled={loading}
              className={`flex w-full items-center justify-between px-3 py-2 text-left text-sm transition-colors disabled:opacity-50 ${
                key === safeStatus ? "bg-slate-100 font-medium text-slate-900" : "text-slate-700 hover:bg-slate-50"
              }`}
            >
              <span>{LEAD_STATUS[key].label}</span>
              {key === safeStatus && <Check className="h-4 w-4 text-slate-700" aria-hidden />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

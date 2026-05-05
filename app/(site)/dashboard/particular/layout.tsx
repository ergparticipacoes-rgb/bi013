"use client";

import type { ReactNode } from "react";
import DashboardShell from "@/components/DashboardShell";

export default function DashboardParticularLayout({ children }: { children: ReactNode }) {
  return (
    <DashboardShell
      variant="particular"
      title="Painel particular"
      subtitle="Gerencie seu anúncio na região 013"
    >
      {children}
    </DashboardShell>
  );
}

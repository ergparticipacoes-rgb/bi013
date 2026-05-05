"use client";

import type { ReactNode } from "react";
import DashboardShell from "@/components/DashboardShell";

export default function DashboardProLayout({ children }: { children: ReactNode }) {
  return (
    <DashboardShell
      variant="pro"
      title="Dashboard"
      subtitle="Acompanhe seus imóveis, leads e plano em um só lugar."
    >
      {children}
    </DashboardShell>
  );
}

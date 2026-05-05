"use client";

import type { ReactNode } from "react";
import DashboardSidebar from "@/components/DashboardSidebar";
import DashboardTopBar from "@/components/DashboardTopBar";
import type { DashboardVariant } from "@/components/dashboard-nav";
import { MeProvider } from "@/contexts/MeContext";
import UiFeedbackToast from "@/components/UiFeedbackToast";

type Props = {
  variant: DashboardVariant;
  title: string;
  subtitle?: string;
  children: ReactNode;
  logoutRedirect?: string;
};

export default function DashboardShell({
  variant,
  title,
  subtitle,
  children,
  logoutRedirect,
}: Props) {
  return (
    <MeProvider>
      <div className="flex min-h-screen w-full min-w-0 bg-neutral013bg">
        <DashboardSidebar variant={variant} logoutRedirect={logoutRedirect} />
        <div className="flex min-w-0 flex-1 flex-col pt-14 lg:pt-0">
          <DashboardTopBar
            variant={variant}
            title={title}
            subtitle={subtitle}
            logoutRedirect={logoutRedirect}
          />
          <div className="flex-1">{children}</div>
        </div>
        <UiFeedbackToast />
      </div>
    </MeProvider>
  );
}

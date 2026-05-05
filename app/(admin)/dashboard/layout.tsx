import type { ReactNode } from "react";
import AdminDashboardShell from "./AdminDashboardShell";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return <AdminDashboardShell>{children}</AdminDashboardShell>;
}

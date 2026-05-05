"use client";

import { usePathname } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer013 from "@/components/Footer013";
import ClientLayout from "@/components/ClientLayout";

const BARE_LANDING_PREFIX = "/busca-personalizada";

/** Rotas do painel (shell próprio com sidebar) — sem Navbar/Footer do site para evitar backdrop mobile e duplicidade de menu. */
function isDashboardAppRoute(pathname: string | null): boolean {
  if (!pathname) return false;
  if (pathname === "/dashboard") return true;
  return pathname.startsWith("/dashboard/");
}

export default function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isBareLanding =
    pathname === BARE_LANDING_PREFIX || pathname?.startsWith(`${BARE_LANDING_PREFIX}/`);

  if (isBareLanding) {
    return <>{children}</>;
  }

  if (isDashboardAppRoute(pathname)) {
    return (
      <main
        className="flex-1 w-full min-w-0 relative flex flex-col"
        style={{
          overflow: "visible",
          overflowX: "hidden",
          overflowY: "visible",
          height: "auto",
          maxHeight: "none",
        }}
      >
        {children}
      </main>
    );
  }

  return (
    <>
      <Navbar />
      <ClientLayout>{children}</ClientLayout>
      <Footer013 />
    </>
  );
}

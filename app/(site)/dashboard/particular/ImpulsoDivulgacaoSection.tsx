"use client";

import { useEffect, useState } from "react";
import ImpulsoDivulgacao from "@/components/ImpulsoDivulgacao";

export default function ImpulsoDivulgacaoSection() {
  const [showImpulso, setShowImpulso] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const res = await fetch("/api/imoveis?mine=1", { credentials: "include" });
        if (!res.ok || cancelled) return;
        const data = (await res.json()) as {
          success?: boolean;
          raw?: { createdAt?: string }[];
        };
        if (!data.success || !Array.isArray(data.raw) || data.raw.length !== 1) return;
        const created = data.raw[0].createdAt;
        if (!created) return;
        const daysSince = Math.floor(
          (Date.now() - new Date(created).getTime()) / (1000 * 60 * 60 * 24)
        );
        if (daysSince <= 3) setShowImpulso(true);
      } catch {
        /* ignore */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  if (!showImpulso) return null;

  return (
    <section className="py-8 md:py-12 px-6 md:px-10 lg:px-20 bg-neutral013soft">
      <div className="max-w-7xl mx-auto">
        <ImpulsoDivulgacao />
      </div>
    </section>
  );
}

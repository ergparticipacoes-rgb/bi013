"use client";

import type { ReactNode } from "react";

type PageHeaderProps = {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  className?: string;
};

export default function PageHeader({ title, subtitle, action, className }: PageHeaderProps) {
  return (
    <section className={className ?? "mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between"}>
      <div className="min-w-0">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 md:text-3xl">{title}</h1>
        {subtitle ? <p className="mt-2 text-sm text-slate-500 md:text-base">{subtitle}</p> : null}
      </div>
      {action ? <div className="flex shrink-0">{action}</div> : null}
    </section>
  );
}


"use client";

import { motion } from "framer-motion";
import { LucideIcon } from "lucide-react";
import Link from "next/link";

interface DashboardCardProps {
  icon: LucideIcon;
  title: string;
  description?: string;
  href: string;
  color?: "primary" | "accent" | "gray";
  delay?: number;
  /** Quando true, o card vira CTA de upgrade (ex.: limite de imóveis). */
  locked?: boolean;
  lockedHref?: string;
  lockedTitle?: string;
  lockedDescription?: string;
}

export default function DashboardCard({
  icon: Icon,
  title,
  description,
  href,
  color = "primary",
  delay = 0,
  locked = false,
  lockedHref = "/planos",
  lockedTitle,
  lockedDescription,
}: DashboardCardProps) {
  const colorClasses = {
    primary: "bg-primary-50 border-primary-200 hover:bg-primary-100 text-primary-900",
    accent: "bg-accent-50 border-accent-200 hover:bg-accent-100 text-accent-900",
    gray: "bg-gray-50 border-gray-200 hover:bg-gray-100 text-gray-900",
  };

  const iconColorClasses = {
    primary: "text-primary-600",
    accent: "text-accent-600",
    gray: "text-gray-600",
  };

  const dest = locked ? lockedHref : href;
  const displayTitle = locked && lockedTitle ? lockedTitle : title;
  const displayDesc =
    locked && lockedDescription != null ? lockedDescription : description;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0, 0, 0.58, 1], delay }}
      whileHover={{ scale: 1.02, y: -2 }}
      className="group"
    >
      <Link
        href={dest}
        className={`block p-6 rounded-xl border-2 transition-all duration-300 hover:shadow-xl ${
          locked ? "border-amber-200 bg-amber-50/80 hover:bg-amber-50 text-amber-950" : colorClasses[color]
        }`}
      >
        <div className="flex items-start gap-4">
          <div
            className={`flex-shrink-0 w-12 h-12 rounded-lg bg-white flex items-center justify-center ${
              locked ? "text-amber-700" : iconColorClasses[color]
            }`}
          >
            <Icon className="w-6 h-6" strokeWidth={2} />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-lg font-semibold mb-1">{displayTitle}</h3>
            {displayDesc && (
              <p className="text-sm opacity-80 leading-relaxed">{displayDesc}</p>
            )}
          </div>
          <div className="flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 5l7 7-7 7"
              />
            </svg>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}


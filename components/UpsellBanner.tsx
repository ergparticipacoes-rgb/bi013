"use client";

import { motion } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";
import Link from "next/link";

interface UpsellBannerProps {
  title: string;
  description: string;
  ctaText: string;
  ctaHref: string;
  emoji?: string;
  variant?: "primary" | "accent" | "elite";
  delay?: number;
}

export default function UpsellBanner({
  title,
  description,
  ctaText,
  ctaHref,
  emoji = "💎",
  variant = "primary",
  delay = 0.2,
}: UpsellBannerProps) {
  const variantStyles = {
    primary: "bg-gradient-to-r from-primary-50 to-primary-100 border-primary-200",
    accent: "bg-gradient-to-r from-accent-50 to-accent-100 border-accent-200",
    elite: "bg-gradient-to-r from-accent-400/10 via-accent-500/10 to-accent-600/10 border-accent-300/50",
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0, 0, 0.58, 1], delay }}
      className={`rounded-2xl border-2 p-6 md:p-8 ${variantStyles[variant]} shadow-lg`}
    >
      <div className="flex flex-col md:flex-row items-start md:items-center gap-4 md:gap-6">
        <div className="flex-shrink-0 text-4xl">{emoji}</div>
        <div className="flex-1">
          <h3 className="text-xl md:text-2xl font-playfair font-semibold text-gray-900 mb-2">
            {title}
          </h3>
          <p className="text-gray-700 leading-relaxed mb-4">
            {description}
          </p>
          <Link
            href={ctaHref}
            className="inline-flex items-center gap-2 px-6 py-3 bg-accent-500 text-white font-semibold rounded-lg hover:bg-accent-600 transition-all duration-300 shadow-md hover:shadow-xl hover:scale-105 focus:outline-none focus:ring-4 focus:ring-accent-500/50"
          >
            <span>{ctaText}</span>
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </div>
    </motion.div>
  );
}


"use client";

import { motion } from "framer-motion";
import { useReducedMotion } from "@/lib/useReducedMotion";

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.main
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ 
        duration: prefersReducedMotion ? 0.01 : 0.6, 
        ease: [0.25, 0.1, 0.25, 1],
      }}
      className="flex-1 w-full relative"
      style={{ overflow: 'visible', overflowX: 'hidden', overflowY: 'visible', height: 'auto', maxHeight: 'none' }}
    >
      {children}
    </motion.main>
  );
}

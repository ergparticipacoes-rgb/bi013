// app/(site)/imoveis/components/PropertyIcons.tsx
"use client";

import { Bed, Bath, Car, Square } from "lucide-react";
import { motion } from "framer-motion";

interface PropertyIconsProps {
  dormitorios: number;
  banheiros: number;
  vagas: number;
  area?: number;
  className?: string;
}

export default function PropertyIcons({ 
  dormitorios, 
  banheiros, 
  vagas, 
  area,
  className = "" 
}: PropertyIconsProps) {
  const icons = [
    { icon: Bed, value: dormitorios, label: "quartos", show: dormitorios > 0 },
    { icon: Bath, value: banheiros, label: "banheiros", show: banheiros > 0 },
    { icon: Car, value: vagas, label: "vagas", show: vagas > 0 },
    { icon: Square, value: area, label: "m²", show: !!area },
  ].filter(item => item.show);

  return (
    <div className={`flex items-center gap-4 text-sm ${className}`}>
      {icons.map((item, index) => {
        const IconComponent = item.icon;
        return (
          <motion.div
            key={item.label}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.05 }}
            whileHover={{ scale: 1.1 }}
            className="flex items-center gap-1.5 text-gray-700 hover:text-[#0E3A59] transition-colors"
          >
            <IconComponent className="w-4 h-4" strokeWidth={2} />
            <span className="font-medium">{item.value}</span>
            {item.label !== "m²" && (
              <span className="text-xs text-gray-500">{item.label}</span>
            )}
          </motion.div>
        );
      })}
    </div>
  );
}


// app/(site)/imoveis/components/NeuralContext.tsx
"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MapPin, Eye, Bell } from "lucide-react";
import { toNumericPropertyId } from "@/lib/propertyId";

interface NeuralContextProps {
  cidade: string;
  imovelId: number | string;
  tipo: string;
}

export default function NeuralContext({ cidade, imovelId, tipo }: NeuralContextProps) {
  const [views, setViews] = useState(0);
  const [showAlert, setShowAlert] = useState(false);

  useEffect(() => {
    // Simular visualizações dinâmicas (baseado no ID)
    const idNum = toNumericPropertyId(imovelId);
    const baseViews = 42 + (idNum % 50);
    setViews(baseViews);
    
    // Simular contador de visualizações incrementando a cada render
    const interval = setInterval(() => {
      setViews((prev) => prev + Math.floor(Math.random() * 3));
    }, 5000);

    return () => clearInterval(interval);
  }, [imovelId]);

  const handleAlertSubscribe = () => {
    setShowAlert(true);
    setTimeout(() => setShowAlert(false), 3000);
  };

  return (
    <div className="space-y-3">
      {/* Cards horizontais com ícones - Layout Clean Sofisticado v7.0 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Opções similares */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white border border-gray-200 rounded-xl p-5 text-center hover:shadow-md transition-all shadow-sm"
        >
          <div className="flex flex-col items-center gap-2">
            <span className="text-2xl">🏖️</span>
            <span className="text-sm font-medium text-gray-800">
              Opções similares em {cidade}
            </span>
          </div>
        </motion.div>

        {/* Visualizações */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white border border-gray-200 rounded-xl p-5 text-center hover:shadow-md transition-all shadow-sm"
        >
          <div className="flex flex-col items-center gap-2">
            <Eye className="w-5 h-5 text-[#0E3A59]" />
            <span className="text-sm font-medium text-gray-800">
              💬 {views} visualizações esta semana
            </span>
          </div>
        </motion.div>

        {/* Alerta de novos imóveis */}
        <AnimatePresence mode="wait">
          {!showAlert ? (
            <motion.button
              key="button"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ delay: 0.3 }}
              onClick={handleAlertSubscribe}
              className="w-full bg-white border border-gray-200 rounded-xl p-5 hover:shadow-md transition-all text-center shadow-sm"
            >
              <div className="flex flex-col items-center gap-2">
                <Bell className="w-5 h-5 text-[#0E3A59]" />
                <span className="text-sm font-medium text-gray-800">
                  🔔 Alertas para {cidade}
                </span>
              </div>
            </motion.button>
          ) : (
            <motion.div
              key="alert"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-green-50 border border-green-200 rounded-xl p-5 text-center shadow-sm"
            >
              <p className="text-sm font-semibold text-green-800">
                ✅ Alertas ativados!
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

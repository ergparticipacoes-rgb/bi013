"use client";

import { motion, AnimatePresence } from "framer-motion";
import { X, Check, TrendingUp, MapPin, Clock } from "lucide-react";
import { useState } from "react";
import { useRouter } from "next/navigation";

interface DestaqueImovelModalProps {
  onClose: () => void;
  imovelId?: string;
}

export default function DestaqueImovelModal({ onClose, imovelId }: DestaqueImovelModalProps) {
  const router = useRouter();
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handlePayment = () => {
    setIsProcessing(true);
    
    // Simular processamento
    setTimeout(() => {
      setIsProcessing(false);
      setIsSuccess(true);
      
      // Atualizar localStorage
      if (typeof window !== "undefined") {
        const currentDestaques = parseInt(localStorage.getItem("destaquesAtivos") || "0");
        localStorage.setItem("destaquesAtivos", (currentDestaques + 1).toString());
        localStorage.setItem("lastDestaqueDate", new Date().toISOString());
      }
      
      // Redirecionar após 2 segundos
      setTimeout(() => {
        onClose();
        router.refresh();
      }, 2000);
    }, 1500);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ duration: 0.3 }}
          className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 md:p-8 relative"
        >
          {!isSuccess ? (
            <>
              <button
                onClick={onClose}
                className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
                aria-label="Fechar modal"
              >
                <X className="w-6 h-6" />
              </button>

              <div className="mb-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 rounded-full bg-accent-100 flex items-center justify-center">
                    <TrendingUp className="w-6 h-6 text-accent-600" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-playfair font-semibold text-gray-900">
                      Destacar Imóvel
                    </h2>
                    <p className="text-sm text-gray-500">Impulsione seu anúncio com tráfego pago</p>
                  </div>
                </div>

                <div className="bg-gradient-to-r from-accent-50 to-accent-100/50 rounded-xl p-4 mb-4 border border-accent-200">
                  <h3 className="font-semibold text-gray-900 mb-3">O que você ganha:</h3>
                  <ul className="space-y-2">
                    <li className="flex items-start gap-2">
                      <Check className="w-5 h-5 text-accent-600 flex-shrink-0 mt-0.5" />
                      <span className="text-sm text-gray-700">Promoção com tráfego pago (Google + Meta)</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <MapPin className="w-5 h-5 text-accent-600 flex-shrink-0 mt-0.5" />
                      <span className="text-sm text-gray-700">Raio de 10 km do imóvel</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Clock className="w-5 h-5 text-accent-600 flex-shrink-0 mt-0.5" />
                      <span className="text-sm text-gray-700">7 dias de promoção ativa</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <TrendingUp className="w-5 h-5 text-accent-600 flex-shrink-0 mt-0.5" />
                      <span className="text-sm text-gray-700">Até 4x mais cliques e 2.7x mais contatos</span>
                    </li>
                  </ul>
                </div>

                <div className="bg-gray-50 rounded-xl p-4 mb-4">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-700 font-medium">Valor:</span>
                    <span className="text-2xl font-bold text-accent-600">
                      R$ 79,90
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={onClose}
                  className="flex-1 px-4 py-3 border-2 border-gray-300 text-gray-700 font-semibold rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  onClick={handlePayment}
                  disabled={isProcessing}
                  className="flex-1 px-4 py-3 bg-accent-500 text-white font-semibold rounded-lg hover:bg-accent-600 transition-all duration-300 shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isProcessing ? "Processando..." : "Confirmar e Destacar"}
                </button>
              </div>
            </>
          ) : (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center py-8"
            >
              <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
                <Check className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="text-2xl font-playfair font-semibold text-gray-900 mb-2">
                Destaque ativado!
              </h3>
              <p className="text-gray-600 mb-4">
                Seu imóvel está sendo promovido com tráfego pago na região 013.
              </p>
              <p className="text-sm text-gray-500">
                Você receberá atualizações sobre o desempenho em breve.
              </p>
            </motion.div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}


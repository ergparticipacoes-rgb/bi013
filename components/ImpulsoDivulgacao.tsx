"use client";

import { motion } from "framer-motion";
import { ArrowRight, TrendingUp, MapPin, Target } from "lucide-react";
import { useState } from "react";
import PaymentModal from "./PaymentModal";

export default function ImpulsoDivulgacao() {
  const [showPaymentModal, setShowPaymentModal] = useState(false);

  const handleClick = () => {
    setShowPaymentModal(true);
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0, 0, 0.58, 1] }}
        viewport={{ once: true }}
        className="bg-gradient-to-r from-accent-50 to-accent-100/50 border-2 border-accent-200 rounded-2xl p-6 md:p-8 shadow-lg"
      >
        <div className="flex flex-col md:flex-row items-start md:items-center gap-4 md:gap-6">
          <div className="flex-shrink-0 text-4xl">📢</div>
          <div className="flex-1">
            <h3 className="text-xl md:text-2xl font-playfair font-semibold text-gray-900 mb-2">
              Impulso de Divulgação
            </h3>
            <p className="text-gray-700 leading-relaxed mb-4">
              Seu anúncio será promovido com tráfego pago segmentado (Google + Meta) até 10 km de distância do imóvel, por 7 dias.
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div className="flex items-start gap-3 p-3 bg-white/60 rounded-lg">
                <TrendingUp className="w-5 h-5 text-accent-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-gray-900">4x mais cliques</p>
                  <p className="text-xs text-gray-600">Aumento médio de engajamento</p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 bg-white/60 rounded-lg">
                <Target className="w-5 h-5 text-accent-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-gray-900">2.7x mais contatos</p>
                  <p className="text-xs text-gray-600">Leads qualificados</p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-4 mb-4">
              <div className="flex items-center gap-2 text-gray-700">
                <MapPin className="w-4 h-4" />
                <span className="text-sm">Raio de 10 km do imóvel</span>
              </div>
              <div className="text-sm text-gray-600">•</div>
              <div className="text-sm text-gray-700">7 dias de promoção</div>
            </div>

            <div className="flex items-center gap-4">
              <span className="text-2xl font-bold text-gray-900">
                R$ 79,90
              </span>
              <button
                onClick={handleClick}
                className="inline-flex items-center gap-2 px-6 py-3 bg-accent-500 text-white font-semibold rounded-lg hover:bg-accent-600 transition-all duration-300 shadow-md hover:shadow-xl hover:scale-105 focus:outline-none focus:ring-4 focus:ring-accent-500/50"
                aria-label="Contratar Impulso de Divulgação"
              >
                <span>📣 Divulgar agora</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </motion.div>

      {showPaymentModal && (
        <PaymentModal
          plan={{
            id: "impulso",
            name: "Impulso de Divulgação",
            price: { monthly: 79.9 },
          }}
          billingCycle="monthly"
          onClose={() => setShowPaymentModal(false)}
        />
      )}
    </>
  );
}



"use client";

import { motion, AnimatePresence } from "framer-motion";
import { X, Check, CreditCard, Lock } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { apiFetch } from "@/lib/api-client";

interface Plan {
  id: string;
  name: string;
  price: {
    monthly: number;
    semiannual?: number;
    annual?: number;
  };
}

interface PaymentModalProps {
  plan: Plan;
  billingCycle: "monthly" | "semiannual" | "annual";
  onClose: () => void;
}

export default function PaymentModal({ plan, billingCycle, onClose }: PaymentModalProps) {
  const router = useRouter();
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const getPrice = () => {
    if (plan.id === "free") return 0;
    return plan.price[billingCycle] || plan.price.monthly;
  };

  const getPeriodLabel = () => {
    switch (billingCycle) {
      case "semiannual":
        return "semestre";
      case "annual":
        return "ano";
      default:
        return "mês";
    }
  };

  const handlePayment = () => {
    setIsProcessing(true);

    setTimeout(() => {
      setIsProcessing(false);
      setIsSuccess(true);

      if (typeof window !== "undefined") {
        try {
          let newPlan = "start";
          if (plan.id === "pro") newPlan = "pro";
          if (plan.id === "plus") newPlan = "plus";
          if (plan.id === "elite") newPlan = "elite";
          if (plan.id === "avulso") newPlan = "start";
          if (plan.id === "impulso") {
            newPlan = localStorage.getItem("bi013_cache_lastPlan") || "start";
          }
          localStorage.setItem("bi013_cache_lastPlan", newPlan);
          localStorage.setItem("bi013_cache_billingCycle", billingCycle);
          localStorage.setItem("bi013_cache_lastPaymentAt", new Date().toISOString());
        } catch {
          /* cache opcional */
        }
      }

      setTimeout(() => {
        onClose();
        router.refresh();
        void (async () => {
          try {
            const res = await apiFetch("/api/me", { cache: "no-store" });
            if (res.ok) {
              const me = (await res.json()) as { role?: string };
              window.location.href =
                me.role === "profissional" ? "/dashboard/pro" : "/dashboard/particular";
              return;
            }
          } catch {
            /* ignore */
          }
          window.location.href = "/dashboard/particular";
        })();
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
                    <CreditCard className="w-6 h-6 text-accent-600" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-playfair font-semibold text-gray-900">
                      Confirmar Pagamento
                    </h2>
                    <p className="text-sm text-gray-500">Simulação de pagamento</p>
                  </div>
                </div>

                <div className="bg-gray-50 rounded-xl p-4 mb-4">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-gray-700 font-medium">Plano selecionado:</span>
                    <span className="text-gray-900 font-semibold">{plan.name}</span>
                  </div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-gray-700 font-medium">Período:</span>
                    <span className="text-gray-900 font-semibold capitalize">{getPeriodLabel()}</span>
                  </div>
                  <div className="border-t border-gray-200 pt-2 mt-2">
                    <div className="flex justify-between items-center">
                      <span className="text-lg font-semibold text-gray-900">Total:</span>
                      <span className="text-2xl font-bold text-accent-600">
                        R$ {getPrice().toFixed(2).replace(".", ",")}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 bg-green-50 rounded-lg border border-green-200 mb-4">
                  <Lock className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-green-800">
                    Esta é uma simulação. Em produção, o pagamento será processado de forma segura via Stripe.
                  </p>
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
                  {isProcessing ? "Processando..." : "Confirmar pagamento"}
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
                Pagamento confirmado!
              </h3>
              <p className="text-gray-600 mb-4">
                Seu plano {plan.name} foi ativado com sucesso.
              </p>
              <p className="text-sm text-gray-500">
                Redirecionando para o dashboard...
              </p>
            </motion.div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

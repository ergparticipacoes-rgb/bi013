// components/FinanciamentoModal.tsx
"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { Imovel } from "@/data/imoveis-demo-expanded";

interface FinanciamentoModalProps {
  imovel: Imovel;
  onClose: () => void;
}

interface InputProps {
  label: string;
  value: string;
  readOnly?: boolean;
}

function Input({ label, value, readOnly }: InputProps) {
  return (
    <div className="space-y-2">
      <label className="block text-sm font-semibold text-gray-800">{label}</label>
      <input
        type="text"
        value={value}
        readOnly={readOnly}
        className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0E3A59] focus:border-[#0E3A59] transition-colors text-gray-900 font-medium bg-gray-50"
      />
    </div>
  );
}

interface SliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
  formatValue?: (value: number) => string;
}

function Slider({ label, value, min, max, step, onChange, formatValue }: SliderProps) {
  return (
    <div className="space-y-2">
      <label className="block text-sm font-semibold text-gray-800">
        {label}: {formatValue ? formatValue(value) : value.toLocaleString('pt-BR')}
      </label>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full h-3 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[#0E3A59]"
      />
      <div className="flex justify-between text-xs text-gray-600">
        <span>{formatValue ? formatValue(min) : min.toLocaleString('pt-BR')}</span>
        <span>{formatValue ? formatValue(max) : max.toLocaleString('pt-BR')}</span>
      </div>
    </div>
  );
}

interface ResultBoxProps {
  valorFinanciado: number;
  parcela: number;
}

function ResultBox({ valorFinanciado, parcela }: ResultBoxProps) {
  if (parcela <= 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
      className="bg-[#0E3A59]/10 rounded-xl p-5 border-2 border-[#0E3A59]/30 space-y-3"
    >
      <div>
        <p className="text-sm text-gray-700 font-semibold">Valor Financiado</p>
        <p className="text-2xl font-bold text-[#0E3A59]">
          R$ {valorFinanciado.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </p>
      </div>
      <div>
        <p className="text-sm text-gray-700 font-semibold">Parcela Mensal Estimada</p>
        <p className="text-3xl font-bold text-green-600">
          R$ {parcela.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </p>
      </div>
    </motion.div>
  );
}

export default function FinanciamentoModal({ imovel, onClose }: FinanciamentoModalProps) {
  // Extrair valor numérico do preço
  const valorImovel = parseFloat(
    imovel.preco.replace(/[^\d,]/g, '').replace(',', '.')
  ) || 500000;

  const [entrada, setEntrada] = useState(Math.round(valorImovel * 0.2));
  const [prazo, setPrazo] = useState(360);
  const [parcela, setParcela] = useState(0);
  const taxaJuros = 0.0085; // Taxa mensal aproximada (~10% a.a.)
  const entradaMinima = Math.round(valorImovel * 0.2);
  const entradaMaxima = Math.round(valorImovel * 0.5);

  // Calcular parcela
  useEffect(() => {
    const valorFinanciado = valorImovel - entrada;
    if (valorFinanciado > 0 && entrada >= entradaMinima) {
      const i = taxaJuros;
      const n = prazo;
      const pmt = valorFinanciado * (i * Math.pow(1 + i, n)) / (Math.pow(1 + i, n) - 1);
      const parcelaCalculada = Math.round(pmt);
      setParcela(parcelaCalculada);
      
      // Log de simulação calculada
      if (typeof window !== 'undefined') {
        const logData = {
          timestamp: new Date().toISOString(),
          event: 'simulation_calculated',
          imovelId: imovel.id,
          valorImovel,
          entrada,
          prazo,
          valorFinanciado,
          parcela: parcelaCalculada
        };
        console.log('[FINANCIAMENTO_SIMULATION]', logData);
        
        try {
          const logs = JSON.parse(localStorage.getItem('financiamentoLogs') || '[]');
          logs.push(logData);
          localStorage.setItem('financiamentoLogs', JSON.stringify(logs));
        } catch (e) {
          console.error('Erro ao salvar log:', e);
        }
      }
    } else {
      setParcela(0);
    }
  }, [valorImovel, entrada, prazo, entradaMinima, imovel.id]);

  const valorFinanciado = valorImovel - entrada;

  // Log de abertura do modal e autofill
  useEffect(() => {
    if (typeof window !== 'undefined') {
      // Log de autofill
      const logData = {
        timestamp: new Date().toISOString(),
        event: 'modal_opened',
        imovelId: imovel.id,
        valorImovel,
        entrada,
        prazo,
        userIntent: { financiamento: true }
      };
      
      // Salvar em localStorage
      try {
        const existingData = localStorage.getItem('userIntent');
        const userIntent = existingData ? JSON.parse(existingData) : {};
        userIntent.financiamento = true;
        localStorage.setItem('userIntent', JSON.stringify(userIntent));
        
        // Log de autofill aplicado
        const autofillLog = {
          timestamp: new Date().toISOString(),
          event: 'autofill_applied',
          imovelId: imovel.id,
          valorImovel,
          entrada,
          prazo
        };
        
        // Salvar logs no localStorage para processamento posterior
        const logs = JSON.parse(localStorage.getItem('financiamentoLogs') || '[]');
        logs.push(logData, autofillLog);
        localStorage.setItem('financiamentoLogs', JSON.stringify(logs));
      } catch (e) {
        console.error('Erro ao salvar userIntent:', e);
      }

      // Log no console (será capturado pelo script de log)
      console.log('[FINANCIAMENTO_MODAL]', logData);
      console.log('[FINANCIAMENTO_AUTOFILL]', { imovelId: imovel.id, valorImovel, entrada, prazo });
    }
  }, [imovel.id, valorImovel, entrada, prazo]);

  const handleCTAClick = () => {
    // Log de CTA clicada
    const logData = {
      timestamp: new Date().toISOString(),
      event: 'cta_clicked',
      imovelId: imovel.id,
      valorImovel,
      entrada,
      prazo,
      valorFinanciado,
      parcela
    };
    console.log('[FINANCIAMENTO_CTA]', logData);
    
    // Salvar log no localStorage
    try {
      const logs = JSON.parse(localStorage.getItem('financiamentoLogs') || '[]');
      logs.push(logData);
      localStorage.setItem('financiamentoLogs', JSON.stringify(logs));
    } catch (e) {
      console.error('Erro ao salvar log:', e);
    }

    // Redirecionar para WhatsApp
    const whatsappNumber = "5513999999999";
    const message = encodeURIComponent(
      `Olá! Gostaria de simular um financiamento:\n` +
      `Valor do imóvel: R$ ${valorImovel.toLocaleString("pt-BR")}\n` +
      `Entrada: R$ ${entrada.toLocaleString("pt-BR")}\n` +
      `Prazo: ${prazo} meses\n` +
      `Valor financiado: R$ ${valorFinanciado.toLocaleString("pt-BR")}\n` +
      `Parcela estimada: R$ ${parcela.toLocaleString("pt-BR")}`
    );
    window.open(`https://wa.me/${whatsappNumber}?text=${message}`, "_blank");
    
    onClose();
  };

  // Prevenir scroll do body quando modal está aberto
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, []);

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-sm bg-black/40"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.98 }}
          transition={{ duration: 0.15, ease: "easeInOut" }}
          onClick={(e: React.MouseEvent) => e.stopPropagation()}
          className="bg-white p-6 rounded-2xl shadow-2xl w-full max-w-md text-gray-800 space-y-4 max-h-[90vh] overflow-y-auto"
        >
          {/* Botão fechar */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
            aria-label="Fechar"
          >
            <X className="w-5 h-5" />
          </button>

          <h2 className="text-xl font-semibold text-gray-900 pr-8">
            🏦 Simule seu financiamento com base neste imóvel
          </h2>
          <p className="text-gray-700 text-sm">
            Ajuste a entrada e o prazo para estimar parcelas e condições.
          </p>

          {/* Campos */}
          <Input 
            label="Valor do imóvel" 
            value={`R$ ${valorImovel.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`} 
            readOnly 
          />
          
          <Slider 
            label="Entrada" 
            value={entrada}
            min={entradaMinima} 
            max={entradaMaxima} 
            step={1000}
            onChange={setEntrada}
            formatValue={(v) => `R$ ${v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
          />
          
          <Slider 
            label="Prazo (meses)" 
            value={prazo}
            min={60} 
            max={360} 
            step={12}
            onChange={setPrazo}
            formatValue={(v) => `${v} meses (${Math.round(v / 12)} anos)`}
          />

          {/* Resultados */}
          <ResultBox valorFinanciado={valorFinanciado} parcela={parcela} />

          {/* CTA */}
          <button
            onClick={handleCTAClick}
            className="w-full bg-[#0E3A59] hover:bg-[#125074] text-white py-4 rounded-xl shadow-md hover:shadow-lg transform hover:scale-[1.02] transition-all font-semibold"
          >
            📲 Quero falar com um especialista
          </button>

          <p className="text-sm text-gray-600 leading-snug">
            Nosso especialista vai te ajudar a encontrar as melhores condições para este imóvel.
          </p>

          <p className="text-xs text-gray-500 pt-2 border-t border-gray-200">
            Simulação ilustrativa.<br />
            Para proposta real, fale com nosso Correspondente bancário Oficial.
          </p>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}


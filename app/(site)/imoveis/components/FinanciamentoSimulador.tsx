// app/(site)/imoveis/components/FinanciamentoSimulador.tsx
"use client";

import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Calculator, Phone } from "lucide-react";

interface FinanciamentoSimuladorProps {
  valorImovel?: number;
}

// Hook reutilizável para cálculos de financiamento
export function useFinanciamento(valorImovel: number) {
  const [valor, setValor] = useState(valorImovel);
  const [entrada, setEntrada] = useState(Math.round(valorImovel * 0.2));
  const [prazo, setPrazo] = useState(360);
  const [taxaJuros] = useState(0.0085); // Taxa mensal aproximada (~10% a.a.)
  const [parcela, setParcela] = useState(0);
  const [entradaMinima, setEntradaMinima] = useState(0);

  useEffect(() => {
    if (valor) {
      // Entrada mínima 20%
      const minima = Math.round(valor * 0.2);
      setEntradaMinima(minima);
      if (entrada < minima) {
        setEntrada(minima);
      }
    }
  }, [valor, entrada]);

  useEffect(() => {
    if (valor && entrada && prazo) {
      const valorFinanciado = valor - entrada;
      if (valorFinanciado > 0 && taxaJuros > 0 && entrada >= entradaMinima) {
        // Fórmula de prestação: PMT = PV * (i * (1+i)^n) / ((1+i)^n - 1)
        const i = taxaJuros;
        const n = prazo;
        const pmt = valorFinanciado * (i * Math.pow(1 + i, n)) / (Math.pow(1 + i, n) - 1);
        setParcela(Math.round(pmt));
      } else {
        setParcela(0);
      }
    }
  }, [valor, entrada, prazo, taxaJuros, entradaMinima]);

  return {
    valor,
    setValor,
    entrada,
    setEntrada,
    prazo,
    setPrazo,
    parcela,
    entradaMinima,
    taxaJuros,
    valorFinanciado: valor - entrada
  };
}

export default function FinanciamentoSimulador({ valorImovel = 500000 }: FinanciamentoSimuladorProps) {
  const {
    valor,
    setValor,
    entrada,
    setEntrada,
    prazo,
    setPrazo,
    parcela,
    entradaMinima,
  } = useFinanciamento(valorImovel);

  // Lógica de cálculo já está no hook useFinanciamento

  const handleSimular = () => {
    // Redirecionar para WhatsApp ou abrir modal de contato
    const whatsappNumber = "5513999999999";
    const message = encodeURIComponent(
      `Olá! Gostaria de simular um financiamento:\n` +
      `Valor do imóvel: R$ ${valor.toLocaleString("pt-BR")}\n` +
      `Entrada: R$ ${entrada.toLocaleString("pt-BR")}\n` +
      `Prazo: ${prazo} meses\n` +
      `Valor financiado: R$ ${(valor - entrada).toLocaleString("pt-BR")}`
    );
    window.open(`https://wa.me/${whatsappNumber}?text=${message}`, "_blank");
  };

  const entradaPercentual = valor > 0 ? Math.round((entrada / valor) * 100) : 0;
  const buttonRef = useRef<HTMLButtonElement>(null);

  // Garantir que o botão sempre tenha texto e ícone brancos desde o início
  useEffect(() => {
    const enforceWhiteStyles = () => {
      if (buttonRef.current) {
        const btn = buttonRef.current;
        // Forçar cor branca no botão
        btn.style.setProperty('color', '#FFFFFF', 'important');
        btn.style.setProperty('background-color', '#0E3A59', 'important');
        
        const phone = btn.querySelector('svg');
        const span = btn.querySelector('span');
        
        if (phone) {
          // Forçar cor branca no ícone SVG - controle total
          phone.style.setProperty('color', '#FFFFFF', 'important');
          phone.style.setProperty('stroke', '#FFFFFF', 'important');
          phone.style.setProperty('fill', 'none', 'important');
          phone.setAttribute('stroke', '#FFFFFF');
          phone.setAttribute('fill', 'none');
          phone.setAttribute('color', '#FFFFFF');
          
          // Forçar cor branca em TODOS os elementos path dentro do SVG
          const paths = phone.querySelectorAll('path, line, circle, rect, polyline, polygon');
          paths.forEach((path: Element) => {
            (path as SVGElement).style.setProperty('stroke', '#FFFFFF', 'important');
            (path as SVGElement).style.setProperty('fill', 'none', 'important');
            path.setAttribute('stroke', '#FFFFFF');
            path.setAttribute('fill', 'none');
            path.setAttribute('stroke-width', '2.5');
          });
          
          // Remover TODAS as classes que possam causar cor
          phone.classList.remove('text-blue-500', 'text-blue-600', 'text-[#0E3A59]', 'text-gray-900', 'text-gray-700', 'text-current');
          // Adicionar classe branca
          phone.classList.add('text-white');
        }
        
        if (span) {
          // Forçar cor branca no texto
          span.style.setProperty('color', '#FFFFFF', 'important');
          span.style.setProperty('font-weight', '600', 'important');
          span.style.setProperty('font-size', '16px', 'important');
          // Remover qualquer classe que possa estar causando cor azul
          span.classList.remove('text-blue-500', 'text-blue-600', 'text-[#0E3A59]', 'text-gray-900');
        }
      }
    };

    // Aplicar imediatamente quando o componente monta
    enforceWhiteStyles();
    
    // Reaplicar em múltiplos momentos para garantir
    const timeout1 = setTimeout(enforceWhiteStyles, 0);
    const timeout2 = setTimeout(enforceWhiteStyles, 10);
    const timeout3 = setTimeout(enforceWhiteStyles, 50);
    const timeout4 = setTimeout(enforceWhiteStyles, 100);
    const interval = setInterval(enforceWhiteStyles, 200);
    
    return () => {
      clearTimeout(timeout1);
      clearTimeout(timeout2);
      clearTimeout(timeout3);
      clearTimeout(timeout4);
      clearInterval(interval);
    };
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.5 }}
      className="bg-gray-50 border border-gray-200 rounded-2xl p-6 md:p-8 shadow-md"
    >
      <div className="flex items-center gap-2 mb-6">
        <Calculator className="w-5 h-5 text-[#0E3A59]" />
        <h3 className="text-xl md:text-2xl font-semibold text-[#0E3A59]">Simulador de Financiamento</h3>
      </div>

      <div className="space-y-5">
        {/* Valor do Imóvel */}
        <div>
          <label className="block text-sm font-semibold text-gray-800 mb-2">
            Valor do Imóvel
          </label>
          <input
            type="text"
            value={valor.toLocaleString('pt-BR')}
            onChange={(e) => {
              const numericValue = e.target.value.replace(/\D/g, '');
              if (numericValue) {
                setValor(Number(numericValue));
              } else {
                setValor(0);
              }
            }}
            placeholder="R$ 0"
            className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0E3A59] focus:border-[#0E3A59] transition-colors text-gray-900 font-medium"
          />
        </div>

        {/* Entrada - Slider */}
        <div>
          <label className="block text-sm font-semibold text-gray-800 mb-3">
            Entrada: R$ {entrada.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ({entradaPercentual}%)
          </label>
          <input
            type="range"
            min={entradaMinima}
            max={Math.round(valor * 0.5)}
            value={entrada}
            onChange={(e) => setEntrada(Number(e.target.value))}
            step={1000}
            className="w-full h-3 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[#0E3A59]"
          />
          <div className="flex justify-between text-xs text-gray-700 mt-2 font-medium">
            <span>Mín: R$ {entradaMinima.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} (20%)</span>
            <span>Máx: R$ {Math.round(valor * 0.5).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} (50%)</span>
          </div>
        </div>

        {/* Prazo - Slider */}
        <div>
          <label className="block text-sm font-semibold text-gray-800 mb-3">
            Prazo: {prazo} meses ({Math.round(prazo / 12)} anos)
          </label>
          <input
            type="range"
            min={180}
            max={360}
            value={prazo}
            onChange={(e) => setPrazo(Number(e.target.value))}
            step={12}
            className="w-full h-3 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[#0E3A59]"
          />
          <div className="flex justify-between text-xs text-gray-700 mt-2 font-medium">
            <span>15 anos</span>
            <span>30 anos</span>
          </div>
        </div>

        {/* Resultado */}
        {parcela > 0 && entrada >= entradaMinima && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3 }}
            className="bg-[#0E3A59]/10 rounded-xl p-5 border-2 border-[#0E3A59]/30 mt-4"
          >
            <p className="text-sm text-gray-700 mb-2 font-semibold">Valor Financiado</p>
            <p className="text-2xl font-bold text-[#0E3A59] mb-4">
              R$ {(valor - entrada).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
            <p className="text-sm text-gray-700 mb-2 font-semibold">Parcela Mensal Estimada</p>
            <p className="text-3xl font-bold text-green-600">
              R$ {parcela.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
          </motion.div>
        )}

        {/* CTA */}
        <button
          ref={buttonRef}
          type="button"
          onClick={handleSimular}
          className="w-full flex items-center justify-center gap-2 py-4 px-6 rounded-xl mt-4 shadow-md hover:shadow-lg"
          style={{ 
            backgroundColor: '#0E3A59',
            border: 'none',
            cursor: 'pointer',
            color: '#FFFFFF',
            fontWeight: '600',
            fontSize: '16px'
          }}
          onMouseEnter={(e) => {
            const btn = e.currentTarget;
            btn.style.setProperty('background-color', '#0a2d47', 'important');
            btn.style.setProperty('color', '#FFFFFF', 'important');
            const phone = btn.querySelector('svg');
            const span = btn.querySelector('span');
            if (phone) {
              phone.style.setProperty('color', '#FFFFFF', 'important');
              phone.style.setProperty('stroke', '#FFFFFF', 'important');
              phone.style.setProperty('fill', 'none', 'important');
              phone.setAttribute('stroke', '#FFFFFF');
              phone.setAttribute('fill', 'none');
              phone.setAttribute('color', '#FFFFFF');
              
              // Forçar cor branca em TODOS os elementos path dentro do SVG
              const paths = phone.querySelectorAll('path, line, circle, rect, polyline, polygon');
              paths.forEach((path: Element) => {
                (path as SVGElement).style.setProperty('stroke', '#FFFFFF', 'important');
                (path as SVGElement).style.setProperty('fill', 'none', 'important');
                path.setAttribute('stroke', '#FFFFFF');
                path.setAttribute('fill', 'none');
              });
              
              phone.classList.remove('text-blue-500', 'text-blue-600', 'text-[#0E3A59]', 'text-current');
              phone.classList.add('text-white');
            }
            if (span) {
              span.style.setProperty('color', '#FFFFFF', 'important');
              span.style.setProperty('font-weight', '600', 'important');
              span.style.setProperty('font-size', '16px', 'important');
            }
          }}
          onMouseLeave={(e) => {
            const btn = e.currentTarget;
            btn.style.setProperty('background-color', '#0E3A59', 'important');
            btn.style.setProperty('color', '#FFFFFF', 'important');
            const phone = btn.querySelector('svg');
            const span = btn.querySelector('span');
            if (phone) {
              phone.style.setProperty('color', '#FFFFFF', 'important');
              phone.style.setProperty('stroke', '#FFFFFF', 'important');
              phone.style.setProperty('fill', 'none', 'important');
              phone.setAttribute('stroke', '#FFFFFF');
              phone.setAttribute('fill', 'none');
              phone.setAttribute('color', '#FFFFFF');
              
              // Forçar cor branca em TODOS os elementos path dentro do SVG
              const paths = phone.querySelectorAll('path, line, circle, rect, polyline, polygon');
              paths.forEach((path: Element) => {
                (path as SVGElement).style.setProperty('stroke', '#FFFFFF', 'important');
                (path as SVGElement).style.setProperty('fill', 'none', 'important');
                path.setAttribute('stroke', '#FFFFFF');
                path.setAttribute('fill', 'none');
              });
              
              phone.classList.remove('text-blue-500', 'text-blue-600', 'text-[#0E3A59]', 'text-current');
              phone.classList.add('text-white');
            }
            if (span) {
              span.style.setProperty('color', '#FFFFFF', 'important');
              span.style.setProperty('font-weight', '600', 'important');
              span.style.setProperty('font-size', '16px', 'important');
            }
          }}
        >
          <Phone 
            className="w-5 h-5" 
            strokeWidth={2.5}
            stroke="#FFFFFF"
            fill="none"
            style={{
              color: '#FFFFFF',
              stroke: '#FFFFFF',
              fill: 'none'
            }}
          />
          <span
            style={{
              color: '#FFFFFF !important',
              fontWeight: '600',
              fontSize: '16px'
            }}
          >
            Simular com um especialista
          </span>
        </button>

        {/* Disclaimer */}
        <p className="text-xs text-gray-600 text-center leading-relaxed mt-6 font-medium">
          Simulação ilustrativa.<br />
          Para proposta real, fale com nosso Correspondente Oficial.
        </p>
      </div>
    </motion.div>
  );
}

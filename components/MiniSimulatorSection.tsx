"use client";

import { useState } from "react";

import Button from "@/components/ui/Button";



export default function MiniSimulatorSection() {

  const [valor, setValor] = useState(500000);

  const [entrada, setEntrada] = useState(100000);

  const [prazo, setPrazo] = useState(30);

  const financiamento = valor - entrada;

  const juros = 0.009;

  const parcelas = prazo * 12;

  const mensal = (financiamento * juros) / (1 - Math.pow(1 + juros, -parcelas));



  return (

    <section className="py-24 bg-white text-center">

      <div className="max-w-3xl mx-auto px-4">

        <h2 className="text-3xl font-bold text-primary-800 mb-6">

          Simule seu financiamento

        </h2>

        <p className="text-gray-600 mb-8">

          Veja uma estimativa de parcelas para seu futuro imóvel.

        </p>

        <div className="bg-neutral013bg p-8 rounded-2xl shadow-md text-left">

          <label className="block mb-2 text-sm font-semibold text-primary-700">

            Valor do imóvel (R$)

          </label>

          <input type="range" min="100000" max="2000000" step="10000" value={valor}

            onChange={(e) => setValor(Number(e.target.value))}

            className="w-full accent-accent-500" />

          <p className="text-gray-600 text-sm mb-4">R$ {valor.toLocaleString()}</p>



          <label className="block mb-2 text-sm font-semibold text-primary-700">Entrada (R$)</label>

          <input type="range" min="0" max={valor - 10000} step="10000" value={entrada}

            onChange={(e) => setEntrada(Number(e.target.value))}

            className="w-full accent-accent-500" />

          <p className="text-gray-600 text-sm mb-4">R$ {entrada.toLocaleString()}</p>



          <label className="block mb-2 text-sm font-semibold text-primary-700">Prazo (anos)</label>

          <input type="range" min="5" max="35" value={prazo}

            onChange={(e) => setPrazo(Number(e.target.value))}

            className="w-full accent-accent-500" />

          <p className="text-gray-600 text-sm mb-6">{prazo} anos</p>



          <div className="text-center">

            <p className="text-lg">Parcela estimada:</p>

            <p className="text-3xl font-bold text-accent-500 mt-1">

              R$ {mensal.toFixed(2).replace(".", ",")}

            </p>

            <div className="mt-6">

              <Button>Solicitar contato</Button>

            </div>

          </div>

        </div>

      </div>

    </section>

  );

}

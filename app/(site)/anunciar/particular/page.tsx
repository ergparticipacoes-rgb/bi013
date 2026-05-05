"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, CheckCircle, Home, Eye, Shield, Zap } from "lucide-react";
import Button from "@/components/ui/Button";

const benefits = [
  {
    icon: Eye,
    title: "Visibilidade Real",
    description: "Seu imóvel é exibido para compradores reais da região 013, com tecnologia que impulsiona resultados.",
  },
  {
    icon: Zap,
    title: "Cadastro Rápido",
    description: "Em poucos minutos, seu anúncio está no ar — fácil, intuitivo e pronto para gerar contatos.",
  },
  {
    icon: Shield,
    title: "100% Gratuito",
    description: "Sem custos, sem pegadinhas e sem taxas escondidas. Transparência total do início ao fim.",
  },
];

export default function ParticularAnunciarPage() {
  const [formData, setFormData] = useState({
    nome: "",
    email: "",
    cidade: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Salvar dados temporários do cadastro
    if (typeof window !== "undefined") {
      localStorage.setItem("pendingRegistration", JSON.stringify({
        nome: formData.nome,
        email: formData.email,
        cidade: formData.cidade,
        userType: "particular",
      }));
      // Redirecionar para login
      window.location.href = "/auth/login?redirect=/dashboard/particular";
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  return (
    <main className="min-h-screen bg-neutral013bg transition-colors duration-500 ease-in-out">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary-700 via-primary-600 to-primary-700 text-white py-20 md:py-24 border-b border-primary-500/30 relative overflow-hidden">
        {/* Overlay sutil para contraste */}
        <div className="absolute inset-0 bg-gradient-to-br from-accent-500/10 via-transparent to-accent-500/5"></div>
        <div className="max-w-4xl mx-auto px-6 md:px-10 lg:px-20 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0, 0, 0.58, 1] }}
          >
            <div className="flex flex-col items-center text-center">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-white rounded-full mb-8 md:mb-10 shadow-xl">
              <Home className="w-10 h-10 text-primary-700" strokeWidth={2.5} />
            </div>
            <h1 
              className="text-4xl md:text-5xl lg:text-6xl font-playfair font-semibold mb-6 md:mb-8 leading-[1.1] text-white max-w-4xl"
            >
              Anuncie seu imóvel gratuitamente
            </h1>
            <div className="space-y-4 md:space-y-5 max-w-3xl">
              <p className="text-xl md:text-2xl text-white font-semibold leading-relaxed">
                Tem um imóvel para vender ou alugar? Conecte-se a compradores reais da Baixada Santista em minutos.
              </p>
              <p className="text-lg md:text-xl text-white font-medium leading-relaxed">
                É simples, rápido e totalmente gratuito.
              </p>
            </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Formulário */}
      <section className="py-20 md:py-24 px-6 md:px-10 lg:px-20 bg-gradient-to-b from-neutral013bg to-white">
        <div className="max-w-2xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0, 0, 0.58, 1] }}
            viewport={{ once: true, amount: 0.2 }}
          >
            <div className="bg-white rounded-2xl shadow-lg p-8 md:p-10 border border-gray-100">
            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              viewport={{ once: true }}
            >
              <div className="mb-6">
              <h2 className="text-2xl md:text-3xl font-playfair font-semibold text-gray-900 mb-2">
                Preencha seus dados e comece agora:
              </h2>
              </div>
            </motion.div>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label htmlFor="nome" className="block text-sm font-semibold text-gray-900 mb-2">
                  Seu nome completo
                </label>
                <input
                  type="text"
                  id="nome"
                  name="nome"
                  value={formData.nome}
                  onChange={handleChange}
                  required
                  placeholder="Ex: João Silva"
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl shadow-sm focus:ring-2 focus:ring-accent-500 focus:border-accent-500 transition-all duration-200 text-gray-900 placeholder-gray-500 placeholder:opacity-80 bg-white hover:border-gray-400"
                />
              </div>

              <div>
                <label htmlFor="email" className="block text-sm font-semibold text-gray-900 mb-2">
                  Seu melhor e-mail
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  placeholder="Ex: joao@email.com"
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl shadow-sm focus:ring-2 focus:ring-accent-500 focus:border-accent-500 transition-all duration-200 text-gray-900 placeholder-gray-500 placeholder:opacity-80 bg-white hover:border-gray-400"
                />
              </div>

              <div>
                <label htmlFor="cidade" className="block text-sm font-semibold text-gray-900 mb-2">
                  Cidade do imóvel
                </label>
                <input
                  type="text"
                  id="cidade"
                  name="cidade"
                  value={formData.cidade}
                  onChange={handleChange}
                  required
                  placeholder="Ex: Santos, Guarujá, Praia Grande..."
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl shadow-sm focus:ring-2 focus:ring-accent-500 focus:border-accent-500 transition-all duration-200 text-gray-900 placeholder-gray-500 placeholder:opacity-80 bg-white hover:border-gray-400"
                />
              </div>

              <motion.div
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
              >
                <button
                  type="submit"
                  className="w-full px-6 py-4 bg-accent-500 text-white font-semibold rounded-lg hover:bg-accent-600 transition-all duration-300 shadow-xl hover:shadow-2xl focus:outline-none focus:ring-4 focus:ring-accent-500/50 text-base md:text-lg"
                  aria-label="Anunciar imóvel agora"
                >
                  Anunciar agora
                </button>
              </motion.div>
            </form>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Benefícios */}
      <section className="py-20 md:py-24 px-6 md:px-10 lg:px-20 bg-gradient-to-b from-white to-neutral013soft">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0, 0, 0.58, 1] }}
            viewport={{ once: true, amount: 0.2 }}
          >
            <div className="text-center mb-12 md:mb-16">
            <h2 className="text-3xl md:text-4xl font-playfair font-semibold text-gray-900 mb-4">
              Por que anunciar na Busca Imóveis 013?
            </h2>
            <p className="text-gray-600 text-lg max-w-2xl mx-auto">
              A plataforma inteligente que conecta você diretamente a quem realmente está buscando imóveis na região.
            </p>
            </div>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {benefits.map((benefit, index) => {
              const Icon = benefit.icon;
              return (
                <motion.div
                  key={benefit.title}
                  initial={{ opacity: 0, y: 40 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1, duration: 0.5, ease: [0, 0, 0.58, 1] }}
                  viewport={{ once: true, amount: 0.2 }}
                  whileHover={{ y: -4 }}
                >
                  <div className="text-center p-6 md:p-8 bg-white rounded-xl shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-300 border border-gray-100">
                  <div className="inline-flex items-center justify-center w-16 h-16 bg-accent-500/10 rounded-full mb-4">
                    <Icon className="w-8 h-8 text-accent-500" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">{benefit.title}</h3>
                  <p className="text-gray-600 leading-relaxed">{benefit.description}</p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Link Voltar */}
      <section className="py-12 md:py-16 px-6 md:px-10 lg:px-20 bg-neutral013bg">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            <Link
              href="/"
              className="inline-flex items-center gap-3 text-gray-700 hover:text-primary-800 transition-colors duration-300 text-base md:text-lg font-medium"
            >
              <ArrowLeft className="w-5 h-5" />
              <span>Voltar para Home</span>
            </Link>
          </motion.div>
        </div>
      </section>
    </main>
  );
}

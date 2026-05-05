"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowLeft, Calendar, User, Tag } from "lucide-react";
import { blogPosts } from "@/data/blogPosts";
import { useState } from "react";
import { IMAGE_CONFIG } from "@/lib/imageUtils";

const categories = [
  { name: "Mercado Imobiliário", slug: "mercado" },
  { name: "Dicas de Compra/Venda", slug: "dicas" },
  { name: "Valorização Regional", slug: "valorizacao" },
  { name: "Investimento", slug: "investimento" },
  { name: "Histórias Reais", slug: "historias" },
  { name: "Sustentabilidade", slug: "sustentabilidade" },
  { name: "Tecnologia", slug: "tecnologia" },
  { name: "Estilo de Vida", slug: "estilo-vida" },
  { name: "Lançamentos", slug: "lancamentos" },
];

const posts = blogPosts.map((post) => ({
  title: post.titulo,
  excerpt: post.subtitulo,
  category: post.categoria,
  author: post.autor,
  date: post.data,
  image: post.imagem,
  fallback: post.imagem,
  slug: post.slug,
}));

export default function BlogPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  // Validação de email
  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  // Handler para submit do formulário
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess(false);

    // Validar email
    if (!email.trim()) {
      setError("Por favor, informe seu e-mail");
      return;
    }

    if (!validateEmail(email)) {
      setError("E-mail inválido. Use o formato: exemplo@dominio.com");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/newsletter", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email.trim(),
          origem: "blog",
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setSuccess(true);
        setEmail("");
        // Limpar mensagem de sucesso após 5 segundos
        setTimeout(() => setSuccess(false), 5000);
      } else {
        setError(data.error || "Erro ao cadastrar e-mail. Tente novamente.");
      }
    } catch (error) {
      console.error("Erro ao cadastrar newsletter:", error);
      setError("Erro ao cadastrar e-mail. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#f5f6f8] text-[#1a1a1a] transition-colors duration-500 ease-in-out">
      {/* Header */}
      <section className="bg-gradient-to-b from-[#001A29] to-[#001F33] text-white py-12 md:py-16 relative overflow-hidden">
        {/* Efeitos decorativos sutis */}
        <div className="absolute inset-0 opacity-5">
          <div className="absolute top-0 right-1/4 w-96 h-96 bg-white rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 left-1/4 w-80 h-80 bg-accent-400 rounded-full blur-3xl"></div>
        </div>
        
        <div className="max-w-7xl mx-auto px-6 md:px-10 lg:px-20 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.25, 0.1, 0.25, 1] }}
          >
            <div className="text-center py-8 md:py-10 max-w-4xl mx-auto">
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-white tracking-tight mb-6">
                Descubra 013
              </h1>
              <p className="text-lg md:text-xl lg:text-2xl text-white/95 mt-6 font-normal leading-relaxed max-w-3xl mx-auto">
                Histórias, tendências e curiosidades sobre o mercado imobiliário da Baixada Santista e Litoral Sul-SP
              </p>
              <p className="text-base md:text-lg text-white/75 mt-6 italic leading-relaxed">
                Inspire-se com conteúdos exclusivos da Busca Imóveis 013®
              </p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Categorias */}
      <section className="py-8 md:py-10 px-6 md:px-10 lg:px-20 bg-[#f5f6f8] border-b border-gray-200/40">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-wrap gap-3 md:gap-4 justify-center">
            {categories.map((category, index) => (
              <motion.div
                key={category.slug}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05, duration: 0.5, ease: [0.25, 0.1, 0.25, 1] }}
              >
                <button
                  className="px-5 md:px-6 py-2.5 md:py-3 bg-white hover:bg-accent-500 hover:text-white text-[#374151] rounded-2xl border border-gray-200/40 transition-all duration-300 ease-out text-sm md:text-base font-medium flex items-center gap-2 shadow-md hover:shadow-lg hover:-translate-y-1"
                >
                  <Tag className="w-4 h-4 text-accent-500" />
                  {category.name}
                </button>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Posts */}
      <section className="py-16 md:py-24 px-6 md:px-10 lg:px-20 bg-[#f5f6f8]">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 auto-rows-fr">
            {posts.map((post, index) => (
              <motion.article
                key={post.slug}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ 
                  delay: index * 0.08, 
                  duration: 0.6, 
                  ease: [0.25, 0.1, 0.25, 1],
                }}
                viewport={{ once: true, amount: 0.2 }}
                className="h-full"
              >
                <div className="flex flex-col h-full bg-white rounded-xl shadow-md hover:shadow-lg transition-all duration-300 border border-gray-200/40 overflow-hidden hover:-translate-y-1">
                  <div className="relative w-full h-56 overflow-hidden bg-gray-200">
                    <Image
                      src={post.image}
                      alt={post.title}
                      fill
                      className="object-cover brightness-105 contrast-105 group-hover:scale-110 transition-transform duration-700 ease-out"
                      quality={IMAGE_CONFIG.card.quality}
                      loading={index < 3 ? "eager" : IMAGE_CONFIG.card.loading}
                      placeholder={IMAGE_CONFIG.card.placeholder}
                      blurDataURL={IMAGE_CONFIG.card.blurDataURL}
                      sizes={IMAGE_CONFIG.card.sizes}
                      onError={() => {
                        console.error(`Erro ao carregar imagem do post ${post.slug}`);
                      }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent opacity-90 group-hover:opacity-80 transition-opacity duration-500"></div>
                    <div className="absolute top-4 left-4">
                      <span className="px-3 py-1.5 bg-accent-500/95 backdrop-blur-sm text-white text-xs font-bold rounded-full shadow-lg uppercase tracking-wide">
                        {post.category}
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-col flex-grow p-6">
                    <p className="uppercase text-xs tracking-wider text-[#2563eb]/70 font-semibold mb-2">
                      {post.category}
                    </p>
                    <h2 className="text-lg md:text-xl font-semibold text-[#111827] mb-3 leading-tight line-clamp-2 group-hover:text-[#0055aa] transition-colors duration-300">
                      {post.title}
                    </h2>
                    <p className="text-sm text-[#374151] flex-grow leading-relaxed line-clamp-3">
                      {post.excerpt}
                    </p>
                    <div className="flex items-center gap-4 text-xs text-[#6b7280] mt-4 mb-4">
                      <div className="flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5 text-[#9ca3af]" />
                        <span>{post.author}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-[#9ca3af]" />
                        <span>{post.date}</span>
                      </div>
                    </div>
                    <Link
                      href={`/descubra013/${post.slug}`}
                      className="text-[#0055aa] font-medium mt-4 hover:underline inline-flex items-center gap-1"
                    >
                      Ler artigo completo →
                    </Link>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* Newsletter CTA */}
      <section className="py-12 md:py-16 px-6 md:px-10 lg:px-20 bg-[#f5f6f8]">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.25, 0.1, 0.25, 1] }}
            viewport={{ once: true, amount: 0.2 }}
          >
            <div className="flex flex-col items-center gap-4 text-center">
              <h2 className="text-2xl md:text-3xl font-semibold text-[#111827]">
                Receba nossas novidades
              </h2>
              <p className="text-base md:text-lg text-[#374151] max-w-2xl mx-auto leading-relaxed">
                Fique por dentro das últimas tendências do mercado imobiliário da Baixada Santista
              </p>
              <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-4 max-w-md w-full">
                <div className="flex-1">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setError("");
                      setSuccess(false);
                    }}
                    placeholder="Seu melhor e-mail"
                    className={`w-full px-4 py-3 rounded-lg text-[#1a1a1a] bg-white border transition-all duration-300 placeholder:text-[#9ca3af] ${
                      error
                        ? "border-red-500 focus:ring-2 focus:ring-red-500 focus:border-red-500"
                        : success
                        ? "border-green-500 focus:ring-2 focus:ring-green-500 focus:border-green-500"
                        : "border-gray-300 focus:ring-2 focus:ring-accent-500 focus:border-accent-500"
                    } focus:outline-none`}
                    disabled={loading}
                  />
                  {error && (
                    <p className="mt-2 text-sm text-red-600 text-left">{error}</p>
                  )}
                  {success && (
                    <p className="mt-2 text-sm text-green-600 text-left">
                      ✓ E-mail cadastrado com sucesso!
                    </p>
                  )}
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-6 py-3 bg-accent-500 text-white font-semibold rounded-lg hover:bg-accent-600 transition-all duration-300 ease-in-out shadow-lg hover:shadow-xl hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                >
                  {loading ? "Enviando..." : "Assinar"}
                </button>
              </form>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Link Voltar - posicionado no final, à esquerda */}
      <section className="py-8 px-6 md:px-10 lg:px-20 bg-[#f5f6f8]">
        <div className="max-w-7xl mx-auto">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-[#6b7280] hover:text-[#111827] transition-colors duration-300 text-sm md:text-base font-medium"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Voltar para Home</span>
          </Link>
        </div>
      </section>
    </main>
  );
}

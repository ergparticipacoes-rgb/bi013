"use client";

import Link from "next/link";
import { useState } from "react";

export default function Footer013() {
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
          origem: "footer",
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
    <footer className="w-full bg-[#001A29] border-t border-white/10 text-white py-16">
      <div className="max-w-6xl mx-auto px-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
        
        {/* Coluna 1: Logo e descrição */}
        <div>
          <h3 className="text-2xl font-bold mb-4 tracking-wide">Busca Imóveis 013</h3>
          <p className="text-white/90 text-base leading-relaxed max-w-xs">
            A plataforma inteligente de imóveis da Baixada Santista e Litoral Sul-SP.
          </p>
        </div>

        {/* Coluna 2: Navegação */}
        <div>
          <h4 className="text-lg font-semibold mb-4">Navegação</h4>
          <ul className="space-y-2 text-white/90 text-base">
            <li><a href="#hero" className="hover:text-[#D9B98E] transition-colors">Início</a></li>
            <li><Link href="/imoveis" className="hover:text-[#D9B98E] transition-colors">Buscar Imóveis</Link></li>
            <li><Link href="/planos" className="hover:text-[#D9B98E] transition-colors">Anunciar (Profissional)</Link></li>
            <li><Link href="/descubra013" className="hover:text-[#D9B98E] transition-colors">Descubra 013</Link></li>
            <li>
              <Link href="/planos" className="hover:text-[#D9B98E] transition-colors">
                Planos
              </Link>
            </li>
          </ul>
        </div>

        {/* Coluna 3: Contato */}
        <div>
          <h4 className="text-lg font-semibold mb-4">Contato</h4>
          <ul className="space-y-2 text-white/90 text-base">
            <li><span>Email:</span> contato@buscaimoveis013.com.br</li>
            <li><span>Região:</span> Baixada Santista - SP</li>
          </ul>
        </div>

        {/* Coluna 4: Newsletter (placeholder futuro) */}
        <div>
          <h4 className="text-lg font-semibold mb-4">📩 Newsletter</h4>
          <p className="text-white/70 text-base mb-4">
            Receba novidades e oportunidades da região 013.
          </p>
          <form onSubmit={handleSubmit} className="space-y-2">
            <div className="flex gap-2">
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError("");
                  setSuccess(false);
                }}
                placeholder="Seu e-mail"
                className={`flex-1 px-4 py-2 rounded-lg bg-white/10 border text-base text-white placeholder-white/50 focus:outline-none transition-all duration-300 ${
                  error
                    ? "border-red-400 focus:border-red-400"
                    : success
                    ? "border-green-400 focus:border-green-400"
                    : "border-white/20 focus:border-[#D9B98E]"
                }`}
                disabled={loading}
              />
              <button
                type="submit"
                disabled={loading}
                className="px-4 py-2 bg-[#D9B98E] text-[#001A29] font-semibold rounded-lg hover:bg-[#E2CFA4] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? "..." : "OK"}
              </button>
            </div>
            {error && (
              <p className="text-sm text-red-400">{error}</p>
            )}
            {success && (
              <p className="text-sm text-green-400">✓ E-mail cadastrado com sucesso!</p>
            )}
          </form>
        </div>
      </div>

      {/* Linha inferior */}
      <div className="mt-12 border-t border-white/20 pt-6 text-center text-white/80 text-base">
        © {new Date().getFullYear()} Busca Imóveis 013 — Todos os direitos reservados.
      </div>
    </footer>
  );
}


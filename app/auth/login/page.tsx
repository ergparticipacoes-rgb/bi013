"use client";

import { Suspense, useMemo, useState, useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowLeft, Mail, Lock, Sparkles, Loader2 } from "lucide-react";
import { sanitizePlanosReturnPath } from "@/lib/planos-return-url";

function LoginForm() {
  const searchParams = useSearchParams();
  const registerHref = useMemo(() => {
    const q = searchParams.get("redirect");
    const safe = sanitizePlanosReturnPath(q);
    if (safe) {
      return `/auth/register?type=profissional&redirect=${encodeURIComponent(safe)}`;
    }
    return "/auth/register";
  }, [searchParams]);

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [pendingRegistration, setPendingRegistration] = useState<any>(null);
  const [loginLoading, setLoginLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      // Verificar se há cadastro pendente
      const pending = localStorage.getItem("pendingRegistration");
      if (pending) {
        try {
          const data = JSON.parse(pending);
          setPendingRegistration(data);
          setFormData((prev) => ({ ...prev, email: data.email || "" }));
        } catch (e) {
          console.error("Erro ao ler dados pendentes:", e);
        }
      }
    }
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setLoginLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: formData.email,
          password: formData.password,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (data.success) {
        const q = searchParams.get("redirect");
        let url =
          typeof data.redirectUrl === "string" ? data.redirectUrl : "/dashboard/particular";
        if (data.user?.role === "admin" && q && q.startsWith("/dashboard")) {
          url = q;
        } else if (data.user?.role === "profissional") {
          const safePlanos = sanitizePlanosReturnPath(q);
          if (safePlanos) url = safePlanos;
        }
        window.location.href = url;
        return;
      }

      const msg =
        typeof data.error === "string" && data.error.length > 0
          ? data.error
          : "Credenciais inválidas";
      setErrorMessage(msg);
    } catch {
      setErrorMessage("Erro ao entrar. Tente novamente.");
    } finally {
      setLoginLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-neutral013soft via-white to-neutral013soft flex items-center justify-center py-12 md:py-20 px-6 md:px-10">
      <div className="w-full max-w-md">
        {/* Breadcrumb */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-gray-600 hover:text-primary transition-colors duration-300 mb-8 text-sm md:text-base font-medium"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Voltar para Home</span>
          </Link>
        </motion.div>

        {/* Card de Login */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.25, 0.1, 0.25, 1] }}
          className="bg-white rounded-2xl shadow-xl border border-gray-200/60 p-8 md:p-10"
        >
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-accent-500/10 rounded-full mb-4">
              <Sparkles className="w-8 h-8 text-accent-500" />
            </div>
            <h1 className="text-3xl md:text-4xl font-playfair font-semibold text-gray-900 mb-2">
              Bem-vindo
            </h1>
            <p className="text-gray-600 text-base md:text-lg">
              Entre na sua conta da Busca Imóveis 013
            </p>
          </div>

          {/* Mensagem de cadastro pendente */}
          {pendingRegistration && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-6 p-4 bg-accent-50 border border-accent-200 rounded-lg"
            >
              <p className="text-sm text-gray-700">
                <strong>Cadastro iniciado!</strong> Complete seu login para finalizar o anúncio.
              </p>
            </motion.div>
          )}
          {errorMessage && (
            <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
              {errorMessage}
            </div>
          )}

          {/* Formulário */}
          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                E-mail
              </label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="seu@email.com"
                  className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-accent-500 focus:border-transparent transition-all duration-200"
                  required
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                Senha
              </label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="password"
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  placeholder="••••••••"
                  className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-accent-500 focus:border-transparent transition-all duration-200"
                  required
                />
              </div>
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  className="w-4 h-4 text-accent-500 border-gray-300 rounded focus:ring-accent-500"
                />
                <span className="ml-2 text-sm text-gray-600">Lembrar-me</span>
              </label>
              <Link
                href="/recuperar-senha"
                className="text-sm text-accent-500 hover:text-accent-600 font-medium transition-colors"
              >
                Esqueceu a senha?
              </Link>
            </div>

            <button
              type="submit"
              disabled={loginLoading}
              className="w-full bg-gradient-to-r from-accent-500 to-accent-600 text-white font-bold py-3.5 px-6 rounded-lg hover:from-accent-600 hover:to-accent-700 transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-[1.02] focus:outline-none focus:ring-4 focus:ring-accent-500/50 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:scale-100"
              style={{ fontWeight: 700 }}
            >
              {loginLoading ? "Entrando…" : "Entrar"}
            </button>
          </form>

          {/* Link para cadastro */}
          <p className="mt-8 text-center text-sm text-gray-600">
            Ainda não tem conta?{" "}
            <Link href={registerHref} className="text-accent-500 hover:text-accent-600 font-semibold transition-colors">
              Cadastre-se
            </Link>
          </p>
        </motion.div>
      </div>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-neutral013soft via-white to-neutral013soft">
          <Loader2 className="h-8 w-8 animate-spin text-accent-500" />
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}

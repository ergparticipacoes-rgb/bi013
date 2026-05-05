"use client";

import { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, Loader2 } from "lucide-react";
import SignupPasswordField from "@/components/auth/SignupPasswordField";
import {
  buildPlanosReturnPath,
  PUBLIC_PLAN_SLUGS,
  sanitizePlanosReturnPath,
} from "@/lib/planos-return-url";

function RegisterForm() {
  const params = useSearchParams();
  const typeParam = params.get("type");
  const type = typeParam === "profissional" ? "profissional" : "particular";
  const redirectParam = params.get("redirect");
  const planParam = params.get("plan");
  const billingParam = params.get("billing");

  const effectivePlanosReturn = useMemo(() => {
    const fromRedirect = sanitizePlanosReturnPath(redirectParam);
    if (fromRedirect) return fromRedirect;
    if (type === "profissional" && planParam && PUBLIC_PLAN_SLUGS.has(planParam)) {
      return buildPlanosReturnPath(
        planParam,
        billingParam === "semiannual" || billingParam === "annual" ? billingParam : undefined
      );
    }
    return null;
  }, [redirectParam, planParam, billingParam, type]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [senha, setSenha] = useState("");
  const [cidade, setCidade] = useState("");
  const [cpf, setCpf] = useState("");
  const [tipoProfissional, setTipoProfissional] = useState<"corretor" | "imobiliaria">("corretor");
  const [creci, setCreci] = useState("");
  const [cnpj, setCnpj] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const body =
        type === "particular"
          ? {
              type: "particular",
              nome,
              email,
              whatsapp,
              senha,
              cidade,
              cpf,
            }
          : {
              type: "profissional",
              nome,
              email,
              whatsapp,
              senha,
              cidade,
              tipo_profissional: tipoProfissional,
              creci,
              cpf: tipoProfissional === "corretor" ? cpf : "",
              cnpj: tipoProfissional === "imobiliaria" ? cnpj : "",
              ...(effectivePlanosReturn
                ? { redirectAfterRegister: effectivePlanosReturn }
                : planParam && PUBLIC_PLAN_SLUGS.has(planParam)
                  ? { plan: planParam }
                  : {}),
            };

      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        setError(typeof data.error === "string" ? data.error : "Não foi possível cadastrar.");
        return;
      }

      window.location.href = data.redirectUrl || "/dashboard/particular";
    } catch {
      setError("Erro de conexão. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-neutral-100 via-white to-neutral-100 px-4 py-10 md:px-8">
      <div className="mx-auto w-full max-w-lg">
        <Link
          href={type === "profissional" ? "/planos" : "/anunciar"}
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" />
          Voltar
        </Link>

        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-lg md:p-8">
          <h1 className="font-serif text-2xl font-semibold text-gray-900 md:text-3xl">
            {type === "particular" ? "Cadastro — Particular" : "Cadastro — Profissional"}
          </h1>
          <p className="mt-2 text-sm text-gray-600">
            {type === "particular"
              ? "Plano gratuito com até 1 imóvel ativo."
              : "Após o cadastro você volta à página de planos para ativar ou contratar o plano desejado."}
          </p>

          {error && (
            <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Nome completo *</label>
              <input
                required
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-gray-900 focus:border-accent-500 focus:outline-none focus:ring-2 focus:ring-accent-500/30"
              />
            </div>
            <div>
              <label htmlFor="register-email" className="mb-1 block text-sm font-medium text-gray-700">
                E-mail *
              </label>
              <input
                id="register-email"
                type="email"
                name="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-gray-900 focus:border-accent-500 focus:outline-none focus:ring-2 focus:ring-accent-500/30"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">WhatsApp *</label>
              <input
                required
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                placeholder="(13) 99999-9999"
                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-gray-900 focus:border-accent-500 focus:outline-none focus:ring-2 focus:ring-accent-500/30"
              />
            </div>
            <SignupPasswordField label="Senha * (mín. 6)" value={senha} onChange={setSenha} minLength={6} />
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Cidade *</label>
              <input
                required
                value={cidade}
                onChange={(e) => setCidade(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-gray-900 focus:border-accent-500 focus:outline-none focus:ring-2 focus:ring-accent-500/30"
              />
            </div>

            {type === "particular" && (
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">CPF (opcional)</label>
                <input
                  value={cpf}
                  onChange={(e) => setCpf(e.target.value)}
                  placeholder="Somente números"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-gray-900 focus:border-accent-500 focus:outline-none focus:ring-2 focus:ring-accent-500/30"
                />
              </div>
            )}

            {type === "profissional" && (
              <>
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">Tipo *</label>
                  <select
                    value={tipoProfissional}
                    onChange={(e) =>
                      setTipoProfissional(e.target.value as "corretor" | "imobiliaria")
                    }
                    className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-gray-900 focus:border-accent-500 focus:outline-none focus:ring-2 focus:ring-accent-500/30"
                  >
                    <option value="corretor">Corretor</option>
                    <option value="imobiliaria">Imobiliária</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">CRECI (opcional)</label>
                  <input
                    value={creci}
                    onChange={(e) => setCreci(e.target.value)}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-gray-900 focus:border-accent-500 focus:outline-none focus:ring-2 focus:ring-accent-500/30"
                  />
                </div>
                {tipoProfissional === "corretor" ? (
                  <div>
                    <label className="mb-1 block text-sm font-medium text-gray-700">CPF (opcional)</label>
                    <input
                      value={cpf}
                      onChange={(e) => setCpf(e.target.value)}
                      placeholder="Somente números"
                      className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-gray-900 focus:border-accent-500 focus:outline-none focus:ring-2 focus:ring-accent-500/30"
                    />
                  </div>
                ) : (
                  <div>
                    <label className="mb-1 block text-sm font-medium text-gray-700">CNPJ (opcional)</label>
                    <input
                      value={cnpj}
                      onChange={(e) => setCnpj(e.target.value)}
                      placeholder="Somente números"
                      className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-gray-900 focus:border-accent-500 focus:outline-none focus:ring-2 focus:ring-accent-500/30"
                    />
                  </div>
                )}
              </>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-accent-500 py-3 font-semibold text-white transition hover:bg-accent-600 disabled:opacity-60"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              {loading ? "Cadastrando…" : "Criar conta"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-gray-600">
            Já tem conta?{" "}
            <Link
              href={
                type === "profissional"
                  ? effectivePlanosReturn
                    ? `/auth/login?redirect=${encodeURIComponent(effectivePlanosReturn)}`
                    : `/auth/login?redirect=${encodeURIComponent("/planos")}`
                  : "/auth/login"
              }
              className="font-semibold text-accent-600 hover:underline"
            >
              Entrar
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-gray-50">
          <Loader2 className="h-8 w-8 animate-spin text-accent-500" />
        </div>
      }
    >
      <RegisterForm />
    </Suspense>
  );
}

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  User,
  Mail,
  Phone,
  MapPin,
  Save,
  Bell,
  Loader2,
} from "lucide-react";
import PasswordChangeForm from "@/components/PasswordChangeForm";
import { useMe } from "@/contexts/MeContext";

interface UserProfile {
  nome: string;
  email: string;
  telefone: string;
  cidade: string;
  notificacoesEmail: boolean;
  notificacoesSMS: boolean;
  notificacoesPush: boolean;
}

const cidades013 = [
  "Santos",
  "São Vicente",
  "Praia Grande",
  "Guarujá",
  "Bertioga",
  "Mongaguá",
  "Itanhaém",
  "Peruíbe",
  "Cubatão"
];

const CACHE_EXTRAS = "bi013_cache_particular_config";
const LEGACY_PROFILE = "userProfile";

function formatPhoneValue(value: string) {
  const numbers = value.replace(/\D/g, "");
  if (numbers.length <= 2) return numbers;
  if (numbers.length <= 6) return `(${numbers.slice(0, 2)}) ${numbers.slice(2)}`;
  if (numbers.length <= 10) return `(${numbers.slice(0, 2)}) ${numbers.slice(2, 6)}-${numbers.slice(6)}`;
  return `(${numbers.slice(0, 2)}) ${numbers.slice(2, 7)}-${numbers.slice(7, 11)}`;
}

function readCachedExtras(): Partial<UserProfile> {
  if (typeof window === "undefined") return {};
  try {
    const cur = localStorage.getItem(CACHE_EXTRAS);
    if (cur) return JSON.parse(cur) as Partial<UserProfile>;
    const old = localStorage.getItem(LEGACY_PROFILE);
    if (old) return JSON.parse(old) as Partial<UserProfile>;
  } catch {
    /* ignore */
  }
  return {};
}

export default function ConfiguracoesPage() {
  const router = useRouter();
  const { user, loading, error } = useMe();
  const [isSaving, setIsSaving] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [profile, setProfile] = useState<UserProfile>({
    nome: "",
    email: "",
    telefone: "",
    cidade: "",
    notificacoesEmail: true,
    notificacoesSMS: false,
    notificacoesPush: true,
  });

  useEffect(() => {
    if (loading) return;
    if (!user || error) {
      router.replace("/auth/login?redirect=/dashboard/particular/configuracoes");
      return;
    }
    if (user.role !== "particular") {
      router.replace("/dashboard/pro");
      return;
    }
    const extras = readCachedExtras();
    setProfile((prev) => ({
      ...prev,
      nome: user.nome || prev.nome,
      email: user.email || prev.email,
      telefone: user.telefone ? formatPhoneValue(user.telefone) : prev.telefone,
      cidade: extras.cidade ?? prev.cidade,
      notificacoesEmail: extras.notificacoesEmail ?? prev.notificacoesEmail,
      notificacoesSMS: extras.notificacoesSMS ?? prev.notificacoesSMS,
      notificacoesPush: extras.notificacoesPush ?? prev.notificacoesPush,
    }));
  }, [loading, user, error, router]);

  const handleInputChange = (field: keyof UserProfile, value: any) => {
    if (field === "telefone") {
      value = formatPhoneValue(value);
    }
    setProfile(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);

    // Simular salvamento
    await new Promise(resolve => setTimeout(resolve, 1000));

    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(
          CACHE_EXTRAS,
          JSON.stringify({
            cidade: profile.cidade,
            notificacoesEmail: profile.notificacoesEmail,
            notificacoesSMS: profile.notificacoesSMS,
            notificacoesPush: profile.notificacoesPush,
          })
        );
      } catch {
        /* cache opcional */
      }
    }

    setIsSaving(false);
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 3000);
  };

  if (loading || !user || error || user.role !== "particular") {
    return (
      <div className="flex min-h-[40vh] flex-col items-center justify-center gap-2 text-gray-600">
        <Loader2 className="h-8 w-8 animate-spin text-accent-600" />
        <p className="text-sm">Carregando…</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral013bg transition-colors duration-500 ease-in-out">
        {/* Header */}
        <section className="py-10 md:py-12 px-6 md:px-10 lg:px-20 bg-gradient-to-b from-white to-gray-50/30 border-b border-gray-100">
          <div className="max-w-7xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0, 0, 0.58, 1] }}
            >
              <div className="inline-flex items-center justify-center w-16 h-16 bg-primary-50 rounded-full mb-4">
                <User className="w-8 h-8 text-primary-600" />
              </div>
              <h1 className="text-3xl md:text-4xl font-playfair font-semibold text-gray-900 mb-2">
                Configurações
              </h1>
              <p className="text-gray-600">
                Gerencie suas informações pessoais e preferências de conta
              </p>
            </motion.div>
          </div>
        </section>

        {/* Mensagem de Sucesso */}
        {showSuccess && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <div className="fixed top-20 left-1/2 transform -translate-x-1/2 z-50 bg-white rounded-xl shadow-2xl border border-green-200 p-6 max-w-md">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center">
                <Save className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">✅ Configurações salvas!</h3>
                <p className="text-sm text-gray-600">
                  Suas preferências foram atualizadas com sucesso.
                </p>
              </div>
            </div>
            </div>
          </motion.div>
        )}

        {/* Formulário de Perfil */}
        <section className="py-12 md:py-16 px-6 md:px-10 lg:px-20 bg-white">
          <div className="max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, ease: [0, 0, 0.58, 1] }}
            >
              <form onSubmit={handleSubmit} className="space-y-8">
                {/* Informações Pessoais */}
                <div className="bg-white rounded-xl border border-gray-200 p-6 md:p-8">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 bg-primary-50 rounded-lg flex items-center justify-center">
                      <User className="w-5 h-5 text-primary-600" />
                    </div>
                    <h2 className="text-xl font-semibold text-gray-900">Informações Pessoais</h2>
                  </div>

                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm font-semibold text-gray-800 mb-2">
                        Nome Completo
                      </label>
                      <div className="relative">
                        <User className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input
                          type="text"
                          value={profile.nome}
                          onChange={(e) => handleInputChange("nome", e.target.value)}
                          className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl bg-white shadow-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all"
                          placeholder="Seu nome completo"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-800 mb-2">
                        E-mail
                      </label>
                      <div className="relative">
                        <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input
                          type="email"
                          value={profile.email}
                          onChange={(e) => handleInputChange("email", e.target.value)}
                          className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl bg-white shadow-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all"
                          placeholder="seu@email.com"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-800 mb-2">
                        Telefone / WhatsApp
                      </label>
                      <div className="relative">
                        <Phone className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input
                          type="text"
                          value={profile.telefone}
                          onChange={(e) => handleInputChange("telefone", e.target.value)}
                          className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl bg-white shadow-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all"
                          placeholder="(13) 98765-4321"
                          maxLength={15}
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-800 mb-2">
                        Cidade
                      </label>
                      <div className="relative">
                        <MapPin className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <select
                          value={profile.cidade}
                          onChange={(e) => handleInputChange("cidade", e.target.value)}
                          className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl bg-white shadow-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all appearance-none"
                        >
                          <option value="">Selecione sua cidade</option>
                          {cidades013.map(c => (
                            <option key={c} value={c}>{c}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Preferências de Notificação */}
                <div className="bg-white rounded-xl border border-gray-200 p-6 md:p-8">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 bg-accent-50 rounded-lg flex items-center justify-center">
                      <Bell className="w-5 h-5 text-accent-600" />
                    </div>
                    <h2 className="text-xl font-semibold text-gray-900">Notificações</h2>
                  </div>

                  <div className="space-y-4">
                    <label className="flex items-center gap-3 cursor-pointer group">
                      <input
                        type="checkbox"
                        checked={profile.notificacoesEmail}
                        onChange={(e) => handleInputChange("notificacoesEmail", e.target.checked)}
                        className="w-5 h-5 text-accent-500 border-gray-300 rounded focus:ring-2 focus:ring-accent-500"
                      />
                      <div>
                        <span className="text-gray-900 font-medium">E-mail</span>
                        <p className="text-sm text-gray-600">Receba notificações por e-mail sobre seus imóveis</p>
                      </div>
                    </label>

                    <label className="flex items-center gap-3 cursor-pointer group">
                      <input
                        type="checkbox"
                        checked={profile.notificacoesSMS}
                        onChange={(e) => handleInputChange("notificacoesSMS", e.target.checked)}
                        className="w-5 h-5 text-accent-500 border-gray-300 rounded focus:ring-2 focus:ring-accent-500"
                      />
                      <div>
                        <span className="text-gray-900 font-medium">SMS / WhatsApp</span>
                        <p className="text-sm text-gray-600">Receba notificações por SMS ou WhatsApp</p>
                      </div>
                    </label>

                    <label className="flex items-center gap-3 cursor-pointer group">
                      <input
                        type="checkbox"
                        checked={profile.notificacoesPush}
                        onChange={(e) => handleInputChange("notificacoesPush", e.target.checked)}
                        className="w-5 h-5 text-accent-500 border-gray-300 rounded focus:ring-2 focus:ring-accent-500"
                      />
                      <div>
                        <span className="text-gray-900 font-medium">Notificações Push</span>
                        <p className="text-sm text-gray-600">Receba notificações no navegador</p>
                      </div>
                    </label>
                  </div>
                </div>

                {/* Segurança — troca de senha */}
                <div className="bg-white rounded-xl border border-gray-200 p-6 md:p-8">
                  <PasswordChangeForm />
                </div>

                {/* Botão Salvar */}
                <div className="pt-4">
                  <motion.div
                    whileHover={{ scale: isSaving ? 1 : 1.02 }}
                    whileTap={{ scale: isSaving ? 1 : 0.98 }}
                  >
                    <button
                      type="submit"
                      disabled={isSaving}
                      className="w-full md:w-auto px-10 py-4 bg-accent-500 text-white font-semibold rounded-lg hover:bg-accent-600 transition-all duration-300 shadow-lg hover:shadow-xl hover:-translate-y-0.5 focus:outline-none focus:ring-4 focus:ring-accent-500/50 disabled:opacity-50 disabled:cursor-not-allowed text-base flex items-center justify-center gap-2"
                    >
                      <Save className="w-5 h-5" />
                      {isSaving ? "Salvando..." : "Salvar Alterações"}
                    </button>
                  </motion.div>
                </div>
              </form>
            </motion.div>
          </div>
        </section>
    </div>
  );
}


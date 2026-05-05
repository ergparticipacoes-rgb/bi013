"use client";

import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, MessageCircle, HelpCircle, ChevronDown, CheckCircle, X } from "lucide-react";
import { useState } from "react";

const faqs = [
  {
    q: "Como anunciar meu imóvel gratuitamente?",
    a: "Acesse 'Anunciar Agora', escolha 'Sou Particular' e cadastre seu imóvel em poucos minutos. O anúncio é publicado rapidamente e pode alcançar ainda mais pessoas com opções de visibilidade ampliada.",
  },
  {
    q: "Quais são os planos e como escolher o ideal?",
    a: "Oferecemos três opções — Start, Pro e Elite — para atender diferentes perfis e objetivos. Cada plano amplia alcance e resultados. Consulte os detalhes na página /planos.",
  },
  {
    q: "Sou corretor ou imobiliária — vale a pena?",
    a: "Sim! A Busca Imóveis 013 gera leads reais, oferece relatórios de desempenho e reforça sua presença profissional na região 013. É a plataforma certa para quem busca mais vendas e reconhecimento.",
  },
  {
    q: "Como funciona o destaque premium?",
    a: "O destaque faz seu imóvel aparecer nas primeiras posições e com identificação visual especial, aumentando visualizações e contatos de forma comprovada.",
  },
  {
    q: "A Busca Imóveis 013 é segura?",
    a: "Sim. Toda a infraestrutura é protegida por tecnologia em nuvem de alto nível (MongoDB Atlas + Vercel Edge), com validação de perfis e monitoramento antifraude. Segurança, privacidade e transparência são compromissos permanentes da Busca Imóveis 013.",
  },
  {
    q: "Posso anunciar imóveis em várias cidades?",
    a: "Sim! A Busca Imóveis 013 atende todas as cidades do DDD 013, incluindo Santos, Guarujá, Praia Grande, São Vicente e outras do Litoral Sul-SP.",
  },
];

export default function SuportePage() {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);
  
  const [formData, setFormData] = useState({
    nome: "",
    email: "",
    telefone: "",
    assunto: "",
    mensagem: "",
  });

  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  // Validação de nome completo (mínimo 2 palavras, cada uma com 2+ caracteres)
  const validateNome = (nome: string): boolean => {
    const trimmed = nome.trim();
    if (trimmed.length < 4) return false; // Mínimo de 4 caracteres total
    
    const palavras = trimmed.split(/\s+/).filter(p => p.length > 0);
    if (palavras.length < 2) return false; // Deve ter pelo menos 2 palavras
    
    // Cada palavra deve ter pelo menos 2 caracteres
    return palavras.every(palavra => palavra.length >= 2);
  };

  // Validação de email
  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return emailRegex.test(email);
  };

  // Validação de telefone (aceita diversos formatos brasileiros)
  const validatePhone = (phone: string): boolean => {
    // Remove caracteres não numéricos
    const cleanPhone = phone.replace(/\D/g, '');
    // Aceita telefone com DDD (10 ou 11 dígitos)
    if (cleanPhone.length < 10 || cleanPhone.length > 11) return false;
    
    // Validar também com regex de formato
    const phoneRegex = /^\(?\d{2}\)?[\s-]?\d{4,5}-?\d{4}$/;
    return phoneRegex.test(phone);
  };

  // Validar todos os campos
  const validateFields = () => {
    const newErrors: { [key: string]: string } = {};

    // Nome
    if (!formData.nome.trim()) {
      newErrors.nome = "Nome é obrigatório";
    } else if (!validateNome(formData.nome)) {
      newErrors.nome = "Por favor, insira seu nome completo (nome e sobrenome).";
    }

    // Email
    if (!formData.email.trim()) {
      newErrors.email = "E-mail é obrigatório";
    } else if (!validateEmail(formData.email)) {
      newErrors.email = "Insira um endereço de e-mail válido (ex: nome@dominio.com).";
    }

    // Telefone
    if (!formData.telefone.trim()) {
      newErrors.telefone = "Telefone é obrigatório";
    } else if (!validatePhone(formData.telefone)) {
      newErrors.telefone = "Digite um número de telefone válido com DDD (ex: (13) 91234-5678).";
    }

    // Mensagem
    if (!formData.mensagem.trim()) {
      newErrors.mensagem = "Mensagem é obrigatória";
    } else if (formData.mensagem.trim().length < 20) {
      newErrors.mensagem = "Sua mensagem deve conter pelo menos 20 caracteres.";
    } else if (formData.mensagem.trim().length > 1000) {
      newErrors.mensagem = "Sua mensagem não pode exceder 1000 caracteres.";
    }

    return newErrors;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    setIsSubmitting(true);

    // Validações completas
    const newErrors = validateFields();

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      setIsSubmitting(false);
      return;
    }

    try {
      // Enviar para API
      const response = await fetch("/api/contato", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...formData,
          origem: "suporte",
          pagina: "/suporte",
        }),
      });

      const payload = await response.json().catch(() => ({}));
      if (!response.ok || !payload.success) {
        const msg =
          typeof payload.error === "string"
            ? payload.error
            : "Não foi possível enviar sua mensagem.";
        throw new Error(msg);
      }

      // Sucesso
      setSubmitSuccess(true);
      setFormData({ nome: "", email: "", telefone: "", assunto: "", mensagem: "" });
      setErrors({});
      
      // Não resetar automaticamente - o usuário fecha o popup manualmente
    } catch (error) {
      setErrors({
        submit:
          error instanceof Error
            ? error.message
            : "Não foi possível enviar sua mensagem. Verifique os campos e tente novamente.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Validar campos em tempo real (onBlur)
  const handleBlur = (field: string) => {
    const newErrors = validateFields();
    if (newErrors[field]) {
      setErrors(prev => ({ ...prev, [field]: newErrors[field] }));
    } else {
      setErrors(prev => {
        const updated = { ...prev };
        delete updated[field];
        return updated;
      });
    }
  };

  // Verificar se o formulário está válido
  const isFormValid = () => {
    const validationErrors = validateFields();
    return Object.keys(validationErrors).length === 0;
  };

  return (
    <main className="min-h-screen bg-white transition-colors duration-500 ease-in-out">
      {/* Header */}
      <section className="bg-neutral013soft py-12 md:py-16 border-b border-gray-200/50">
        <div className="max-w-7xl mx-auto px-6 md:px-10 lg:px-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.25, 0.1, 0.25, 1] }}
          >
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-playfair font-semibold text-gray-900 mb-4 leading-tight text-center">
              Suporte e Ajuda
            </h1>
            <div className="text-lg md:text-xl text-gray-700 max-w-3xl mx-auto leading-relaxed text-center space-y-2">
              <p>
                Estamos aqui para ajudar você.
              </p>
              <p>
                Encontre respostas rápidas ou entre em contato conosco.
              </p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* FAQs */}
      <section className="py-16 md:py-20 px-6 md:px-10 lg:px-20 bg-white">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12 md:mb-16">
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: [0.25, 0.1, 0.25, 1] }}
              viewport={{ once: true, amount: 0.2 }}
            >
              <div className="inline-flex items-center justify-center w-16 h-16 bg-accent-500/10 rounded-full mb-4">
                <HelpCircle className="w-8 h-8 text-accent-500" />
              </div>
              <h2 className="text-3xl md:text-4xl font-playfair font-semibold text-gray-900 mb-4">
                Perguntas Frequentes
              </h2>
              <p className="text-gray-600 text-base md:text-lg">
                Encontre respostas rápidas para as dúvidas mais comuns
              </p>
            </motion.div>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, index) => (
              <div
                key={index}
                className={`bg-neutral013soft rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 p-5 md:p-6 cursor-pointer border border-neutral-200/50 ${openFaqIndex === index ? 'ring-2 ring-accent-500' : ''}`}
              >
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1, duration: 0.5 }}
                  viewport={{ once: true, amount: 0.2 }}
                >
                <button
                  onClick={() => setOpenFaqIndex(openFaqIndex === index ? null : index)}
                  className="w-full flex justify-between items-start gap-4 text-left font-bold text-gray-900 text-base md:text-lg leading-tight cursor-pointer focus:outline-none focus:ring-2 focus:ring-accent-500 rounded-lg p-1 -m-1 transition-colors duration-300 hover:text-accent-600"
                  aria-expanded={openFaqIndex === index}
                >
                  <span className={`flex-1 ${openFaqIndex === index ? 'text-accent-600' : ''}`}>{faq.q}</span>
                  <ChevronDown className={`w-5 h-5 text-gray-900 flex-shrink-0 mt-0.5 transition-transform duration-300 ${openFaqIndex === index ? 'rotate-180 text-accent-600' : ''}`} />
                </button>
                <AnimatePresence>
                  {openFaqIndex === index && (
                    <div className="mt-4 text-gray-700 leading-relaxed text-sm md:text-base pl-2">
                      <motion.p
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                      >
                        {faq.a}
                      </motion.p>
                    </div>
                  )}
                </AnimatePresence>
                </motion.div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Formulário de Contato */}
      <section className="py-16 md:py-20 px-6 md:px-10 lg:px-20 bg-neutral013soft">
        <div className="max-w-3xl mx-auto">
          <div className="bg-white rounded-2xl shadow-xl border border-gray-200/60 p-8 md:p-10">
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: [0.25, 0.1, 0.25, 1] }}
              viewport={{ once: true, amount: 0.2 }}
            >
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-accent-500/10 rounded-full mb-4">
                <MessageCircle className="w-8 h-8 text-accent-500" />
              </div>
              <h2 className="text-3xl md:text-4xl font-playfair font-semibold text-gray-900 mb-2">
                Fale Conosco
              </h2>
              <p className="text-gray-600 text-base md:text-lg">
                Envie sua mensagem e responderemos o mais rápido possível
              </p>
            </div>

            {errors.submit && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-800 text-center">
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  {errors.submit}
                </motion.div>
              </div>
            )}

            <form id="form-contato" onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label htmlFor="nome" className="block text-sm font-medium text-gray-700 mb-2">
                  Nome completo
                </label>
                <input
                  type="text"
                  id="nome"
                  value={formData.nome}
                  onChange={(e) => {
                    setFormData({ ...formData, nome: e.target.value });
                    if (errors.nome) {
                      const updatedErrors = { ...errors };
                      delete updatedErrors.nome;
                      setErrors(updatedErrors);
                    }
                  }}
                  onBlur={() => handleBlur('nome')}
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-accent-500 focus:border-transparent transition-all duration-200 ${
                    errors.nome ? 'border-red-500 bg-red-50/50' : 'border-gray-300'
                  }`}
                  required
                />
                {errors.nome && <p className="mt-1 text-sm text-red-600">{errors.nome}</p>}
              </div>

              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                  E-mail
                </label>
                <input
                  type="email"
                  id="email"
                  value={formData.email}
                  onChange={(e) => {
                    setFormData({ ...formData, email: e.target.value });
                    if (errors.email) {
                      const updatedErrors = { ...errors };
                      delete updatedErrors.email;
                      setErrors(updatedErrors);
                    }
                  }}
                  onBlur={() => handleBlur('email')}
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-accent-500 focus:border-transparent transition-all duration-200 ${
                    errors.email ? 'border-red-500 bg-red-50/50' : 'border-gray-300'
                  }`}
                  required
                />
                {errors.email && <p className="mt-1 text-sm text-red-600">{errors.email}</p>}
              </div>

              <div>
                <label htmlFor="telefone" className="block text-sm font-medium text-gray-700 mb-2">
                  Telefone
                </label>
                <input
                  type="tel"
                  id="telefone"
                  value={formData.telefone}
                  onChange={(e) => {
                    // Formatar telefone enquanto digita
                    let value = e.target.value.replace(/\D/g, '');
                    if (value.length > 11) value = value.slice(0, 11);
                    
                    // Formatar: (XX) XXXXX-XXXX ou (XX) XXXX-XXXX
                    if (value.length > 10) {
                      value = value.replace(/^(\d{2})(\d{5})(\d{4}).*/, '($1) $2-$3');
                    } else if (value.length > 6) {
                      value = value.replace(/^(\d{2})(\d{4})(\d{0,4}).*/, '($1) $2-$3');
                    } else if (value.length > 2) {
                      value = value.replace(/^(\d{2})(\d{0,5})/, '($1) $2');
                    } else if (value.length > 0) {
                      value = value.replace(/^(\d*)/, '($1');
                    }
                    
                    setFormData({ ...formData, telefone: value });
                    if (errors.telefone) {
                      const updatedErrors = { ...errors };
                      delete updatedErrors.telefone;
                      setErrors(updatedErrors);
                    }
                  }}
                  onBlur={() => handleBlur('telefone')}
                  placeholder="(13) 99999-9999"
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-accent-500 focus:border-transparent transition-all duration-200 ${
                    errors.telefone ? 'border-red-500 bg-red-50/50' : 'border-gray-300'
                  }`}
                  required
                />
                {errors.telefone && <p className="mt-1 text-sm text-red-600">{errors.telefone}</p>}
              </div>

              <div>
                <label htmlFor="assunto" className="block text-sm font-medium text-gray-700 mb-2">
                  Assunto <span className="text-gray-400 font-normal text-xs">(opcional)</span>
                </label>
                <input
                  type="text"
                  id="assunto"
                  value={formData.assunto}
                  onChange={(e) => {
                    setFormData({ ...formData, assunto: e.target.value });
                    if (errors.assunto) {
                      const updatedErrors = { ...errors };
                      delete updatedErrors.assunto;
                      setErrors(updatedErrors);
                    }
                  }}
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-accent-500 focus:border-transparent transition-all duration-200 ${
                    errors.assunto ? 'border-red-500 bg-red-50/50' : 'border-gray-300'
                  }`}
                />
                {errors.assunto && <p className="mt-1 text-sm text-red-600">{errors.assunto}</p>}
              </div>

              <div>
                <label htmlFor="mensagem" className="block text-sm font-medium text-gray-700 mb-2">
                  Mensagem
                </label>
                <textarea
                  id="mensagem"
                  rows={6}
                  value={formData.mensagem}
                  onChange={(e) => {
                    setFormData({ ...formData, mensagem: e.target.value });
                    if (errors.mensagem) {
                      const updatedErrors = { ...errors };
                      delete updatedErrors.mensagem;
                      setErrors(updatedErrors);
                    }
                  }}
                  onBlur={() => handleBlur('mensagem')}
                  maxLength={1000}
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-accent-500 focus:border-transparent transition-all duration-200 resize-none ${
                    errors.mensagem ? 'border-red-500 bg-red-50/50' : 'border-gray-300'
                  }`}
                  required
                />
                <div className="flex justify-between items-center mt-1">
                  {errors.mensagem ? (
                    <p className="text-sm text-red-600">{errors.mensagem}</p>
                  ) : (
                    <p className="text-xs text-gray-500">
                      {formData.mensagem.trim().length < 20 
                        ? `Mínimo de 20 caracteres (${formData.mensagem.trim().length}/20)`
                        : `${formData.mensagem.trim().length}/1000 caracteres`
                      }
                    </p>
                  )}
                  {!errors.mensagem && formData.mensagem.trim().length >= 20 && (
                    <p className="text-xs text-gray-400">{1000 - formData.mensagem.trim().length} restantes</p>
                  )}
                </div>
                {errors.mensagem && <p className="mt-1 text-sm text-red-600">{errors.mensagem}</p>}
              </div>

              <button
                type="submit"
                disabled={isSubmitting || !isFormValid()}
                className="w-full bg-gradient-to-r from-accent-500 to-accent-600 text-white font-bold py-3.5 px-6 rounded-lg hover:from-accent-600 hover:to-accent-700 transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-[1.02] focus:outline-none focus:ring-4 focus:ring-accent-500/50 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 disabled:hover:shadow-lg"
                style={{ fontWeight: 700 }}
              >
                {isSubmitting ? 'Enviando...' : 'Enviar Mensagem'}
              </button>
            </form>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Link Voltar - posicionado no final, à esquerda */}
      <section className="py-8 px-6 md:px-10 lg:px-20 bg-white">
        <div className="max-w-7xl mx-auto">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-gray-600 hover:text-primary transition-colors duration-300 text-sm md:text-base font-medium"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Voltar para Home</span>
          </Link>
        </div>
      </section>

      {/* Popup de Mensagem Enviada */}
      <AnimatePresence>
        {submitSuccess && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
              onClick={() => setSubmitSuccess(false)}
              style={{ pointerEvents: 'auto' }}
            />
            
            {/* Modal */}
            <div
              className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none"
              onClick={(e: React.MouseEvent) => e.stopPropagation()}
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                transition={{ 
                  type: "spring",
                  stiffness: 300,
                  damping: 30
                }}
                className="pointer-events-auto"
              >
              <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8 relative">
                {/* Botão fechar */}
                <button
                  onClick={() => setSubmitSuccess(false)}
                  className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
                  aria-label="Fechar"
                >
                  <X className="w-6 h-6" />
                </button>

                {/* Conteúdo */}
                <div className="text-center">
                  {/* Ícone de sucesso */}
                  <div className="mx-auto w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-6">
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ 
                        type: "spring",
                        stiffness: 200,
                        damping: 15,
                        delay: 0.1
                      }}
                    >
                      <CheckCircle className="w-12 h-12 text-green-500" />
                    </motion.div>
                  </div>

                  {/* Título */}
                  <h3 className="text-2xl md:text-3xl font-playfair font-semibold text-gray-900 mb-3">
                    Mensagem enviada!
                  </h3>

                  {/* Descrição */}
                  <p className="text-gray-600 text-base md:text-lg mb-6 leading-relaxed">
                    Recebemos sua mensagem com sucesso. Nossa equipe entrará em contato em breve.
                  </p>

                  {/* Botão de ação */}
                  <button
                    onClick={() => setSubmitSuccess(false)}
                    className="w-full bg-gradient-to-r from-accent-500 to-accent-600 text-white font-bold py-3.5 px-6 rounded-lg hover:from-accent-600 hover:to-accent-700 transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-[1.02] focus:outline-none focus:ring-4 focus:ring-accent-500/50"
                    style={{ fontWeight: 700 }}
                  >
                    Entendi, obrigado!
                  </button>
                </div>
              </div>
              </motion.div>
            </div>
          </>
        )}
      </AnimatePresence>
    </main>
  );
}

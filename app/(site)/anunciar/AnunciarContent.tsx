"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { User, Briefcase } from "lucide-react";

export default function AnunciarContent() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      <section className="w-full bg-gradient-to-b from-[#0E3A59] via-[#0E3A59] to-[#0a2d47] py-16 text-center text-white md:py-20">
        <div className="mx-auto max-w-4xl px-6">
          <h1 className="mb-4 text-4xl font-bold md:text-5xl">
            Anuncie seu imóvel na Busca Imóveis 013
          </h1>
          <p className="mx-auto max-w-2xl text-lg text-gray-200 md:text-xl">
            Para proprietários, corretores e imobiliárias na Baixada Santista
          </p>
        </div>
      </section>

      <section className="border-b border-gray-200 bg-white px-6 py-14 md:py-16">
        <div className="mx-auto max-w-5xl">
          <h2 className="text-center text-2xl font-bold text-gray-900 md:text-3xl">
            Como você deseja anunciar?
          </h2>

          <div className="mt-10 grid gap-8 md:grid-cols-2">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="flex flex-col rounded-2xl border-2 border-gray-200 bg-white p-8 shadow-lg"
            >
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary-100 text-primary-700">
                <User className="h-6 w-6" aria-hidden />
              </div>
              <h3 className="text-xl font-bold text-gray-900">Particular</h3>
              <ul className="mt-4 flex-1 space-y-2 text-sm text-gray-600">
                <li>Ideal para quem quer anunciar 1 imóvel</li>
                <li>Cadastro simples</li>
                <li>Publicação inicial gratuita</li>
                <li>Opções de destaque depois</li>
              </ul>
              <Link
                href="/auth/register?type=particular"
                className="mt-8 inline-flex items-center justify-center rounded-xl border-2 border-[#0E3A59] bg-[#0E3A59] px-6 py-3.5 text-center font-semibold text-white shadow-md transition hover:bg-[#0c3250]"
              >
                Anunciar como particular
              </Link>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.08 }}
              className="flex flex-col rounded-2xl border-2 border-[#0E3A59]/30 bg-gradient-to-b from-white to-gray-50/80 p-8 shadow-lg"
            >
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-accent-500/15 text-accent-700">
                <Briefcase className="h-6 w-6" aria-hidden />
              </div>
              <h3 className="text-xl font-bold text-gray-900">Profissional</h3>
              <ul className="mt-4 flex-1 space-y-2 text-sm text-gray-600">
                <li>Para corretores e imobiliárias</li>
                <li>Anuncie vários imóveis</li>
                <li>Painel profissional completo</li>
                <li>Planos a partir de R$49/mês</li>
              </ul>
              <Link
                href="/planos"
                className="mt-8 inline-flex items-center justify-center rounded-xl border-2 border-accent-500 bg-accent-500 px-6 py-3.5 text-center font-semibold text-white shadow-md transition hover:bg-accent-600"
              >
                Anunciar como profissional
              </Link>
            </motion.div>
          </div>

          <p className="mt-10 text-center text-xs text-gray-500 md:text-sm">
            Profissionais: veja planos e condições em seguida; o cadastro vem na hora de contratar
          </p>
        </div>
      </section>
    </div>
  );
}

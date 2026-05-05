"use client";

import Link from "next/link";
import { User, Briefcase } from "lucide-react";

export default function SelectProfilePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-[#0E3A59] to-[#0a2d47] px-4 py-12 text-white">
      <h1 className="text-center font-serif text-2xl font-semibold md:text-3xl">
        Como você quer anunciar?
      </h1>
      <p className="mt-2 max-w-md text-center text-sm text-white/75">
        Escolha um perfil para direcionar seu cadastro. Você pode completar os dados depois.
      </p>
      <div className="mt-10 flex w-full max-w-md flex-col gap-4">
        <Link
          href="/auth/register?type=particular"
          className="flex items-center gap-4 rounded-2xl border border-white/15 bg-white/10 px-5 py-4 backdrop-blur transition hover:bg-white/15"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent-500/20 text-accent-300">
            <User className="h-6 w-6" />
          </div>
          <div className="text-left">
            <span className="font-semibold">Particular</span>
            <p className="text-sm text-white/70">Um imóvel no plano gratuito</p>
          </div>
        </Link>
        <Link
          href="/planos"
          className="flex items-center gap-4 rounded-2xl border border-white/15 bg-white/10 px-5 py-4 backdrop-blur transition hover:bg-white/15"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent-500/20 text-accent-300">
            <Briefcase className="h-6 w-6" />
          </div>
          <div className="text-left">
            <span className="font-semibold">Profissional</span>
            <p className="text-sm text-white/70">Corretor ou imobiliária — veja planos antes do cadastro</p>
          </div>
        </Link>
      </div>
      <Link href="/auth/login" className="mt-8 text-sm text-white/60 underline hover:text-white">
        Voltar ao login
      </Link>
    </main>
  );
}

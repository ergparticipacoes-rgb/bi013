import { Facebook, Instagram, Linkedin } from "lucide-react";

import Link from "next/link";



export default function Footer() {

  return (

    <footer className="bg-primary-900 text-white py-10 md:py-16 mt-20">

      <div className="max-w-7xl mx-auto px-6 md:px-10 grid sm:grid-cols-2 md:grid-cols-4 gap-8 md:gap-10">

        <div>

          <h3 className="text-2xl font-semibold mb-4 text-accent-500">

            Busca Imóveis 013

          </h3>

          <p className="text-sm opacity-90 leading-relaxed">

            A experiência premium em imóveis da Baixada Santista.  

            Tecnologia, confiança e design reunidos em um só lugar.

          </p>

        </div>



        <div>

          <h4 className="text-lg font-semibold mb-3">Navegação</h4>

          <ul className="space-y-2 text-sm opacity-90">

            <li><Link href="/imoveis" className="hover:text-accent-500">Buscar Imóveis</Link></li>

            <li><Link href="/anunciar" className="hover:text-accent-500">Anunciar</Link></li>

            <li><Link href="/suporte" className="hover:text-accent-500">Suporte</Link></li>

          </ul>

        </div>



        <div>

          <h4 className="text-lg font-semibold mb-3">Institucional</h4>

          <ul className="space-y-2 text-sm opacity-90">

            <li><Link href="#">Sobre nós</Link></li>

            <li><Link href="#">Política de privacidade</Link></li>

            <li><Link href="#">Termos de uso</Link></li>

          </ul>

        </div>



        <div>

          <h4 className="text-lg font-semibold mb-3">Siga-nos</h4>

          <div className="flex gap-4">

            <Facebook className="w-5 h-5 hover:text-accent-500 cursor-pointer" />

            <Instagram className="w-5 h-5 hover:text-accent-500 cursor-pointer" />

            <Linkedin className="w-5 h-5 hover:text-accent-500 cursor-pointer" />

          </div>

        </div>

      </div>

      <div className="border-t border-primary-700 mt-10 pt-6 text-center text-sm opacity-70">

        © 2025 Busca Imóveis 013 — Todos os direitos reservados.

      </div>

    </footer>

  );

}

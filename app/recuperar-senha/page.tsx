import Link from "next/link";
import { DEFAULT_WHATSAPP_BUSINESS_E164 } from "@/lib/whatsapp";

export default function RecuperarSenhaPage() {
  const supportUrl = `https://wa.me/${DEFAULT_WHATSAPP_BUSINESS_E164}`;

  return (
    <main className="mx-auto flex min-h-[60vh] w-full max-w-2xl flex-col justify-center px-4 py-12">
      <h1 className="text-2xl font-semibold">Recuperacao de senha</h1>
      <p className="mt-4 text-sm text-gray-700">
        Por seguranca, a recuperacao automatica ainda nao esta disponivel.
      </p>
      <p className="mt-2 text-sm text-gray-700">
        Entre em contato com o suporte do Busca Imoveis 013 para redefinir seu acesso.
      </p>
      <div className="mt-6">
        <Link
          href={supportUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex rounded-md bg-[#0E3A59] px-4 py-2 text-sm font-medium text-white"
        >
          Falar com suporte no WhatsApp
        </Link>
      </div>
    </main>
  );
}

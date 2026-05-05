import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Busca personalizada — Busca Imóveis 013",
  description:
    "Informe o perfil do imóvel que você procura e receba opções alinhadas, com apoio da equipe Busca Imóveis 013 e corretores parceiros.",
  alternates: {
    canonical: "/busca-personalizada",
  },
};

export default function BuscaPersonalizadaLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      {children}
      <footer className="border-t border-white/5 bg-[#061525]">
        <div className="px-4 py-6 text-center text-sm text-white/40 sm:px-6">
          © {new Date().getFullYear()} Busca Imóveis 013. Todos os direitos reservados.
        </div>
      </footer>
    </>
  );
}

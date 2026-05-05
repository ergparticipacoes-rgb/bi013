"use client";

import { Settings } from "lucide-react";

export default function AdminConfiguracoesPage() {
  return (
    <div className="bg-gray-50 px-4 py-8 md:px-8">
      <div className="mx-auto max-w-lg">
        <div className="mb-6 flex items-center gap-3">
          <Settings className="h-8 w-8 text-gray-700" />
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Configurações</h2>
            <p className="text-sm text-gray-600">Preferências do painel administrativo.</p>
          </div>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-8 text-sm text-gray-600 shadow-sm">
          Placeholder: integrações, equipe, e-mail transacional e chaves de API serão definidos aqui.
        </div>
      </div>
    </div>
  );
}

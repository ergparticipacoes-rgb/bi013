"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Loader2, ArrowLeft } from "lucide-react";
import { CARACTERISTICAS_OPCOES, sanitizeCaracteristicas } from "@/lib/property-caracteristicas";

const TIPOS = [
  "Apartamento",
  "Casa",
  "Sobrado",
  "Cobertura",
  "Kitnet",
  "Terreno",
  "Comercial",
  "Studio",
] as const;

type Doc = {
  _id: string;
  titulo: string;
  descricao?: string;
  cidade: string;
  bairro?: string;
  tipo: string;
  finalidade: string;
  valor: number;
  quartos?: number;
  banheiros?: number;
  vagas?: number;
  metragem?: number;
  imagemCapa: string;
  caracteristicas?: string[];
  isDemo?: boolean;
};

export default function EditarImovelAdminPage() {
  const params = useParams();
  const router = useRouter();
  const id = typeof params?.id === "string" ? params.id : "";
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState<Doc | null>(null);
  const [finalidadeUi, setFinalidadeUi] = useState<"venda" | "aluguel" | "temporada">("venda");

  const load = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/imoveis/${id}`, { credentials: "include" });
      const data = await res.json();
      if (!res.ok || !data.success || !data.document) {
        setError(data.error || "Não foi possível carregar o imóvel.");
        setForm(null);
        return;
      }
      const d = data.document as Record<string, unknown>;
      const fin = String(d.finalidade ?? "venda");
      const uiFin =
        fin === "locacao" ? "aluguel" : fin === "temporada" ? "temporada" : "venda";
      setFinalidadeUi(uiFin);
      setForm({
        _id: String(d._id),
        titulo: String(d.titulo ?? ""),
        descricao: String(d.descricao ?? ""),
        cidade: String(d.cidade ?? ""),
        bairro: String(d.bairro ?? ""),
        tipo: String(d.tipo ?? "Apartamento"),
        finalidade: fin,
        valor: Number(d.valor) || 0,
        quartos: Number(d.quartos) || 0,
        banheiros: Number(d.banheiros) || 0,
        vagas: Number(d.vagas) || 0,
        metragem: Number(d.metragem) || 0,
        imagemCapa: String(d.imagemCapa ?? "/img/capas/capa-1.webp"),
        caracteristicas: sanitizeCaracteristicas(d.caracteristicas),
        isDemo: Boolean(d.isDemo),
      });
    } catch {
      setError("Erro ao carregar.");
      setForm(null);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void load();
  }, [load]);

  const toggleCaracteristica = (value: string) => {
    if (!form) return;
    const current = form.caracteristicas ?? [];
    setForm({
      ...form,
      caracteristicas: current.includes(value)
        ? current.filter((item) => item !== value)
        : [...current, value],
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;
    setSaving(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/imoveis/${id}`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          titulo: form.titulo,
          descricao: form.descricao,
          cidade: form.cidade,
          bairro: form.bairro,
          tipo: form.tipo,
          finalidade: finalidadeUi,
          valor: form.valor,
          quartos: form.quartos,
          banheiros: form.banheiros,
          vagas: form.vagas,
          metragem: form.metragem,
          imagemCapa: form.imagemCapa,
          caracteristicas: form.caracteristicas ?? [],
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.error || "Erro ao salvar.");
        return;
      }
      router.push("/dashboard/imoveis");
    } catch {
      setError("Erro ao salvar.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center bg-neutral013soft">
        <Loader2 className="h-8 w-8 animate-spin text-accent-600" />
      </div>
    );
  }

  if (!form) {
    return (
      <div className="mx-auto max-w-2xl p-8">
        <p className="text-red-600">{error || "Imóvel não encontrado."}</p>
        <Link href="/dashboard/imoveis" className="mt-4 inline-flex items-center gap-2 text-accent-700">
          <ArrowLeft className="h-4 w-4" /> Voltar à lista
        </Link>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-neutral013soft p-6 md:p-10">
      <div className="mx-auto max-w-3xl">
        <Link
          href="/dashboard/imoveis"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-accent-700"
        >
          <ArrowLeft className="h-4 w-4" /> Voltar
        </Link>

        <h1 className="font-playfair text-2xl font-bold text-gray-900 md:text-3xl">Editar imóvel</h1>
        {form.isDemo && (
          <span className="mt-2 inline-block rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800">
            Demo
          </span>
        )}

        {error && (
          <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</div>
        )}

        <form onSubmit={handleSave} className="mt-8 space-y-6 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <div>
            <label className="block text-sm font-medium text-gray-700">Título</label>
            <input
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2"
              value={form.titulo}
              onChange={(e) => setForm({ ...form, titulo: e.target.value })}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Descrição</label>
            <textarea
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2"
              rows={4}
              value={form.descricao}
              onChange={(e) => setForm({ ...form, descricao: e.target.value })}
            />
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-gray-700">Cidade</label>
              <input
                className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2"
                value={form.cidade}
                onChange={(e) => setForm({ ...form, cidade: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Bairro</label>
              <input
                className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2"
                value={form.bairro}
                onChange={(e) => setForm({ ...form, bairro: e.target.value })}
              />
            </div>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-gray-700">Tipo</label>
              <select
                className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2"
                value={form.tipo}
                onChange={(e) => setForm({ ...form, tipo: e.target.value })}
              >
                {TIPOS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Finalidade</label>
              <select
                className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2"
                value={finalidadeUi}
                onChange={(e) =>
                  setFinalidadeUi(e.target.value as "venda" | "aluguel" | "temporada")
                }
              >
                <option value="venda">Venda</option>
                <option value="aluguel">Aluguel</option>
                <option value="temporada">Temporada</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Valor (R$)</label>
            <input
              type="number"
              min={0}
              step={1}
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2"
              value={form.valor}
              onChange={(e) => setForm({ ...form, valor: Number(e.target.value) })}
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {(
              [
                ["Quartos", "quartos"],
                ["Banheiros", "banheiros"],
                ["Vagas", "vagas"],
                ["Área (m²)", "metragem"],
              ] as const
            ).map(([label, key]) => (
              <div key={key}>
                <label className="block text-sm font-medium text-gray-700">{label}</label>
                <input
                  type="number"
                  min={0}
                  className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2"
                  value={form[key] ?? 0}
                  onChange={(e) =>
                    setForm({ ...form, [key]: Number(e.target.value) } as Doc)
                  }
                />
              </div>
            ))}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">URL da imagem de capa</label>
            <input
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 font-mono text-sm"
              value={form.imagemCapa}
              onChange={(e) => setForm({ ...form, imagemCapa: e.target.value })}
              required
            />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">Características do imóvel</label>
            <div className="flex flex-wrap gap-2">
              {CARACTERISTICAS_OPCOES.map((item) => {
                const active = (form.caracteristicas ?? []).includes(item.value);
                return (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => toggleCaracteristica(item.value)}
                    className={`rounded-full border px-3 py-1.5 text-sm transition-colors ${
                      active
                        ? "border-[#D8B34A] bg-[#E8C96A]/35 text-gray-900"
                        : "border-gray-300 bg-white text-gray-700 hover:border-[#D8B34A]/60 hover:bg-[#E8C96A]/10"
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-lg bg-accent-600 px-6 py-3 font-semibold text-white hover:bg-accent-700 disabled:opacity-60"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            Salvar alterações
          </button>
        </form>
      </div>
    </main>
  );
}

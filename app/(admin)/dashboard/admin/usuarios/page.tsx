"use client";

import { useCallback, useEffect, useState } from "react";
import { UserCircle, Trash2, RefreshCw, UserPlus, Pencil, X, MessageCircle } from "lucide-react";
import {
  PRO_PLANOS_ADMIN_OPTIONS,
  normalizeProPlanoForAdminSelect,
  type ProPlanoComercialId,
} from "@/lib/pro-plan-ui";
import { isOfficialProPlan } from "@/lib/pro-plans-catalog";
import SignupPasswordField from "@/components/auth/SignupPasswordField";
import { generateWhatsAppLink, normalizeWhatsAppPhone } from "@/lib/whatsapp";
import { getMensagemParticular, getMensagemProfissional } from "@/lib/whatsapp-messages";
import { emitUiFeedback } from "@/lib/ui-feedback";

type CapacityMode = "plan" | "custom" | "unlimited";

type UserRow = {
  id: string;
  clientCode?: string | null;
  nome: string;
  email: string;
  telefone: string;
  whatsapp?: string;
  role: string;
  plano: string | null;
  limite_imoveis: number;
  imoveis_ilimitados?: boolean;
  limite_imoveis_customizado?: number | null;
  status: string;
  contactStatus?: "pending" | "done" | null;
  lastContactAt?: string | null;
  createdAt?: string;
};

export default function AdminUsuariosPage() {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [form, setForm] = useState({
    nome: "",
    email: "",
    password: "",
    telefone: "",
    role: "particular" as "particular" | "profissional" | "admin",
    plano: "",
    cpf: "",
    cidade: "",
    creci: "",
    tipo_profissional: "corretor" as "corretor" | "imobiliaria",
    cnpj: "",
    proPlano: "" as ProPlanoComercialId,
    capacityMode: "plan" as CapacityMode,
    customLimit: "",
  });
  const [editCapacityMode, setEditCapacityMode] = useState<CapacityMode>("plan");
  const [editCustomLimit, setEditCustomLimit] = useState("");
  const [editPlano, setEditPlano] = useState<ProPlanoComercialId>("");

  function capacityModeFromUser(u: UserRow): CapacityMode {
    if (u.imoveis_ilimitados === true) return "unlimited";
    if (typeof u.limite_imoveis_customizado === "number") return "custom";
    return "plan";
  }

  function capacityLabel(u: UserRow): string {
    const mode = capacityModeFromUser(u);
    if (mode === "unlimited") return "Ilimitado";
    if (mode === "custom") return `Customizado (${u.limite_imoveis_customizado ?? 0})`;
    return `Plano (${u.limite_imoveis})`;
  }

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/users", { credentials: "include" });
      const data = await res.json();
      if (data.success && Array.isArray(data.users)) {
        setUsers(data.users);
      } else {
        setUsers([]);
      }
    } catch {
      setUsers([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const planoPayload =
        form.role === "profissional"
          ? form.proPlano === ""
            ? null
            : form.proPlano
          : form.plano.trim() || null;

      if (form.role === "profissional" && form.capacityMode === "plan" && form.proPlano === "") {
        emitUiFeedback("Selecione um plano para usar o limite do plano.", "error");
        return;
      }

      const body: Record<string, unknown> = {
        nome: form.nome.trim(),
        email: form.email.trim(),
        password: form.password,
        telefone: form.telefone.trim(),
        role: form.role,
        plano: planoPayload,
        cidade: form.cidade.trim() || "—",
      };
      if (form.role === "particular") {
        const cpf = form.cpf.trim();
        if (cpf) body.cpf = cpf;
      }
      if (form.role === "profissional") {
        body.tipo_profissional = form.tipo_profissional;
        const creci = form.creci.trim();
        if (creci) body.creci = creci;
        if (form.tipo_profissional === "corretor") {
          const cpf = form.cpf.trim();
          if (cpf) body.cpf = cpf;
        } else {
          const cnpj = form.cnpj.trim();
          if (cnpj) body.cnpj = cnpj;
        }

        if (form.capacityMode === "unlimited") {
          body.imoveis_ilimitados = true;
          body.limite_imoveis_customizado = null;
        } else if (form.capacityMode === "custom") {
          const limit = Number(form.customLimit);
          if (!Number.isFinite(limit) || limit < 0) {
            emitUiFeedback("Informe um limite customizado válido (0 ou maior).", "error");
            return;
          }
          body.imoveis_ilimitados = false;
          body.limite_imoveis_customizado = Math.floor(limit);
        } else {
          body.imoveis_ilimitados = false;
          body.limite_imoveis_customizado = null;
        }
      }
      const res = await fetch("/api/admin/users", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        emitUiFeedback(data.error || "Erro ao criar usuário", "error");
        return;
      }
      emitUiFeedback("Usuário criado com sucesso.", "success");
      setForm({
        nome: "",
        email: "",
        password: "",
        telefone: "",
        role: "particular",
        plano: "",
        cpf: "",
        cidade: "",
        creci: "",
        tipo_profissional: "corretor",
        cnpj: "",
        proPlano: "",
        capacityMode: "plan",
        customLimit: "",
      });
      await load();
    } finally {
      setSaving(false);
    }
  }

  async function handleSaveProPlanAndCapacity(id: string) {
    if (editCapacityMode === "plan" && editPlano === "") {
      emitUiFeedback("Selecione um plano para usar o limite do plano.", "error");
      return;
    }

    const body: Record<string, unknown> = {
      plano: editPlano === "" ? null : editPlano,
    };
    if (editCapacityMode === "unlimited") {
      body.imoveis_ilimitados = true;
      body.limite_imoveis_customizado = null;
    } else if (editCapacityMode === "custom") {
      const limit = Number(editCustomLimit);
      if (!Number.isFinite(limit) || limit < 0) {
        emitUiFeedback("Informe um limite customizado válido (0 ou maior).", "error");
        return;
      }
      body.imoveis_ilimitados = false;
      body.limite_imoveis_customizado = Math.floor(limit);
    } else {
      body.imoveis_ilimitados = false;
      body.limite_imoveis_customizado = null;
    }

    setSaving(true);
    try {
      const res = await fetch(`/api/admin/users/${id}`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        emitUiFeedback(data.error || "Erro ao salvar plano e capacidade.", "error");
        return;
      }
      setEditingUserId(null);
      emitUiFeedback("Plano/capacidade atualizados.", "success");
      await load();
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    try {
      const res = await fetch(`/api/admin/users/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        emitUiFeedback(data.error || "Erro ao excluir", "error");
        return;
      }
      emitUiFeedback("Usuário excluído com sucesso.", "success");
      await load();
    } catch {
      emitUiFeedback("Erro ao excluir", "error");
    }
  }

  async function handleWhatsAppCharge(user: UserRow) {
    const rawPhone = (user.whatsapp || user.telefone || "").trim();
    const phone = normalizeWhatsAppPhone(rawPhone);
    if (!phone) {
      emitUiFeedback("Usuário sem telefone/WhatsApp válido.", "error");
      return;
    }

    const dataVencimento = "breve";
    const message =
      user.role === "profissional"
        ? getMensagemProfissional({ nome: user.nome, dataVencimento })
        : getMensagemParticular({ nome: user.nome, dataVencimento, bairro: "sua região" });
    const link = generateWhatsAppLink(phone, message);
    window.open(link, "_blank");

    try {
      await fetch("/api/admin/contact-log", {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user.id, contactStatus: "pending" }),
      });
      await load();
    } catch {
      // Sem impacto no fluxo principal: abrir WhatsApp continua válido.
    }
  }

  return (
    <div className="bg-gray-50 px-4 py-8 md:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent-500/15 text-accent-700">
              <UserCircle className="h-7 w-7" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Usuários da plataforma</h2>
              <p className="text-sm text-gray-600">
                Criar, listar e excluir contas (particular, profissional ou admin).
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => void load()}
            className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50"
          >
            <RefreshCw className="h-4 w-4" />
            Atualizar
          </button>
        </div>

        <form
          onSubmit={handleCreate}
          className="mb-8 rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
        >
          <div className="mb-4 flex items-center gap-2 text-gray-900">
            <UserPlus className="h-5 w-5 text-accent-600" />
            <h3 className="font-semibold">Novo usuário</h3>
          </div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-600">Nome</label>
              <input
                required
                value={form.nome}
                onChange={(e) => setForm((f) => ({ ...f, nome: e.target.value }))}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-600">E-mail</label>
              <input
                required
                type="email"
                name="email"
                autoComplete="email"
                value={form.email}
                onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
              />
            </div>
            <SignupPasswordField
              compact
              label="Senha"
              value={form.password}
              onChange={(password) => setForm((f) => ({ ...f, password }))}
              minLength={6}
            />
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-600">Telefone</label>
              <input
                required
                value={form.telefone}
                onChange={(e) => setForm((f) => ({ ...f, telefone: e.target.value }))}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-600">Tipo</label>
              <select
                value={form.role}
                onChange={(e) => {
                  const r = e.target.value as "particular" | "profissional" | "admin";
                  setForm((f) => ({
                    ...f,
                    role: r,
                    proPlano: r === "profissional" ? f.proPlano : "",
                    plano: r === "profissional" ? "" : f.plano,
                  }));
                }}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
              >
                <option value="particular">Particular</option>
                <option value="profissional">Profissional</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            {form.role !== "profissional" && (
              <div>
                <label className="mb-1 block text-xs font-medium text-gray-600">Plano (opcional)</label>
                <input
                  value={form.plano}
                  onChange={(e) => setForm((f) => ({ ...f, plano: e.target.value }))}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                  placeholder={form.role === "admin" ? "elite, …" : "gratuito, …"}
                />
              </div>
            )}
            {form.role === "particular" && (
              <>
                <div>
                  <label className="mb-1 block text-xs font-medium text-gray-600">
                    CPF <span className="font-normal text-gray-400">(opcional)</span>
                  </label>
                  <input
                    value={form.cpf}
                    onChange={(e) => setForm((f) => ({ ...f, cpf: e.target.value }))}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                    placeholder="Somente números, se informar use 11 dígitos"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-gray-600">Cidade</label>
                  <input
                    value={form.cidade}
                    onChange={(e) => setForm((f) => ({ ...f, cidade: e.target.value }))}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                  />
                </div>
              </>
            )}
            {form.role === "profissional" && (
              <>
                <div>
                  <label className="mb-1 block text-xs font-medium text-gray-600">Tipo profissional</label>
                  <select
                    value={form.tipo_profissional}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        tipo_profissional: e.target.value as "corretor" | "imobiliaria",
                      }))
                    }
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                  >
                    <option value="corretor">Corretor</option>
                    <option value="imobiliaria">Imobiliária</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-gray-600">Cidade</label>
                  <input
                    value={form.cidade}
                    onChange={(e) => setForm((f) => ({ ...f, cidade: e.target.value }))}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                  />
                </div>
                <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm md:col-span-2 lg:col-span-3">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-700">Plano</p>
                  <select
                    value={form.proPlano}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, proPlano: e.target.value as ProPlanoComercialId }))
                    }
                    className="w-full max-w-md rounded-lg border border-gray-300 px-3 py-2 text-sm"
                  >
                    {PRO_PLANOS_ADMIN_OPTIONS.map((opt) => (
                      <option key={opt.id || "none"} value={opt.id}>
                        {opt.id === "" ? opt.label : `${opt.label} — ${opt.hint}`}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="rounded-lg border border-accent-200 bg-accent-50/40 p-4 md:col-span-2 lg:col-span-3">
                  <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-accent-800">
                    Capacidade de anúncios
                  </p>
                  <p className="mb-3 text-xs text-gray-600">
                    Independente do campo Plano acima. Use “limite do plano” apenas quando houver Start, Pro ou Elite
                    selecionado.
                  </p>
                  <div className="space-y-2">
                    <label
                      className={`flex flex-col gap-1 text-sm sm:flex-row sm:items-center sm:gap-2 ${
                        form.proPlano === "" ? "text-gray-400" : "text-gray-700"
                      }`}
                    >
                      <span className="inline-flex items-center gap-2">
                        <input
                          type="radio"
                          name="capacity-create"
                          disabled={form.proPlano === ""}
                          checked={form.capacityMode === "plan"}
                          onChange={() => setForm((f) => ({ ...f, capacityMode: "plan" }))}
                        />
                        Usar limite do plano selecionado
                      </span>
                    </label>
                    {form.proPlano === "" && (
                      <p className="text-xs text-amber-800">
                        Selecione um plano para usar o limite do plano.
                      </p>
                    )}
                    <label className="flex items-center gap-2 text-sm text-gray-700">
                      <input
                        type="radio"
                        name="capacity-create"
                        checked={form.capacityMode === "custom"}
                        onChange={() => setForm((f) => ({ ...f, capacityMode: "custom" }))}
                      />
                      Definir limite customizado
                    </label>
                    {form.capacityMode === "custom" && (
                      <input
                        type="number"
                        min={0}
                        value={form.customLimit}
                        onChange={(e) => setForm((f) => ({ ...f, customLimit: e.target.value }))}
                        className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm md:max-w-xs"
                        placeholder="Quantidade de imóveis"
                      />
                    )}
                    <label className="flex items-center gap-2 text-sm text-gray-700">
                      <input
                        type="radio"
                        name="capacity-create"
                        checked={form.capacityMode === "unlimited"}
                        onChange={() => setForm((f) => ({ ...f, capacityMode: "unlimited" }))}
                      />
                      Liberar imóveis ilimitados
                    </label>
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-gray-600">
                    CRECI <span className="font-normal text-gray-400">(opcional)</span>
                  </label>
                  <input
                    value={form.creci}
                    onChange={(e) => setForm((f) => ({ ...f, creci: e.target.value }))}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                  />
                </div>
                {form.tipo_profissional === "corretor" ? (
                  <div>
                    <label className="mb-1 block text-xs font-medium text-gray-600">
                      CPF <span className="font-normal text-gray-400">(opcional)</span>
                    </label>
                    <input
                      value={form.cpf}
                      onChange={(e) => setForm((f) => ({ ...f, cpf: e.target.value }))}
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                      placeholder="Somente números, se informar use 11 dígitos"
                    />
                  </div>
                ) : (
                  <div>
                    <label className="mb-1 block text-xs font-medium text-gray-600">
                      CNPJ <span className="font-normal text-gray-400">(opcional)</span>
                    </label>
                    <input
                      value={form.cnpj}
                      onChange={(e) => setForm((f) => ({ ...f, cnpj: e.target.value }))}
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                      placeholder="Somente números, se informar use 14 dígitos"
                    />
                  </div>
                )}
              </>
            )}
          </div>
          <div className="mt-4">
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-accent-600 px-4 py-2 text-sm font-semibold text-white hover:bg-accent-700 disabled:opacity-60"
            >
              {saving ? "Salvando…" : "Criar usuário"}
            </button>
          </div>
        </form>

        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          <div className="grid grid-cols-12 gap-2 border-b border-gray-100 bg-gray-50/80 px-4 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500">
            <span className="col-span-3">Nome</span>
            <span className="col-span-1">Tipo</span>
            <span className="col-span-2">Plano</span>
            <span className="col-span-2">Capacidade</span>
            <span className="col-span-1">Status</span>
            <span className="col-span-3 text-right">Ações</span>
          </div>
          {loading ? (
            <div className="px-6 py-12 text-center text-sm text-gray-500">Carregando…</div>
          ) : users.length === 0 ? (
            <div className="px-6 py-12 text-center text-sm text-gray-500">Nenhum usuário encontrado.</div>
          ) : (
            users.map((u) => (
              <div key={u.id} className="border-b border-gray-100 px-4 py-3 text-sm">
                <div className="grid grid-cols-12 items-center gap-2">
                  <div className="col-span-3 min-w-0">
                  <p className="truncate font-medium text-gray-900">{u.nome}</p>
                  <p className="truncate text-xs text-gray-500">{u.email}</p>
                  {u.clientCode && <p className="truncate text-xs text-gray-500">ID: {u.clientCode}</p>}
                  </div>
                  <span className="col-span-1 text-gray-700">{u.role}</span>
                  <span className="col-span-2 text-gray-700">
                    {u.role === "profissional" ? (u.plano ? u.plano : "Nenhum") : u.plano ?? "—"}
                  </span>
                  <span className="col-span-2 text-gray-700">
                    {u.role === "profissional" ? capacityLabel(u) : "—"}
                  </span>
                  <span className="col-span-1 text-gray-700">{u.status}</span>
                  <div className="col-span-3 flex justify-end gap-1">
                    {u.role === "profissional" && (
                      <button
                        type="button"
                        onClick={() => {
                          if (editingUserId === u.id) {
                            setEditingUserId(null);
                            return;
                          }
                          setEditingUserId(u.id);
                          setEditPlano(normalizeProPlanoForAdminSelect(u.plano));
                          setEditCapacityMode(capacityModeFromUser(u));
                          setEditCustomLimit(
                            typeof u.limite_imoveis_customizado === "number"
                              ? String(u.limite_imoveis_customizado)
                              : ""
                          );
                        }}
                        className="rounded-lg p-2 text-gray-700 hover:bg-gray-100"
                        title="Editar plano e capacidade"
                      >
                        {editingUserId === u.id ? <X className="h-4 w-4" /> : <Pencil className="h-4 w-4" />}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => void handleWhatsAppCharge(u)}
                      className="rounded-lg p-2 text-emerald-700 hover:bg-emerald-50"
                      title="Cobrar via WhatsApp"
                    >
                      <MessageCircle className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDelete(u.id)}
                      className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                      title="Excluir usuário"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                {editingUserId === u.id && u.role === "profissional" && (
                  <div className="mt-3 space-y-4 rounded-lg border border-gray-200 bg-gray-50 p-4">
                    {u.plano && !isOfficialProPlan(String(u.plano).toLowerCase()) && (
                      <p className="text-xs text-gray-600">
                        Plano atual no cadastro: <span className="font-mono font-medium">{u.plano}</span> (legado).
                        Escolha Free, Start, Pro, Plus, Elite ou Nenhum abaixo para alinhar ao comercial.
                      </p>
                    )}
                    <div className="rounded-lg border border-gray-200 bg-white p-3">
                      <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-700">Plano</p>
                      <select
                        value={editPlano}
                        onChange={(e) =>
                          setEditPlano(e.target.value as ProPlanoComercialId)
                        }
                        className="w-full max-w-md rounded-lg border border-gray-300 px-3 py-2 text-sm"
                      >
                        {PRO_PLANOS_ADMIN_OPTIONS.map((opt) => (
                          <option key={opt.id || "none-edit"} value={opt.id}>
                            {opt.id === "" ? opt.label : `${opt.label} — ${opt.hint}`}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="rounded-lg border border-accent-200 bg-accent-50/50 p-3">
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-accent-800">
                      Capacidade de anúncios
                    </p>
                    <p className="mb-2 text-xs text-gray-600">
                      “Usar limite do plano” aplica Start / Pro / Elite escolhidos acima.
                    </p>
                    <div className="space-y-2">
                      <label
                        className={`flex flex-col gap-1 text-sm sm:flex-row sm:items-center sm:gap-2 ${
                          editPlano === "" ? "text-gray-400" : "text-gray-700"
                        }`}
                      >
                        <span className="inline-flex items-center gap-2">
                          <input
                            type="radio"
                            name={`capacity-${u.id}`}
                            disabled={editPlano === ""}
                            checked={editCapacityMode === "plan"}
                            onChange={() => setEditCapacityMode("plan")}
                          />
                          Usar limite do plano selecionado
                        </span>
                      </label>
                      {editPlano === "" && (
                        <p className="text-xs text-amber-800">
                          Selecione um plano para usar o limite do plano.
                        </p>
                      )}
                      <label className="flex items-center gap-2 text-sm text-gray-700">
                        <input
                          type="radio"
                          name={`capacity-${u.id}`}
                          checked={editCapacityMode === "custom"}
                          onChange={() => setEditCapacityMode("custom")}
                        />
                        Definir limite customizado
                      </label>
                      {editCapacityMode === "custom" && (
                        <input
                          type="number"
                          min={0}
                          value={editCustomLimit}
                          onChange={(e) => setEditCustomLimit(e.target.value)}
                          className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm md:max-w-xs"
                          placeholder="Quantidade de imóveis"
                        />
                      )}
                      <label className="flex items-center gap-2 text-sm text-gray-700">
                        <input
                          type="radio"
                          name={`capacity-${u.id}`}
                          checked={editCapacityMode === "unlimited"}
                          onChange={() => setEditCapacityMode("unlimited")}
                        />
                        Liberar imóveis ilimitados
                      </label>
                    </div>
                    <div className="mt-3">
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => void handleSaveProPlanAndCapacity(u.id)}
                        className="rounded-lg bg-accent-600 px-3 py-2 text-xs font-semibold text-white hover:bg-accent-700 disabled:opacity-60"
                      >
                        {saving ? "Salvando…" : "Salvar plano e capacidade"}
                      </button>
                    </div>
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

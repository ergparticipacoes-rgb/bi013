"use client";

import { useId, useState } from "react";
import { Eye, EyeOff } from "lucide-react";

type Props = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  minLength?: number;
  id?: string;
  /** Estilo compacto (ex.: painel admin) */
  compact?: boolean;
};

/**
 * Campo de senha para cadastro: evita autofill indevido (new-password),
 * alternância mostrar/ocultar e label associada por id.
 */
export default function SignupPasswordField({
  label,
  value,
  onChange,
  required = true,
  minLength = 6,
  id: idProp,
  compact = false,
}: Props) {
  const uid = useId();
  const inputId = idProp ?? `signup-password-${uid}`;
  const [show, setShow] = useState(false);

  const labelCls = compact
    ? "mb-1 block text-xs font-medium text-gray-600"
    : "mb-1 block text-sm font-medium text-gray-700";
  const inputCls = compact
    ? "w-full rounded-lg border border-gray-300 py-2 pl-3 pr-10 text-sm text-gray-900 focus:border-accent-500 focus:outline-none focus:ring-2 focus:ring-accent-500/30"
    : "w-full rounded-lg border border-gray-300 px-3 py-2.5 pr-11 text-gray-900 focus:border-accent-500 focus:outline-none focus:ring-2 focus:ring-accent-500/30";

  return (
    <div>
      <label htmlFor={inputId} className={labelCls}>
        {label}
      </label>
      <div className="relative">
        <input
          id={inputId}
          name="new-password"
          type={show ? "text" : "password"}
          required={required}
          minLength={minLength}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          autoComplete="new-password"
          className={inputCls}
        />
        <button
          type="button"
          className="absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer rounded p-1.5 text-gray-500 hover:bg-gray-100 hover:text-gray-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500/40"
          onClick={() => setShow((s) => !s)}
          aria-label={show ? "Ocultar senha" : "Mostrar senha"}
          aria-pressed={show}
        >
          {show ? <EyeOff className="h-4 w-4 shrink-0" aria-hidden /> : <Eye className="h-4 w-4 shrink-0" aria-hidden />}
        </button>
      </div>
    </div>
  );
}

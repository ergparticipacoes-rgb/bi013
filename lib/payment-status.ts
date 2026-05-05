export type CanonicalPaymentStatus =
  | "pendente"
  | "pago"
  | "cancelado"
  | "recusado"
  | "estornado";

const STATUS_ALIASES: Record<string, CanonicalPaymentStatus> = {
  pending: "pendente",
  pendente: "pendente",
  approved: "pago",
  authorized: "pago",
  pago: "pago",
  paid: "pago",
  cancelled: "cancelado",
  canceled: "cancelado",
  cancelado: "cancelado",
  rejected: "recusado",
  recusado: "recusado",
  refunded: "estornado",
  estornado: "estornado",
  charged_back: "estornado",
  chargedback: "estornado",
};

export function normalizePaymentStatus(status: string | null | undefined): CanonicalPaymentStatus {
  const normalized = (status ?? "").trim().toLowerCase();
  return STATUS_ALIASES[normalized] ?? "pendente";
}

export function canonicalStatusToLegacyStorage(status: CanonicalPaymentStatus): "pending" | "pago" | "cancelled" | "rejected" | "refunded" {
  if (status === "pago") return "pago";
  if (status === "cancelado") return "cancelled";
  if (status === "recusado") return "rejected";
  if (status === "estornado") return "refunded";
  return "pending";
}

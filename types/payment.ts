import type { ObjectId } from "mongodb";
import type { BillingCycle, PlanCheckoutId } from "@/lib/plan-pricing";
import type { UserRole } from "@/types/user";

export type PaymentKind = "plan" | "highlight" | "extra_listing" | "reactivation";

export type PaymentStatus = "pending" | "approved" | "rejected" | "cancelled" | "refunded" | "pago";

/** Registro financeiro — planos e destaques (Mercado Pago). */
export interface PaymentDocument {
  _id?: ObjectId;
  userId: string;
  role: UserRole;
  kind: PaymentKind;
  planId: string | null;
  propertyId: string | null;
  durationDays: number | null;
  billingCycle: BillingCycle | null;
  amount: number;
  currency: "BRL";
  provider: "mercadopago";
  /** ID do pagamento no MP (preenchido no webhook). */
  providerPaymentId: string | null;
  providerPreferenceId: string | null;
  externalReference: string;
  status: PaymentStatus;
  approvedAt: Date | null;
  rawStatus: string | null;
  manualSettlement?: {
    paymentDate: Date;
    method: "pix" | "dinheiro" | "outro";
    observation?: string | null;
  };
  /**
   * Evita processar ativação de plano/destaque mais de uma vez para o mesmo pagamento MP.
   */
  fulfillmentApplied?: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export type PendingPlanPaymentInput = {
  userId: string;
  role: UserRole;
  planId: PlanCheckoutId;
  billingCycle: BillingCycle;
  amount: number;
  externalReference: string;
  providerPreferenceId: string;
};

export type PendingHighlightPaymentInput = {
  userId: string;
  role: UserRole;
  propertyId: string;
  durationDays: number;
  amount: number;
  externalReference: string;
  providerPreferenceId: string;
};

export type PendingExtraListingPaymentInput = {
  userId: string;
  role: UserRole;
  amount: number;
  externalReference: string;
  providerPreferenceId: string;
};

// Integração Mercado Pago Checkout Pro — Busca Imóveis 013
//
// PRODUÇÃO (checklist):
// - MERCADO_PAGO_ACCESS_TOKEN = credencial de PRODUÇÃO (não prefixo TEST-), no .env da Vercel/host.
// - MP_DEBUG_LOG=1 opcional para logs de preferência em staging.
// - Webhook: notification_url aponta para https://<seu-dominio>/api/payment/webhook (HTTPS público).
// - back_urls usam getAppBaseUrl() — defina NEXT_PUBLIC_APP_URL ou variável usada em getAppBaseUrl.
// - Teste: pagamento real pequeno ou sandbox com token TEST- (isMercadoPagoSandboxToken → sandbox_init_point).
// - Planos/destaque: external_reference e metadata BI013 já montados em createPreference / createHighlightCheckoutPreference.

import { MercadoPagoConfig, Payment, Preference } from "mercadopago";
import type { Payer } from "mercadopago/dist/clients/preference/commonTypes";
import type { PlanCheckoutId, BillingCycle } from "@/lib/plan-pricing";
import { getPlanCheckoutTitle, getPlanUnitPrice, periodLabel } from "@/lib/plan-pricing";
import { getHighlightPrice, type HighlightDurationDays } from "@/lib/highlight-pricing";

/** True quando MERCADO_PAGO_ACCESS_TOKEN é de testes (prefixo TEST-). */
export function isMercadoPagoSandboxToken(): boolean {
  const t = process.env.MERCADO_PAGO_ACCESS_TOKEN?.trim() ?? "";
  return t.startsWith("TEST-");
}

/**
 * Escolhe a URL correta do Checkout Pro.
 * Com credenciais TEST-, prefira `sandbox_init_point` — usar só `init_point` pode abrir o host de produção
 * com preferência de teste e quebrar Pix (ex.: botão "Criar Pix" desabilitado).
 */
export function getCheckoutRedirectUrl(result: {
  init_point?: string | null;
  sandbox_init_point?: string | null;
}): string {
  const sandbox = (result.sandbox_init_point ?? "").trim();
  const prod = (result.init_point ?? "").trim();
  if (isMercadoPagoSandboxToken()) {
    if (sandbox) return sandbox;
    return prod;
  }
  if (prod) return prod;
  return sandbox;
}

/** Monta payer para a preferência (Pix no Checkout Pro costuma exigir nome + identificação válidos). */
export function buildPreferencePayer(params: {
  email: string;
  nome?: string | null;
  cpf?: string | null;
  cnpj?: string | null;
}): Payer {
  const email = params.email.trim();
  const payer: Payer = { email };
  const nome = params.nome?.trim();
  if (nome) {
    const parts = nome.split(/\s+/).filter(Boolean);
    if (parts.length >= 1) {
      payer.name = parts[0];
      payer.surname = parts.length > 1 ? parts.slice(1).join(" ") : parts[0];
    }
  }
  const cpfDigits = (params.cpf ?? "").replace(/\D/g, "");
  const cnpjDigits = (params.cnpj ?? "").replace(/\D/g, "");
  if (cpfDigits.length === 11) {
    payer.identification = { type: "CPF", number: cpfDigits };
  } else if (cnpjDigits.length === 14) {
    payer.identification = { type: "CNPJ", number: cnpjDigits };
  }
  return payer;
}

function logPreferenceDebug(
  context: string,
  payloadSummary: Record<string, unknown>,
  result: { id?: string | null; init_point?: string | null; sandbox_init_point?: string | null }
) {
  const chosen = getCheckoutRedirectUrl(result);
  const line = {
    context,
    preference_id: result.id ?? null,
    token_mode: isMercadoPagoSandboxToken() ? "TEST(sandbox)" : "production",
    redirect_url_kind:
      chosen && result.sandbox_init_point?.includes(chosen) ? "sandbox_init_point" : "init_point",
    has_init_point: Boolean((result.init_point ?? "").trim()),
    has_sandbox_init_point: Boolean((result.sandbox_init_point ?? "").trim()),
  };
  console.log("[MercadoPago]", JSON.stringify(line));
  if (process.env.NODE_ENV === "development" || process.env.MP_DEBUG_LOG === "1") {
    console.log("[MercadoPago] payload summary", JSON.stringify(payloadSummary));
  }
}

/**
 * Base pública da aplicação (back_urls e notification_url do Checkout Pro).
 * Em produção: definir NEXT_PUBLIC_APP_URL=https://buscaimoveis013.com.br
 */
export function getAppBaseUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_APP_URL || process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return explicit.replace(/\/$/, "");
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL.replace(/\/$/, "")}`;
  return "http://localhost:3000";
}

/**
 * Inicializa a configuração do Mercado Pago
 */
export function initializeMercadoPago() {
  const accessToken = process.env.MERCADO_PAGO_ACCESS_TOKEN;
  if (!accessToken || accessToken.length === 0) {
    throw new Error("MERCADO_PAGO_ACCESS_TOKEN não configurado. Defina no .env.local.");
  }

  return new MercadoPagoConfig({
    accessToken,
    options: { timeout: 10_000 },
  });
}

export interface PlanData {
  title: string;
  price: number;
  description?: string;
  planId?: string;
  externalReference?: string;
  metadata?: Record<string, unknown>;
  backUrls?: {
    success: string;
    failure: string;
    pending: string;
  };
  notificationUrl?: string;
}

/**
 * Preferência genérica (ex.: fluxo legado `/api/pagamentos/criar-preferencia`).
 */
export async function createPreference(planData: PlanData) {
  const client = initializeMercadoPago();
  const preference = new Preference(client);
  const siteUrl = getAppBaseUrl();
  const backUrls = planData.backUrls ?? {
    success: `${siteUrl}/sucesso`,
    failure: `${siteUrl}/falha`,
    pending: `${siteUrl}/pendente`,
  };

  const result = await preference.create({
    body: {
      items: [
        {
          id: planData.planId || "plan-001",
          title: planData.title,
          quantity: 1,
          currency_id: "BRL",
          unit_price: planData.price,
          description: planData.description || planData.title,
        },
      ],
      back_urls: backUrls,
      auto_return: "approved",
      ...(planData.externalReference ? { external_reference: planData.externalReference } : {}),
      metadata: {
        plan_id: planData.planId || "",
        plan_title: planData.title,
        ...(planData.metadata ?? {}),
      },
      ...(planData.notificationUrl ? { notification_url: planData.notificationUrl } : {}),
    },
  });

  return {
    id: result.id || "",
    init_point: result.init_point || "",
    sandbox_init_point: result.sandbox_init_point || "",
  };
}

export async function getPreference(preferenceId: string) {
  const client = initializeMercadoPago();
  const preference = new Preference(client);
  return preference.get({ preferenceId });
}

export type PlanCheckoutParams = {
  userId?: string | null;
  userEmail: string;
  /** Nome completo (split em name/surname no payer) */
  userNome?: string | null;
  userCpf?: string | null;
  userCnpj?: string | null;
  planId: PlanCheckoutId;
  billingCycle: BillingCycle;
  leadId?: string | null;
};

/**
 * Checkout Pro para assinatura de plano profissional (metadata + external_reference para o webhook).
 */
export async function createPlanCheckoutPreference(params: PlanCheckoutParams) {
  const client = initializeMercadoPago();
  const preference = new Preference(client);
  const base = getAppBaseUrl();
  const unitPrice = getPlanUnitPrice(params.planId, params.billingCycle);
  const period = periodLabel(params.billingCycle);
  const title = `${getPlanCheckoutTitle(params.planId)} (${period})`;
  const external_reference = params.userId
    ? `bi013|${params.userId}|${params.planId}|${params.billingCycle}`
    : `bi013-lead|${params.leadId ?? "no-lead"}|${params.planId}|${params.billingCycle}`;

  const payer = buildPreferencePayer({
    email: params.userEmail,
    nome: params.userNome,
    cpf: params.userCpf,
    cnpj: params.userCnpj,
  });

  const body = {
    items: [
      {
        id: params.planId,
        title,
        quantity: 1,
        currency_id: "BRL",
        unit_price: unitPrice,
        description: `Assinatura plano ${params.planId} (${period}) — benefícios conforme catálogo oficial BI013 (ciclo comercial 30 dias para cotas de destaque).`,
      },
    ],
    payer,
    external_reference,
    metadata: {
      bi013_user_id: params.userId ?? "",
      bi013_plan_id: params.planId,
      bi013_billing_cycle: params.billingCycle,
      bi013_lead_id: params.leadId ?? "",
      bi013_checkout_email: params.userEmail,
    },
    back_urls: {
      success: `${base}/dashboard/pro?mp=success`,
      failure: `${base}/planos?mp=failure`,
      pending: `${base}/planos?mp=pending`,
    },
    auto_return: "approved",
    notification_url: `${base}/api/payment/webhook`,
    statement_descriptor: "BI013 IMOVEIS",
  };

  const result = await preference.create({ body });

  logPreferenceDebug(
    "createPlanCheckoutPreference",
    {
      items: body.items,
      payer: {
        email: payer.email,
        has_name: Boolean(payer.name),
        has_identification: Boolean(payer.identification?.number),
        id_type: payer.identification?.type ?? null,
      },
      external_reference,
      unit_price: unitPrice,
    },
    result
  );

  return {
    preference_id: result.id ?? "",
    init_point: result.init_point ?? "",
    sandbox_init_point: result.sandbox_init_point ?? "",
  };
}

export async function fetchMercadoPagoPaymentById(paymentId: number) {
  const client = initializeMercadoPago();
  const payment = new Payment(client);
  return payment.get({ id: paymentId });
}

export type HighlightCheckoutParams = {
  userId: string;
  userEmail: string;
  userNome?: string | null;
  userCpf?: string | null;
  userCnpj?: string | null;
  propertyId: string;
  durationDays: HighlightDurationDays;
  /** Página de retorno pós-checkout */
  dashboardReturn: "particular" | "profissional" | "operador";
};

/**
 * Checkout Pro — destaque avulso por imóvel (`bi013-highlight|...` no webhook).
 */
export async function createHighlightCheckoutPreference(params: HighlightCheckoutParams) {
  const client = initializeMercadoPago();
  const preference = new Preference(client);
  const base = getAppBaseUrl();
  const unitPrice = getHighlightPrice(params.durationDays);
  const external_reference = `bi013-highlight|${params.userId}|${params.propertyId}|${params.durationDays}`;

  const successPath =
    params.dashboardReturn === "profissional"
      ? `${base}/dashboard/pro/imoveis?mp=highlight=success`
      : params.dashboardReturn === "operador"
        ? `${base}/dashboard/operador/imoveis?mp=highlight=success`
        : `${base}/dashboard/particular/imoveis?mp=highlight=success`;
  const failPath =
    params.dashboardReturn === "profissional"
      ? `${base}/dashboard/pro/imoveis?mp=highlight=failure`
      : params.dashboardReturn === "operador"
        ? `${base}/dashboard/operador/imoveis?mp=highlight=failure`
        : `${base}/dashboard/particular/imoveis?mp=highlight=failure`;

  const payer = buildPreferencePayer({
    email: params.userEmail,
    nome: params.userNome,
    cpf: params.userCpf,
    cnpj: params.userCnpj,
  });

  const body = {
    items: [
      {
        id: `highlight-${params.durationDays}d`,
        title: `Destaque no anúncio — ${params.durationDays} dias`,
        quantity: 1,
        currency_id: "BRL",
        unit_price: unitPrice,
        description: `Destaque pago — Busca Imóveis 013`,
      },
    ],
    payer,
    external_reference,
    metadata: {
      bi013_kind: "highlight",
      bi013_user_id: params.userId,
      bi013_property_id: params.propertyId,
      bi013_duration_days: String(params.durationDays),
      tipo: "destaque_avulso",
      duracao: `${params.durationDays}d`,
      origem: "modal_imoveis",
      bi013_user_role:
        params.dashboardReturn === "profissional"
          ? "profissional"
          : params.dashboardReturn === "operador"
            ? "operador_master"
            : "particular",
    },
    back_urls: {
      success: successPath,
      failure: failPath,
      pending: failPath,
    },
    auto_return: "approved",
    notification_url: `${base}/api/payment/webhook`,
    statement_descriptor: "BI013 DESTAQUE",
  };

  const result = await preference.create({ body });

  logPreferenceDebug(
    "createHighlightCheckoutPreference",
    {
      items: body.items,
      payer: {
        email: payer.email,
        has_name: Boolean(payer.name),
        has_identification: Boolean(payer.identification?.number),
        id_type: payer.identification?.type ?? null,
      },
      external_reference,
      unit_price: unitPrice,
    },
    result
  );

  return {
    preference_id: result.id ?? "",
    init_point: result.init_point ?? "",
    sandbox_init_point: result.sandbox_init_point ?? "",
  };
}

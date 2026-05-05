import { getHighlightPrice, type HighlightDurationDays } from "@/lib/highlight-pricing";
import { getPlanUnitPrice, type BillingCycle, type PlanCheckoutId } from "@/lib/plan-pricing";

export const PARTICULAR_HIGHLIGHT_DURATION_DAYS: HighlightDurationDays = 7;
export const PARTICULAR_EXTRA_LISTING_PRICE_BRL = 19.9;
export const PARTICULAR_EXTRA_LISTING_PRODUCT_ID = "extra_listing";
export const PARTICULAR_PRO_UPSELL_PLAN_ID: PlanCheckoutId = "start";
export const PARTICULAR_PRO_UPSELL_BILLING_CYCLE: BillingCycle = "monthly";

export function getParticularHighlightPrice(): number {
  return getHighlightPrice(PARTICULAR_HIGHLIGHT_DURATION_DAYS);
}

export function getParticularProPlanPrice(): number {
  return getPlanUnitPrice(PARTICULAR_PRO_UPSELL_PLAN_ID, PARTICULAR_PRO_UPSELL_BILLING_CYCLE);
}

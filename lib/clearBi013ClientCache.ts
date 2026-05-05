/**
 * Remove chaves legadas / espelho do cliente após logout.
 * Não substitui a sessão real (cookies httpOnly).
 */
export function clearBi013ClientCache(): void {
  if (typeof window === "undefined") return;
  const keys = [
    "isAuthenticated",
    "userType",
    "userName",
    "plan",
    "userEmail",
    "userProfile",
    "imoveisParticular",
    "pendingRegistration",
    "bi013_cache_lastPlan",
    "bi013_cache_billingCycle",
    "bi013_cache_lastPaymentAt",
    "bi013_cache_displayName",
    "bi013_cache_particular_config",
    "billingCycle",
    "lastPaymentDate",
    "lastActiveDate",
  ];
  for (const k of keys) {
    try {
      localStorage.removeItem(k);
    } catch {
      /* ignore */
    }
  }
}

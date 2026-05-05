export type ExpirationStatus = "active" | "expiring" | "expired";

export function getExpirationStatus(date: Date): ExpirationStatus {
  const expiresAt = new Date(date);
  const today = new Date();
  const msInDay = 1000 * 60 * 60 * 24;
  const diffDays = Math.ceil((expiresAt.getTime() - today.getTime()) / msInDay);

  if (diffDays < 0) return "expired";
  if (diffDays <= 3) return "expiring";
  return "active";
}

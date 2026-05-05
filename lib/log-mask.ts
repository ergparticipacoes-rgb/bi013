export function maskEmail(email: string): string {
  const value = (email || "").trim().toLowerCase();
  const [user, domain] = value.split("@");
  if (!user || !domain) return "***";
  if (user.length <= 2) return `***@${domain}`;
  return `${user.slice(0, 2)}***@${domain}`;
}

export function maskPhone(phone: string): string {
  const digits = (phone || "").replace(/\D/g, "");
  if (!digits) return "***";
  if (digits.length <= 4) return "*".repeat(digits.length);
  return `${"*".repeat(digits.length - 4)}${digits.slice(-4)}`;
}

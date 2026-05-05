export function slugifyPart(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function makePropertySlug(titulo: string, cidade: string, suffix?: string): string {
  const base = [titulo, cidade].map(slugifyPart).filter(Boolean).join("-");
  return suffix ? `${base}-${suffix}` : base;
}

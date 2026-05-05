/**
 * Extrai o ID do YouTube para o embed público (fluxo `externalVideoUrl`).
 * Independente de `extractYouTubeVideoId` / carrossel legado.
 */
export function extractYouTubeId(url?: string | null): string | null {
  if (!url || !url.trim()) return null;

  try {
    const raw = url.trim();
    const normalized = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
    const parsed = new URL(normalized);
    const host = parsed.hostname.replace("www.", "");

    if (host === "youtu.be") {
      return parsed.pathname.split("/").filter(Boolean)[0] || null;
    }

    if (host.includes("youtube.com")) {
      const watchId = parsed.searchParams.get("v");
      if (watchId) return watchId;

      const parts = parsed.pathname.split("/").filter(Boolean);

      if (parts[0] === "embed" && parts[1]) return parts[1];
      if (parts[0] === "shorts" && parts[1]) return parts[1];
    }

    return null;
  } catch {
    return null;
  }
}

/**
 * Extrai o ID do vídeo a partir de URLs comuns do YouTube.
 * @deprecated use `extractYouTubeVideoId` (mesmo comportamento).
 */
export function getYouTubeId(url?: string | null): string | null {
  return extractYouTubeVideoId(url);
}

export function extractYouTubeVideoId(url?: string | null): string | null {
  if (!url) return null;

  try {
    const normalized = /^https?:\/\//i.test(url.trim()) ? url.trim() : `https://${url.trim()}`;
    const parsed = new URL(normalized);

    if (parsed.hostname.includes("youtu.be")) {
      return parsed.pathname.replace("/", "").split("?")[0] || null;
    }

    if (parsed.hostname.includes("youtube.com")) {
      const fromQuery = parsed.searchParams.get("v");
      if (fromQuery) return fromQuery;

      if (parsed.pathname.startsWith("/embed/")) {
        return parsed.pathname.split("/embed/")[1]?.split("?")[0] || null;
      }

      if (parsed.pathname.startsWith("/shorts/")) {
        return parsed.pathname.split("/shorts/")[1]?.split("?")[0] || null;
      }
    }

    return null;
  } catch {
    return null;
  }
}

export function getYouTubeThumbnail(videoId: string): string {
  return `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
}

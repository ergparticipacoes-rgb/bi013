import mongoose from "mongoose";
import type { Imovel } from "@/data/imoveis-demo-expanded";
import { buildDemoInternalImagePaths, getDemoCapaUrl } from "@/lib/demo-image-paths";
import { isDestaqueAtivo } from "@/lib/property-destaque";
import { sanitizeCaracteristicas } from "@/lib/property-caracteristicas";

/** ID legado do seed demo (1…N) — usado para recalcular URLs alinhadas a `public/img/`. */
function resolveDemoLegacyNumericId(d: Record<string, unknown>): number {
  const lid = (d as { legacyNumericId?: unknown }).legacyNumericId;
  if (typeof lid === "number" && Number.isFinite(lid) && lid > 0) return Math.floor(lid);
  if (typeof lid === "string" && /^\s*\d+\s*$/.test(lid)) {
    const n = parseInt(lid.trim(), 10);
    if (n > 0) return n;
  }
  const slug = String((d as { slug?: unknown }).slug || "");
  const m = slug.match(/demo-(\d+)\s*$/i);
  if (m) {
    const n = parseInt(m[1], 10);
    if (n > 0) return n;
  }
  return 0;
}

function toIsoTimestamp(value: unknown): string | undefined {
  if (value == null) return undefined;
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value.toISOString();
  }
  if (typeof value === "string" || typeof value === "number") {
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? undefined : d.toISOString();
  }
  return undefined;
}

export function formatPrecoVitrine(valor: number, finalidade: string): string {
  const v = Math.round(valor);
  if (finalidade === "venda") return `R$ ${v.toLocaleString("pt-BR")}`;
  if (finalidade === "locacao") return `R$ ${v.toLocaleString("pt-BR")}/mês`;
  return `R$ ${v.toLocaleString("pt-BR")}/dia`;
}

/** Converte documento Mongo (vitrine) para o formato visual legado `Imovel`. */
export function mongoPropertyToImovel(doc: unknown): Imovel {
  const d = doc as Record<string, unknown>;
  const id = String((d as { _id?: { toString?: () => string } })._id);
  const finalidade = d.finalidade as "venda" | "locacao" | "temporada";
  const tipoRaw = String(d.tipo || "Apartamento");
  const tipo = tipoRaw.charAt(0).toLowerCase() + tipoRaw.slice(1);
  const valor = Number(d.valor) || 0;
  const cidade = String(d.cidade || "");
  const imagens = Array.isArray(d.imagens) ? (d.imagens as string[]) : [];
  const isDemo = Boolean((d as { isDemo?: boolean }).isDemo);
  const legacyNum = resolveDemoLegacyNumericId(d);

  let capa = String(d.imagemCapa || imagens[0] || "/img/capas/capa-1.webp");
  let outImagens = imagens.length ? imagens : [capa];

  if (isDemo && legacyNum > 0) {
    capa = getDemoCapaUrl(legacyNum, tipo, cidade);
    outImagens = buildDemoInternalImagePaths(tipo, legacyNum, cidade);
  }

  const c = d.contato as Imovel["contato"] | undefined;
  const rootUid = typeof d.userId === "string" ? d.userId.trim() : "";
  const contUid = c?.userId && typeof c.userId === "string" ? c.userId.trim() : "";
  const ownerUserId =
    rootUid && mongoose.isValidObjectId(rootUid)
      ? rootUid
      : contUid && mongoose.isValidObjectId(contUid)
        ? contUid
        : undefined;

  const extRaw =
    typeof (d as { externalVideoUrl?: unknown }).externalVideoUrl === "string"
      ? (d as { externalVideoUrl: string }).externalVideoUrl.trim()
      : typeof (d as { videoUrl?: unknown }).videoUrl === "string"
        ? (d as { videoUrl: string }).videoUrl.trim()
        : "";
  const videoRaw =
    typeof (d as { videoUrl?: unknown }).videoUrl === "string"
      ? (d as { videoUrl: string }).videoUrl.trim()
      : typeof (d as { externalVideoUrl?: unknown }).externalVideoUrl === "string"
        ? (d as { externalVideoUrl: string }).externalVideoUrl.trim()
        : "";

  const destaqueDoc = d as { destaque?: boolean; destaqueFim?: Date | string | null };
  const createdAt = toIsoTimestamp((d as { createdAt?: unknown }).createdAt);
  const updatedAt = toIsoTimestamp((d as { updatedAt?: unknown }).updatedAt);
  const expiresAt = toIsoTimestamp((d as { expiresAt?: unknown }).expiresAt);
  return {
    id,
    isDemo,
    destaque: isDestaqueAtivo(destaqueDoc),
    titulo: String(d.titulo || ""),
    tipo_negocio: finalidade,
    cidade,
    tipo,
    preco: formatPrecoVitrine(valor, finalidade),
    area: Number(d.metragem) || 0,
    dormitorios: Number(d.quartos) || 0,
    banheiros: Number(d.banheiros) || 0,
    vagas: Number(d.vagas) || 0,
    capa,
    imagens: outImagens.length ? outImagens : [capa],
    externalVideoUrl: extRaw,
    videoUrl: videoRaw,
    descricao: String(d.descricao || ""),
    endereco: [d.bairro, d.cidade].filter(Boolean).join(" — ") || String(d.cidade || ""),
    bairro: d.bairro ? String(d.bairro) : undefined,
    slug: d.slug ? String(d.slug) : undefined,
    contato: c,
    ...(ownerUserId ? { ownerUserId } : {}),
    ...(createdAt ? { createdAt } : {}),
    ...(updatedAt ? { updatedAt } : {}),
    ...(expiresAt ? { expiresAt } : {}),
    caracteristicas: sanitizeCaracteristicas(d.caracteristicas),
  };
}

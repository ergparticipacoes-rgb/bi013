import mongoose from "mongoose";
import { ObjectId } from "mongodb";
import Property from "@/lib/models/Property";
import { connectMongo } from "@/lib/db";
import { mongoPropertyToImovel } from "@/lib/property-mapper";
import { getUsersCollection } from "@/lib/users";
import { aggregatePublishedSorted } from "@/lib/property-vitrine-query";
import { logVitrineDiagnostics } from "@/lib/vitrine-diagnostics";
import type { Imovel } from "@/data/imoveis-demo-expanded";
import { sanitizeCaracteristicas } from "@/lib/property-caracteristicas";
import { ENABLE_SMART_RANKING, sortPublishedDocsBySmartRanking } from "@/lib/imoveis-ranking-score";

/** Filtro Mongo para vitrine pública — apenas anúncios publicados */
export function vitrinePublicFilter() {
  const agora = new Date();
  return {
    status: "publicado" as const,
    $or: [{ expiresAt: { $exists: false } }, { expiresAt: null }, { expiresAt: { $gt: agora } }],
  };
}

function isPubliclyVisible(doc: { status?: string; expiresAt?: Date | string | null }): boolean {
  if (doc.status !== "publicado") return false;
  if (!doc.expiresAt) return true;
  const exp = new Date(doc.expiresAt);
  if (Number.isNaN(exp.getTime())) return true;
  return exp.getTime() > Date.now();
}

function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

type PublishedImoveisFilters = {
  cidade?: string;
  caracteristicas?: string[];
  limit?: number;
};

export async function listPublishedImoveis(filtersOrLimit?: number | PublishedImoveisFilters): Promise<Imovel[]> {
  await connectMongo();

  const limit = typeof filtersOrLimit === "number" ? filtersOrLimit : filtersOrLimit?.limit ?? 500;
  const cidade = typeof filtersOrLimit === "object" ? filtersOrLimit?.cidade?.trim() : undefined;
  const caracteristicas =
    typeof filtersOrLimit === "object" ? sanitizeCaracteristicas(filtersOrLimit?.caracteristicas) : [];
  const match: Record<string, unknown> = vitrinePublicFilter();

  if (cidade) {
    match.cidade = new RegExp(`^\\s*${escapeRegex(cidade)}\\s*$`, "i");
  }
  if (caracteristicas.length) {
    match.caracteristicas = { $all: caracteristicas };
  }

  let docs = await aggregatePublishedSorted(match, limit);
  docs = sortPublishedDocsBySmartRanking(docs, ENABLE_SMART_RANKING);
  await logVitrineDiagnostics({ match, aggregateReturned: docs.length });
  return docs.filter(isPubliclyVisible).map((d) => mongoPropertyToImovel(d));
}

/** Vitrine publicada filtrada por nome de cidade (case-insensitive, match exato após trim). */
export async function listPublishedImoveisByCity(cidadeNome: string, limit = 500): Promise<Imovel[]> {
  const nome = cidadeNome.trim();
  if (!nome) return [];
  await connectMongo();
  const match = {
    ...vitrinePublicFilter(),
    cidade: new RegExp(`^\\s*${escapeRegex(nome)}\\s*$`, "i"),
  };
  let docs = await aggregatePublishedSorted(match, limit);
  docs = sortPublishedDocsBySmartRanking(docs, ENABLE_SMART_RANKING);
  await logVitrineDiagnostics({ match, aggregateReturned: docs.length });
  return docs.filter(isPubliclyVisible).map((d) => mongoPropertyToImovel(d));
}

/**
 * Imóveis publicados na vitrine cujo dono corresponde ao `userId` do anúncio
 * (`userId` na raiz ou `contato.userId`).
 */
export async function listPublishedImoveisByOwner(ownerUserId: string, limit = 48): Promise<Imovel[]> {
  if (!mongoose.isValidObjectId(ownerUserId)) return [];
  await connectMongo();
  const match: Record<string, unknown> = {
    ...vitrinePublicFilter(),
    $or: [{ userId: ownerUserId }, { "contato.userId": ownerUserId }],
  };
  const docs = await aggregatePublishedSorted(match, limit);
  await logVitrineDiagnostics({ match, aggregateReturned: docs.length });
  return docs.filter(isPubliclyVisible).map((d) => mongoPropertyToImovel(d));
}

export async function findImovelForPublicDetail(idParam: string): Promise<Imovel | null> {
  await connectMongo();
  let doc = null;

  if (mongoose.isValidObjectId(idParam)) {
    doc = await Property.findById(idParam).lean();
  }
  if (!doc && /^\d+$/.test(idParam)) {
    const n = parseInt(idParam, 10);
    doc = await Property.findOne({ legacyNumericId: n }).lean();
  }
  if (!doc) {
    doc = await Property.findOne({ slug: idParam.toLowerCase().trim() }).lean();
  }

  if (!doc || !isPubliclyVisible(doc)) return null;
  let imovel = mongoPropertyToImovel(doc);
  const ownerId = imovel.ownerUserId || imovel.contato?.userId;
  if (ownerId && mongoose.isValidObjectId(ownerId)) {
    try {
      const users = await getUsersCollection();
      const u = await users.findOne({ _id: new ObjectId(ownerId) }, { projection: { nome: 1 } });
      const accountName = typeof u?.nome === "string" ? u.nome.trim() : "";
      if (accountName) {
        imovel = { ...imovel, user: { name: accountName } };
      }
    } catch {
      /* ignore */
    }
  }
  return imovel;
}

export async function countUserProperties(userId: string): Promise<number> {
  await connectMongo();
  return Property.countDocuments({ "contato.userId": userId });
}

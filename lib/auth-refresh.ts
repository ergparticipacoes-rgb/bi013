import { createHash, randomBytes } from "crypto";
import { ObjectId } from "mongodb";
import clientPromise from "@/lib/mongodb";
import { REFRESH_TOKEN_TTL_SECONDS } from "@/lib/auth-cookies";

type RefreshTokenDoc = {
  _id?: ObjectId;
  userId: string;
  tokenHash: string;
  expiresAt: Date;
  revokedAt?: Date | null;
  createdAt: Date;
};

const REFRESH_COLLECTION = "refresh_tokens";

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function createOpaqueRefreshToken(): string {
  return randomBytes(48).toString("base64url");
}

export async function persistRefreshToken(userId: string, token: string): Promise<void> {
  const client = await clientPromise;
  const db = client.db("bi013");
  const now = new Date();
  const expiresAt = new Date(now.getTime() + REFRESH_TOKEN_TTL_SECONDS * 1000);
  const doc: RefreshTokenDoc = {
    userId,
    tokenHash: hashToken(token),
    expiresAt,
    createdAt: now,
    revokedAt: null,
  };
  await db.collection<RefreshTokenDoc>(REFRESH_COLLECTION).insertOne(doc);
}

export async function validateRefreshToken(userId: string, token: string): Promise<boolean> {
  const client = await clientPromise;
  const db = client.db("bi013");
  const now = new Date();
  const doc = await db.collection<RefreshTokenDoc>(REFRESH_COLLECTION).findOne({
    userId,
    tokenHash: hashToken(token),
    revokedAt: null,
    expiresAt: { $gt: now },
  });
  return Boolean(doc);
}

export async function revokeRefreshToken(userId: string, token: string): Promise<void> {
  const client = await clientPromise;
  const db = client.db("bi013");
  await db.collection<RefreshTokenDoc>(REFRESH_COLLECTION).updateOne(
    { userId, tokenHash: hashToken(token), revokedAt: null },
    { $set: { revokedAt: new Date() } }
  );
}

export async function revokeAllRefreshTokens(userId: string): Promise<void> {
  const client = await clientPromise;
  const db = client.db("bi013");
  await db
    .collection<RefreshTokenDoc>(REFRESH_COLLECTION)
    .updateMany({ userId, revokedAt: null }, { $set: { revokedAt: new Date() } });
}


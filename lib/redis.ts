import { Redis } from "@upstash/redis";

export const redis = Redis.fromEnv();

export async function setCache(key: string, value: any, ttlSeconds = 3600) {
  await redis.set(key, JSON.stringify(value), { ex: ttlSeconds });
}

export async function getCache<T>(key: string): Promise<T | null> {
  const data = await redis.get<string>(key);
  return data ? JSON.parse(data) : null;
}


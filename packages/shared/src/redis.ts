import Redis from 'ioredis';
import { logger } from './logger';

let redis: Redis | null = null;
let redisDisabled = process.env.SKIP_REDIS === 'true';

export function isRedisEnabled(): boolean {
  return !redisDisabled;
}

export function getRedis(): Redis | null {
  if (redisDisabled) return null;
  if (!redis) {
    const url = process.env.REDIS_URL || 'redis://127.0.0.1:6379';
    redis = new Redis(url, {
      maxRetriesPerRequest: 1,
      lazyConnect: true,
      connectTimeout: 3000,
    });
    redis.on('error', () => {
      logger.warn('Redis unavailable — caching disabled');
      redisDisabled = true;
    });
    redis.on('connect', () => logger.info('Redis connected'));
  }
  return redis;
}

export async function cacheGet<T>(key: string): Promise<T | null> {
  const client = getRedis();
  if (!client) return null;
  try {
    await client.connect().catch(() => null);
    const data = await client.get(key);
    return data ? (JSON.parse(data) as T) : null;
  } catch {
    return null;
  }
}

export async function cacheSet(key: string, value: unknown, ttlSeconds = 300): Promise<void> {
  const client = getRedis();
  if (!client) return;
  try {
    await client.connect().catch(() => null);
    await client.setex(key, ttlSeconds, JSON.stringify(value));
  } catch {
    /* cache optional */
  }
}

export async function cacheDel(pattern: string): Promise<void> {
  const client = getRedis();
  if (!client) return;
  try {
    const keys = await client.keys(pattern);
    if (keys.length) await client.del(...keys);
  } catch {
    /* cache optional */
  }
}

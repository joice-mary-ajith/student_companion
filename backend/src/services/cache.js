const Redis = require('ioredis');
const { redisUrl } = require('../config/env');

const redis = new Redis(redisUrl, {
  lazyConnect: true,
  maxRetriesPerRequest: 1,
});

async function initRedis() {
  await redis.connect();
  await redis.ping();
}

async function getOrSetCache(key, ttlSeconds, fetcher) {
  try {
    const cached = await redis.get(key);
    if (cached) {
      return { data: JSON.parse(cached), cacheStatus: 'HIT' };
    }
  } catch {}

  const fresh = await fetcher();
  try {
    await redis.set(key, JSON.stringify(fresh), 'EX', ttlSeconds);
  } catch {}

  return { data: fresh, cacheStatus: 'MISS' };
}

async function invalidateKeys(...keys) {
  try {
    if (keys.length > 0) await redis.del(...keys);
  } catch {}
}

module.exports = { redis, initRedis, getOrSetCache, invalidateKeys };

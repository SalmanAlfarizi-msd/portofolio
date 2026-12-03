import "server-only";
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

type Limiter = { limit: (key: string) => Promise<{ success: boolean }> };

const hasUpstash = !!(
  process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN
);

/** Fallback untuk development lokal (memori proses). Di Vercel wajib pakai Upstash. */
export function memoryLimiter(max: number, windowMs: number): Limiter {
  const hits = new Map<string, number[]>();
  return {
    async limit(key) {
      const now = Date.now();
      const list = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
      if (list.length >= max) {
        hits.set(key, list);
        return { success: false };
      }
      list.push(now);
      hits.set(key, list);
      return { success: true };
    },
  };
}

function make(
  prefix: string,
  max: number,
  window: `${number} h` | `${number} m`,
  windowMs: number,
): Limiter {
  if (!hasUpstash) {
    if (process.env.NODE_ENV === "production")
      console.warn(
        `[ratelimit] Upstash belum dikonfigurasi — memakai limiter memori untuk "${prefix}".`,
      );
    return memoryLimiter(max, windowMs);
  }
  return new Ratelimit({
    redis: Redis.fromEnv(),
    limiter: Ratelimit.slidingWindow(max, window),
    prefix: `portfolio:${prefix}`,
    analytics: false,
  });
}

export const contactLimiter = make("contact", 3, "1 h", 60 * 60 * 1000);
export const commentLimiter = make("comment", 5, "1 h", 60 * 60 * 1000);

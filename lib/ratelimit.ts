import "server-only";
import { Ratelimit } from "@upstash/ratelimit";
import { redis } from "./redis";

type Limiter = { limit: (key: string) => Promise<{ success: boolean }> };

/** Fallback untuk development lokal (memori proses). Di Vercel wajib pakai Upstash. */
export function memoryLimiter(max: number, windowMs: number): Limiter {
  const hits = new Map<string, number[]>();
  return {
    async limit(key) {
      const now = Date.now();
      // batasi ukuran peta supaya tidak bisa dipakai menghabiskan memori
      if (hits.size > 5000) hits.clear();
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
  if (!redis) {
    if (process.env.NODE_ENV === "production")
      console.warn(
        `[ratelimit] Upstash belum dikonfigurasi — memakai limiter memori untuk "${prefix}".`,
      );
    return memoryLimiter(max, windowMs);
  }
  return new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(max, window),
    prefix: `portfolio:${prefix}`,
    analytics: false,
  });
}

export const contactLimiter = make("contact", 3, "1 h", 60 * 60 * 1000);
export const commentLimiter = make("comment", 5, "1 h", 60 * 60 * 1000);
export const tokenLimiter = make("token", 30, "1 h", 60 * 60 * 1000);

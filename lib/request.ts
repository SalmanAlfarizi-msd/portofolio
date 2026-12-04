import "server-only";
import { headers } from "next/headers";
import { createHash } from "node:crypto";

/** IP pengunjung (Vercel mengisi x-real-ip / x-forwarded-for). */
export async function clientIp() {
  const h = await headers();
  return (
    h.get("x-vercel-forwarded-for")?.split(",")[0]?.trim() ??
    h.get("x-real-ip") ??
    h.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "unknown"
  );
}

/** Kunci rate limit di-hash supaya IP asli tidak tersimpan di Redis. */
export const ipKey = (ip: string) =>
  createHash("sha256")
    .update(
      ip +
        (process.env.RATE_LIMIT_SALT ??
          process.env.UPSTASH_REDIS_REST_TOKEN ??
          process.env.KV_REST_API_TOKEN ??
          "portfolio"),
    )
    .digest("hex")
    .slice(0, 32);

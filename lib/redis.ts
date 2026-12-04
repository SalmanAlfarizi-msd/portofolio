import "server-only";
import { Redis } from "@upstash/redis";

/**
 * Klien Redis (Upstash). Mendukung dua nama env:
 * - UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN (Upstash langsung)
 * - KV_REST_API_URL / KV_REST_API_TOKEN (dibuat otomatis oleh integrasi Vercel)
 * null kalau belum dikonfigurasi (mode lokal → memori).
 */
const url = process.env.UPSTASH_REDIS_REST_URL ?? process.env.KV_REST_API_URL;
const token =
  process.env.UPSTASH_REDIS_REST_TOKEN ?? process.env.KV_REST_API_TOKEN;

export const redis = url && token ? new Redis({ url, token }) : null;

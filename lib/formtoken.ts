import "server-only";
import { randomBytes } from "node:crypto";
import { redis } from "./redis";

/**
 * Token anti-bot buatan sendiri (dipakai kalau kunci Cloudflare Turnstile asli
 * belum diisi). Token acak sekali pakai, disimpan di server, wajib berumur
 * minimal MIN_AGE (manusia butuh waktu mengisi form) dan maksimal TTL.
 */
const PREFIX = "ft:";
const MIN_AGE_MS = 3_000;
const TTL_S = 2 * 60 * 60;

const mem = new Map<string, number>();

export async function issueFormToken(): Promise<string> {
  const id = randomBytes(24).toString("base64url");
  const now = Date.now();
  if (redis) await redis.set(`portfolio:ft:${id}`, now, { ex: TTL_S });
  else {
    if (mem.size > 5000) mem.clear();
    mem.set(id, now);
  }
  return PREFIX + id;
}

export const isFormToken = (t: string) => t.startsWith(PREFIX);

/** true kalau token valid; token langsung hangus (sekali pakai). */
export async function consumeFormToken(token: string): Promise<boolean> {
  const id = token.slice(PREFIX.length);
  if (!/^[A-Za-z0-9_-]{32}$/.test(id)) return false;
  let issued: number | null;
  if (redis) issued = await redis.getdel<number>(`portfolio:ft:${id}`);
  else {
    issued = mem.get(id) ?? null;
    mem.delete(id);
  }
  if (issued == null) return false;
  const age = Date.now() - Number(issued);
  return age >= MIN_AGE_MS && age <= TTL_S * 1000;
}

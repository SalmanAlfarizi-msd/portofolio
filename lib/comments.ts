import "server-only";
import { randomUUID } from "node:crypto";
import { desc, eq } from "drizzle-orm";
import { createClient } from "@supabase/supabase-js";
import { db } from "./db";
import { comments } from "./db/schema";
import { redis } from "./redis";

const REDIS_KEY = "portfolio:comments";
const MAX_STORED = 300;

export type PublicComment = {
  id: string;
  name: string;
  content: string;
  avatarUrl: string | null;
  createdAt: string;
};

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const storage =
  supabaseUrl && serviceKey
    ? createClient(supabaseUrl, serviceKey, {
        auth: { persistSession: false, autoRefreshToken: false },
      }).storage
    : null;

// ---- Fallback memori (untuk coba-coba di laptop tanpa Supabase) ----
const g = globalThis as unknown as { __memComments?: PublicComment[] };
const mem = (g.__memComments ??= [
  {
    id: "welcome",
    name: "Salman",
    content: "Hai, selamat datang di website portofolio saya 👋",
    avatarUrl: null,
    createdAt: new Date(Date.now() - 2 * 86400000).toISOString(),
  },
]);

export async function listComments(limit = 50): Promise<PublicComment[]> {
  if (!db && redis) {
    try {
      const rows = await redis.lrange<PublicComment>(REDIS_KEY, 0, limit - 1);
      return rows.length ? rows : mem.slice(0, 1); // tampilkan sapaan kalau kosong
    } catch (err) {
      console.error("[comments] gagal memuat dari Redis", err);
      return [];
    }
  }
  if (!db) return mem.slice(0, limit);
  try {
    const rows = await db
      .select({
        id: comments.id,
        name: comments.name,
        content: comments.content,
        avatarUrl: comments.avatarUrl,
        createdAt: comments.createdAt,
      })
      .from(comments)
      .where(eq(comments.isHidden, false))
      .orderBy(desc(comments.createdAt))
      .limit(limit);
    return rows.map((r) => ({ ...r, createdAt: r.createdAt.toISOString() }));
  } catch (err) {
    console.error("[comments] gagal memuat", err);
    return [];
  }
}

export async function uploadAvatar(webp: Buffer): Promise<string | null> {
  const path = `${randomUUID()}.webp`;
  if (!storage) return `data:image/webp;base64,${webp.toString("base64")}`;
  const { error } = await storage.from("avatars").upload(path, webp, {
    contentType: "image/webp",
    cacheControl: "31536000",
    upsert: false,
  });
  if (error) {
    console.error("[comments] upload avatar gagal", error.message);
    return null;
  }
  return storage.from("avatars").getPublicUrl(path).data.publicUrl;
}

export async function insertComment(input: {
  name: string;
  content: string;
  avatarUrl: string | null;
}) {
  if (!db) {
    const c: PublicComment = {
      id: randomUUID(),
      ...input,
      createdAt: new Date().toISOString(),
    };
    if (redis) {
      await redis.lpush(REDIS_KEY, c);
      await redis.ltrim(REDIS_KEY, 0, MAX_STORED - 1);
    } else {
      mem.unshift(c);
      mem.length = Math.min(mem.length, MAX_STORED);
    }
    return c;
  }
  const [row] = await db.insert(comments).values(input).returning({
    id: comments.id,
    name: comments.name,
    content: comments.content,
    avatarUrl: comments.avatarUrl,
    createdAt: comments.createdAt,
  });
  return { ...row, createdAt: row.createdAt.toISOString() };
}

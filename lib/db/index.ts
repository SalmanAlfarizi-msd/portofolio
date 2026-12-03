import "server-only";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

const url = process.env.DATABASE_URL;

const globalForDb = globalThis as unknown as {
  sql?: ReturnType<typeof postgres>;
};

/** null kalau DATABASE_URL belum diisi (mode lokal pakai penyimpanan memori). */
export const db = url
  ? drizzle(
      (globalForDb.sql ??= postgres(url, {
        // Supabase pooler (transaction mode) tidak mendukung prepared statements
        prepare: false,
        max: 1,
        ssl: "require",
      })),
      { schema },
    )
  : null;

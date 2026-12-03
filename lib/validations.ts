import { z } from "zod";

/**
 * Skema dipakai di client (React Hook Form) DAN di server (Server Actions).
 * Pesan error berupa kunci kamus (validation.*) supaya bisa dua bahasa.
 */
const cleanText = (s: string) =>
  s
    .normalize("NFKC")
    // buang karakter kontrol (kecuali baris baru & tab)
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F​-‏‪-‮⁦-⁩]/g, "")
    .trim();

export const contactSchema = z.object({
  name: z
    .string()
    .transform(cleanText)
    .pipe(z.string().min(1, "nameRequired").max(50, "nameTooLong")),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .pipe(z.email("emailInvalid").max(254, "emailInvalid")),
  message: z
    .string()
    .transform(cleanText)
    .pipe(z.string().min(10, "messageShort").max(2000, "messageLong")),
  /** Honeypot: harus kosong. Bot biasanya mengisi semua field. */
  website: z.string().max(0).optional().or(z.literal("")),
});
export type ContactInput = z.input<typeof contactSchema>;

export const commentSchema = z.object({
  name: z
    .string()
    .transform((s) => cleanText(s).replace(/\s+/g, " "))
    .pipe(z.string().min(1, "nameRequired").max(50, "nameTooLong")),
  content: z
    .string()
    .transform(cleanText)
    .pipe(z.string().min(1, "commentRequired").max(500, "commentLong")),
  website: z.string().max(0).optional().or(z.literal("")),
});
export type CommentInput = z.input<typeof commentSchema>;

export const MAX_AVATAR_BYTES = 5 * 1024 * 1024;
export const AVATAR_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;

export type ActionResult<T = undefined> =
  | { ok: true; data?: T }
  | {
      ok: false;
      error:
        | "captcha"
        | "rateLimited"
        | "invalid"
        | "badWords"
        | "badFile"
        | "error";
      fields?: Record<string, string>;
    };

import "server-only";
import { consumeFormToken, isFormToken } from "./formtoken";

// Kunci uji resmi Cloudflare (selalu lolos) — HANYA dipakai saat development.
const TEST_SECRET = "1x0000000000000000000000000000000AA";

/** Turnstile asli aktif kalau kedua kunci (site & secret) diisi. */
export const turnstileEnabled = !!(
  process.env.TURNSTILE_SECRET_KEY && process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY
);

/**
 * Verifikasi "ini manusia":
 * - Turnstile asli kalau kuncinya diisi (token uji/dummy ditolak),
 * - selain itu token form sekali pakai buatan server (lib/formtoken).
 */
export async function verifyTurnstile(
  token: string | null | undefined,
  ip?: string,
) {
  if (!token || typeof token !== "string" || token.length > 2048) return false;

  if (isFormToken(token)) {
    // token buatan sendiri hanya berlaku kalau Turnstile asli tidak aktif
    if (turnstileEnabled) return false;
    return consumeFormToken(token);
  }

  const isProd = process.env.NODE_ENV === "production";
  if (!turnstileEnabled && isProd) return false; // tolak token dummy di produksi
  const secret = process.env.TURNSTILE_SECRET_KEY ?? TEST_SECRET;

  const body = new URLSearchParams({ secret, response: token });
  if (ip && ip !== "unknown") body.set("remoteip", ip);
  try {
    const res = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      { method: "POST", body, signal: AbortSignal.timeout(8000) },
    );
    const data = (await res.json()) as { success: boolean };
    return data.success === true;
  } catch (err) {
    console.error("[turnstile] verifikasi gagal", err);
    return false;
  }
}

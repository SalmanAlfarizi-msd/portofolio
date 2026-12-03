import "server-only";

// Kunci uji resmi Cloudflare (selalu lolos) — hanya untuk development.
// Isi TURNSTILE_SECRET_KEY di Vercel agar proteksi anti-bot benar-benar aktif.
const TEST_SECRET = "1x0000000000000000000000000000000AA";

export async function verifyTurnstile(
  token: string | null | undefined,
  ip?: string,
) {
  if (!token || typeof token !== "string" || token.length > 2048) return false;
  const secret = process.env.TURNSTILE_SECRET_KEY ?? TEST_SECRET;
  if (
    !process.env.TURNSTILE_SECRET_KEY &&
    process.env.NODE_ENV === "production"
  )
    console.warn(
      "[turnstile] TURNSTILE_SECRET_KEY belum diisi — memakai kunci uji.",
    );

  const body = new URLSearchParams({ secret, response: token });
  if (ip) body.set("remoteip", ip);
  try {
    const res = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        body,
        signal: AbortSignal.timeout(8000),
      },
    );
    const data = (await res.json()) as { success: boolean };
    return data.success === true;
  } catch (err) {
    console.error("[turnstile] verifikasi gagal", err);
    return false;
  }
}

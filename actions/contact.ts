"use server";

import { contactSchema, type ActionResult } from "@/lib/validations";
import { contactLimiter } from "@/lib/ratelimit";
import { verifyTurnstile } from "@/lib/turnstile";
import { clientIp, ipKey } from "@/lib/request";
import { ContactEmail } from "@/emails/ContactEmail";
import { sendOwnerMail } from "@/lib/mail";

export async function sendContact(formData: FormData): Promise<ActionResult> {
  const ip = await clientIp();

  // 1) Rate limit dulu (paling murah), lalu captcha
  const { success } = await contactLimiter.limit(ipKey(ip));
  if (!success) return { ok: false, error: "rateLimited" };

  if (
    !(await verifyTurnstile(
      formData.get("cf-turnstile-response") as string,
      ip,
    ))
  )
    return { ok: false, error: "captcha" };

  // 2) Validasi di server (jangan percaya data dari browser)
  const parsed = contactSchema.safeParse({
    name: formData.get("name") ?? "",
    email: formData.get("email") ?? "",
    message: formData.get("message") ?? "",
    website: formData.get("website") ?? "",
  });
  if (!parsed.success) {
    const fields = Object.fromEntries(
      parsed.error.issues.map((i) => [String(i.path[0]), i.message]),
    );
    return { ok: false, error: "invalid", fields };
  }
  const { name, email, message, website } = parsed.data;
  // Honeypot terisi → pura-pura sukses agar bot tidak tahu
  if (website) return { ok: true };

  // 3) Kirim email ke pemilik website
  const sent = await sendOwnerMail({
    subject: `Pesan portofolio dari ${name}`,
    replyTo: email,
    react: ContactEmail({ name, email, message }),
    text: `Nama: ${name}\nEmail: ${email}\n\n${message}`,
  });
  return sent ? { ok: true } : { ok: false, error: "error" };
}

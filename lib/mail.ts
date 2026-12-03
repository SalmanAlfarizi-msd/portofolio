import "server-only";
import type { ReactElement } from "react";
import { Resend } from "resend";

/**
 * Kirim email ke pemilik website (alamat di CONTACT_TO_EMAIL).
 * Mengembalikan true kalau terkirim. Tanpa RESEND_API_KEY di mode development,
 * isi email hanya dicetak ke terminal.
 */
export async function sendOwnerMail(opts: {
  subject: string;
  react: ReactElement;
  text: string;
  replyTo?: string;
}): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL;
  if (!apiKey || !to) {
    if (process.env.NODE_ENV !== "production") {
      console.info(
        `[mail] (dev) RESEND_API_KEY/CONTACT_TO_EMAIL belum diisi.\n${opts.subject}\n${opts.text}`,
      );
      return true;
    }
    console.error("[mail] RESEND_API_KEY / CONTACT_TO_EMAIL belum diisi");
    return false;
  }
  try {
    const { error } = await new Resend(apiKey).emails.send({
      from: process.env.RESEND_FROM || "Portfolio <onboarding@resend.dev>",
      to,
      replyTo: opts.replyTo,
      // buang baris baru → cegah header injection
      subject: opts.subject.replace(/[\r\n]+/g, " ").slice(0, 200),
      react: opts.react,
      text: opts.text,
    });
    if (error) {
      console.error("[mail] Resend error", error);
      return false;
    }
    return true;
  } catch (err) {
    console.error("[mail] gagal kirim", err);
    return false;
  }
}

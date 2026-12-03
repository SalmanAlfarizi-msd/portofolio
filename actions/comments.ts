"use server";

import { after } from "next/server";
import { sendOwnerMail } from "@/lib/mail";
import { siteUrl } from "@/lib/utils";
import { CommentEmail } from "@/emails/CommentEmail";
import { commentSchema, type ActionResult } from "@/lib/validations";
import { commentLimiter } from "@/lib/ratelimit";
import { verifyTurnstile } from "@/lib/turnstile";
import { clientIp, ipKey } from "@/lib/request";
import { hasProfanity } from "@/lib/profanity";
import { processAvatar } from "@/lib/image";
import {
  insertComment,
  uploadAvatar,
  type PublicComment,
} from "@/lib/comments";

export async function postComment(
  formData: FormData,
): Promise<ActionResult<PublicComment>> {
  const ip = await clientIp();

  const { success } = await commentLimiter.limit(ipKey(ip));
  if (!success) return { ok: false, error: "rateLimited" };

  if (
    !(await verifyTurnstile(
      formData.get("cf-turnstile-response") as string,
      ip,
    ))
  )
    return { ok: false, error: "captcha" };

  const parsed = commentSchema.safeParse({
    name: formData.get("name") ?? "",
    content: formData.get("content") ?? "",
    website: formData.get("website") ?? "",
  });
  if (!parsed.success) {
    const fields = Object.fromEntries(
      parsed.error.issues.map((i) => [String(i.path[0]), i.message]),
    );
    return { ok: false, error: "invalid", fields };
  }
  const { name, content, website } = parsed.data;
  if (website) return { ok: false, error: "invalid" };
  if (hasProfanity(name) || hasProfanity(content))
    return { ok: false, error: "badWords" };

  let avatarUrl: string | null = null;
  const avatar = formData.get("avatar");
  if (avatar instanceof File && avatar.size > 0) {
    const webp = await processAvatar(avatar);
    if (!webp) return { ok: false, error: "badFile" };
    avatarUrl = await uploadAvatar(webp);
    if (!avatarUrl) return { ok: false, error: "error" };
  }

  try {
    const comment = await insertComment({ name, content, avatarUrl });
    // Notifikasi email ke pemilik — dikirim setelah respons, gagal kirim tidak membatalkan komentar
    after(() =>
      sendOwnerMail({
        subject: `Komentar baru dari ${name}`,
        react: CommentEmail({ name, content, avatarUrl, siteUrl }),
        text: `Komentar baru di portofolio\n\nNama: ${name}\n\n${content}\n\n${siteUrl}/id#contact`,
      }),
    );
    return { ok: true, data: comment };
  } catch (err) {
    console.error("[comments] insert gagal", err);
    return { ok: false, error: "error" };
  }
}

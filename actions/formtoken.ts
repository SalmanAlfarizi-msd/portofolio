"use server";

import { issueFormToken } from "@/lib/formtoken";
import { tokenLimiter } from "@/lib/ratelimit";
import { clientIp, ipKey } from "@/lib/request";

/** Dipanggil form saat dibuka (hanya kalau Turnstile asli belum dipasang). */
export async function getFormToken(): Promise<string | null> {
  const { success } = await tokenLimiter.limit(ipKey(await clientIp()));
  if (!success) return null;
  return issueFormToken();
}

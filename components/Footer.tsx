"use client";

import { useI18n } from "./I18nProvider";
import { profile } from "@/data/profile";

export function Footer() {
  const { t } = useI18n();
  return (
    <footer className="border-t border-white/5 py-8 text-center text-xs text-white/40">
      © {new Date().getFullYear()} {profile.name} · {t.footer.made}
    </footer>
  );
}

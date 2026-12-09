"use client";

import { useI18n } from "./I18nProvider";
import { profile } from "@/data/profile";

export function Footer() {
  const { t } = useI18n();
  return (
    <footer className="border-t border-white/5 pt-8 pb-[calc(6.5rem+env(safe-area-inset-bottom))] text-center text-xs text-white/40 md:pb-8">
      © {new Date().getFullYear()} {profile.name} · {t.footer.made}
    </footer>
  );
}

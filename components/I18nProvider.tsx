"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { Dictionary } from "@/lib/dictionaries";
import type { Locale, Localized } from "@/lib/i18n";

type Ctx = { dict: Dictionary; locale: Locale };
const I18nContext = createContext<Ctx | null>(null);

export function I18nProvider({
  dict,
  locale,
  children,
}: Ctx & { children: ReactNode }) {
  return (
    <I18nContext.Provider value={{ dict, locale }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used inside I18nProvider");
  const l = (v: Localized) => v[ctx.locale];
  return { ...ctx, t: ctx.dict, l };
}

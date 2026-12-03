import "server-only";
import type { Locale } from "./i18n";
import type id from "@/dictionaries/id.json";

export type Dictionary = typeof id;

const dictionaries: Record<Locale, () => Promise<Dictionary>> = {
  id: () => import("@/dictionaries/id.json").then((m) => m.default),
  en: () => import("@/dictionaries/en.json").then((m) => m.default),
};

export const getDictionary = (locale: Locale) => dictionaries[locale]();

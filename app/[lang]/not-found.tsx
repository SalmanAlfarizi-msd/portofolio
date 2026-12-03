"use client";

import Link from "next/link";
import { useI18n } from "@/components/I18nProvider";

export default function NotFound() {
  const { t, locale } = useI18n();
  return (
    <main className="grid min-h-dvh place-items-center px-5 text-center">
      <div>
        <p className="text-8xl font-extrabold text-gradient">404</p>
        <h1 className="mt-4 text-2xl font-bold">{t.notFound.title}</h1>
        <Link
          href={`/${locale}`}
          className="mt-8 inline-block rounded-full bg-primary px-6 py-3 text-sm font-semibold transition hover:bg-blue-500"
        >
          {t.notFound.back}
        </Link>
      </div>
    </main>
  );
}

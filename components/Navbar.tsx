"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion, useMotionValueEvent, useScroll } from "motion/react";
import {
  Volume2,
  VolumeX,
  Languages,
  House,
  UserRound,
  LayoutGrid,
  MessageCircle,
} from "lucide-react";
import { useI18n } from "./I18nProvider";
import { useSound } from "./SoundProvider";
import { scrollToId } from "./SmoothScroll";
import { cn } from "@/lib/utils";

const SECTIONS = ["home", "about", "portfolio", "contact"] as const;
const ICONS = {
  home: House,
  about: UserRound,
  portfolio: LayoutGrid,
  contact: MessageCircle,
} as const;

export function Navbar() {
  const { t, locale } = useI18n();
  const { enabled, toggle, blip } = useSound();
  const pathname = usePathname();
  const router = useRouter();
  const isHome = pathname === `/${locale}`;
  const [active, setActive] = useState<(typeof SECTIONS)[number]>("home");
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { scrollY } = useScroll();
  // Sembunyi saat scroll ke bawah, muncul lagi saat scroll ke atas
  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setScrolled(y > 40);
    setHidden(y > 300 && y > prev + 2);
    if (y < prev - 2) setHidden(false);
  });

  useEffect(() => {
    if (!isHome) return;
    const obs = new IntersectionObserver(
      (entries) => {
        for (const e of entries)
          if (e.isIntersecting) setActive(e.target.id as typeof active);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    SECTIONS.forEach((id) => {
      const el = document.getElementById(id);
      if (el) obs.observe(el);
    });
    return () => obs.disconnect();
  }, [isHome]);

  const switchLang = () => {
    const next = locale === "id" ? "en" : "id";
    const rest = pathname.replace(/^\/(id|en)/, "");
    const hash = isHome ? `#${active}` : "";
    sessionStorage.setItem("restore-scroll", String(window.scrollY));
    router.replace(`/${next}${rest}${hash}`, { scroll: false });
  };

  // Setelah ganti bahasa, tetap di posisi scroll yang sama.
  useEffect(() => {
    const y = sessionStorage.getItem("restore-scroll");
    if (y) {
      sessionStorage.removeItem("restore-scroll");
      requestAnimationFrame(() => window.scrollTo(0, Number(y)));
    }
  }, [locale]);

  return (
    <>
      <motion.header
        className="fixed inset-x-0 top-4 z-50 hidden justify-center px-3 md:flex"
        animate={{ y: hidden ? -90 : 0, opacity: hidden ? 0 : 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 30 }}
      >
        <nav
          aria-label="Main"
          className={cn(
            "glass flex max-w-full items-center gap-0 rounded-full p-1 text-[11.5px] shadow-lg shadow-black/30 transition-[background-color,box-shadow] duration-500 sm:gap-1 sm:p-1.5 sm:text-[13px]",
            scrolled && "bg-[#0a1230]/70 shadow-xl shadow-black/50",
          )}
        >
          {SECTIONS.map((id) => {
            const isActive = isHome && active === id;
            return (
              <Link
                key={id}
                href={`/${locale}#${id}`}
                onClick={(e) => {
                  blip(660);
                  if (isHome) {
                    e.preventDefault();
                    scrollToId(id);
                  }
                }}
                aria-current={isActive ? "true" : undefined}
                className={cn(
                  "press relative rounded-full px-2 py-1.5 font-medium transition-colors duration-300 sm:px-4",
                  isActive ? "text-white" : "text-white/65 hover:text-white",
                )}
              >
                {isActive && (
                  <motion.span
                    layoutId="nav-pill"
                    className="absolute inset-0 -z-10 rounded-full bg-white/10 ring-1 ring-white/10"
                    transition={{ type: "spring", stiffness: 400, damping: 32 }}
                  />
                )}
                {t.nav[id]}
              </Link>
            );
          })}
          <span className="mx-0.5 h-5 w-px bg-white/10 sm:mx-1" aria-hidden />
          <button
            type="button"
            onClick={switchLang}
            aria-label={t.nav.switchLang}
            className="flex items-center gap-1 rounded-full px-2 py-1.5 font-semibold text-white/80 transition hover:bg-white/10 hover:text-white"
          >
            <Languages className="hidden h-3.5 w-3.5 sm:block" aria-hidden />
            {locale === "id" ? "ID" : "EN"}
          </button>
          <button
            type="button"
            onClick={toggle}
            aria-label={enabled ? t.nav.soundOff : t.nav.soundOn}
            aria-pressed={enabled}
            className="rounded-full p-1.5 text-white/80 sm:p-2 transition hover:bg-white/10 hover:text-white"
          >
            {enabled ? (
              <Volume2 className="h-4 w-4" />
            ) : (
              <VolumeX className="h-4 w-4" />
            )}
          </button>
        </nav>
      </motion.header>

      {/* HP: bar kapsul melayang di bawah (mudah dijangkau jempol), gaya Instagram */}
      <nav
        aria-label="Main mobile"
        className="pointer-events-none fixed inset-x-0 bottom-0 z-50 px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))] md:hidden"
      >
        <ul className="pointer-events-auto mx-auto flex max-w-sm items-center justify-between rounded-full border border-white/10 bg-[#0b1433]/95 p-1.5 shadow-2xl shadow-black/60 ring-1 ring-black/20 backdrop-blur-xl">
          {SECTIONS.map((id) => {
            const isActive = isHome && active === id;
            const Icon = ICONS[id];
            return (
              <li key={id} className="flex-1">
                <Link
                  href={`/${locale}#${id}`}
                  onClick={(e) => {
                    blip(660);
                    if (isHome) {
                      e.preventDefault();
                      scrollToId(id);
                    }
                  }}
                  aria-label={t.nav[id]}
                  aria-current={isActive ? "true" : undefined}
                  className={cn(
                    "press relative flex h-12 items-center justify-center rounded-full transition-colors duration-300",
                    isActive ? "text-white" : "text-white/55 active:text-white",
                  )}
                >
                  {isActive && (
                    <motion.span
                      layoutId="tab-pill"
                      className="absolute inset-0 rounded-full bg-white/12 ring-1 ring-white/10"
                      transition={{
                        type: "spring",
                        stiffness: 420,
                        damping: 34,
                      }}
                    />
                  )}
                  <Icon
                    className="relative h-6 w-6"
                    strokeWidth={isActive ? 2.5 : 1.9}
                    fill={isActive && id === "home" ? "currentColor" : "none"}
                    aria-hidden
                  />
                </Link>
              </li>
            );
          })}
          <li className="flex-1">
            <button
              type="button"
              onClick={switchLang}
              aria-label={t.nav.switchLang}
              className="press relative flex h-12 w-full items-center justify-center rounded-full text-white/55 transition-colors active:text-white"
            >
              <Languages className="h-6 w-6" strokeWidth={1.9} aria-hidden />
              <span className="absolute right-[18%] top-1.5 rounded-full bg-primary px-1 text-[8.5px] font-bold leading-[13px] text-white">
                {locale === "id" ? "ID" : "EN"}
              </span>
            </button>
          </li>
        </ul>
      </nav>

      {/* HP: tombol suara kecil di pojok kanan atas */}
      <button
        type="button"
        onClick={toggle}
        aria-label={enabled ? t.nav.soundOff : t.nav.soundOn}
        aria-pressed={enabled}
        className="glass fixed right-3 top-3 z-50 grid h-10 w-10 place-items-center rounded-full text-white/80 shadow-lg shadow-black/30 md:hidden"
      >
        {enabled ? (
          <Volume2 className="h-4 w-4" />
        ) : (
          <VolumeX className="h-4 w-4" />
        )}
      </button>
    </>
  );
}

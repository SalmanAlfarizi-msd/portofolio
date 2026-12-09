"use client";

import { useEffect, useRef, useState } from "react";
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
  // Saat tab diketuk, blok aktif langsung pindah; observer diabaikan sebentar
  // supaya blok tidak "lompat-lompat" melewati section lain selama scroll.
  const lockUntil = useRef(0);
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { scrollY } = useScroll();
  // Sembunyi saat scroll ke bawah, muncul lagi saat scroll ke atas
  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setScrolled(y > 40);
    const atBottom =
      y + window.innerHeight >= document.documentElement.scrollHeight - 80;
    if (Date.now() < lockUntil.current || y < 300 || atBottom) setHidden(false);
    else if (y > prev + 4) setHidden(true);
    else if (y < prev - 4) setHidden(false);
  });

  useEffect(() => {
    if (!isHome) return;
    const obs = new IntersectionObserver(
      (entries) => {
        for (const e of entries)
          if (e.isIntersecting && Date.now() > lockUntil.current)
            setActive(e.target.id as typeof active);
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
      <motion.nav
        aria-label="Main mobile"
        initial={{ y: 110, opacity: 0 }}
        animate={{ y: hidden ? 110 : 0, opacity: hidden ? 0 : 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 28, mass: 0.9 }}
        className="pointer-events-none fixed inset-x-0 bottom-0 z-50 px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))] will-change-transform md:hidden"
      >
        <ul className="pointer-events-auto relative mx-auto flex max-w-sm items-stretch overflow-hidden rounded-full bg-[#0b1433]/95 px-2 shadow-[inset_0_-2px_0_#3b82f6,0_14px_30px_-8px_rgba(0,0,0,0.7),0_6px_18px_-6px_rgba(59,130,246,0.35)] ring-1 ring-white/10 backdrop-blur-xl">
          {[...SECTIONS, "lang" as const].map((id) => {
            const isLang = id === "lang";
            const isActive = !isLang && isHome && active === id;
            const Icon = isLang ? Languages : ICONS[id];
            const label = isLang ? (locale === "id" ? "ID" : "EN") : t.nav[id];
            const inner = (
              <>
                {isActive && (
                  <motion.span
                    layoutId="tab-hill"
                    aria-hidden
                    className="pointer-events-none absolute -inset-x-3 bottom-0 top-0"
                    transition={{
                      type: "spring",
                      stiffness: 300,
                      damping: 30,
                      mass: 0.9,
                    }}
                  >
                    <svg
                      viewBox="0 0 100 64"
                      preserveAspectRatio="none"
                      className="h-full w-full overflow-visible"
                    >
                      <defs>
                        <linearGradient
                          id="hill-fill"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="0"
                            stopColor="#3b82f6"
                            stopOpacity="0.28"
                          />
                          <stop
                            offset="1"
                            stopColor="#0b1433"
                            stopOpacity="1"
                          />
                        </linearGradient>
                      </defs>
                      <path
                        d="M0 64 C 20 64 22 3 50 3 C 78 3 80 64 100 64 Z"
                        fill="url(#hill-fill)"
                      />
                      <path
                        d="M0 63 C 20 63 22 3 50 3 C 78 3 80 63 100 63"
                        fill="none"
                        stroke="#3b82f6"
                        strokeWidth="2"
                        vectorEffect="non-scaling-stroke"
                        style={{
                          filter: "drop-shadow(0 0 5px rgba(59,130,246,0.8))",
                        }}
                      />
                    </svg>
                  </motion.span>
                )}
                <motion.span
                  className="relative grid place-items-center"
                  animate={{ y: isActive ? -3 : 0, scale: isActive ? 1.1 : 1 }}
                  whileTap={{ scale: 0.8 }}
                  transition={{ type: "spring", stiffness: 480, damping: 18 }}
                >
                  <Icon
                    className={cn(
                      "h-[22px] w-[22px] transition-colors duration-300",
                      isActive &&
                        "text-primary-light drop-shadow-[0_0_6px_rgba(96,165,250,0.7)]",
                    )}
                    strokeWidth={isActive ? 2.4 : 1.9}
                    fill={isActive && id === "home" ? "currentColor" : "none"}
                    aria-hidden
                  />
                </motion.span>
                <motion.span
                  className={cn(
                    "relative text-[10px] font-semibold tracking-wide transition-colors duration-300",
                    isActive ? "text-primary-light" : "text-white/60",
                  )}
                  animate={{ y: isActive ? -2 : 0 }}
                  transition={{ type: "spring", stiffness: 400, damping: 24 }}
                >
                  {label}
                </motion.span>
              </>
            );
            const cls =
              "relative flex h-16 w-full flex-col items-center justify-center gap-1 text-white/70 [-webkit-tap-highlight-color:transparent]";
            return (
              <li key={id} className="relative flex-1">
                {isLang ? (
                  <button
                    type="button"
                    onClick={() => {
                      navigator.vibrate?.(8);
                      switchLang();
                    }}
                    aria-label={t.nav.switchLang}
                    className={cls}
                  >
                    {inner}
                  </button>
                ) : (
                  <Link
                    href={`/${locale}#${id}`}
                    onClick={(e) => {
                      blip(660);
                      navigator.vibrate?.(8);
                      if (isHome) {
                        e.preventDefault();
                        lockUntil.current = Date.now() + 2200;
                        setActive(id);
                        scrollToId(id);
                      }
                    }}
                    aria-current={isActive ? "true" : undefined}
                    className={cls}
                  >
                    {inner}
                  </Link>
                )}
              </li>
            );
          })}
        </ul>
      </motion.nav>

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

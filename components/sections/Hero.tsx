"use client";

import { useEffect, useRef } from "react";
import { ArrowRight, ChevronDown, Send } from "lucide-react";
import {
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { useI18n } from "../I18nProvider";
import { scrollToId } from "../SmoothScroll";
import { TypingText } from "../ui/TypingText";
import { SocialIcon } from "../ui/SocialIcon";
import { LanyardSlot } from "../three/LanyardSlot";
import { socials } from "@/data/profile";

const EASE = [0.16, 1, 0.3, 1] as const;

/** Judul muncul kata per kata dengan efek blur → tajam. */
function Words({
  text,
  className,
  wordClassName,
  delay = 0,
}: {
  text: string;
  className?: string;
  wordClassName?: string;
  delay?: number;
}) {
  return (
    <span className={className}>
      {text.split(" ").map((w, i) => (
        <span
          key={i}
          className="inline-block overflow-hidden pb-[0.08em] align-bottom"
        >
          <motion.span
            className={`inline-block ${wordClassName ?? ""}`}
            initial={{ y: "105%", opacity: 0, filter: "blur(10px)" }}
            animate={{
              y: "0%",
              opacity: 1,
              filter: "blur(0px)",
              transitionEnd: { filter: "none" },
            }}
            transition={{ duration: 1, delay: delay + i * 0.08, ease: EASE }}
          >
            {w}
            {" "}
          </motion.span>
        </span>
      ))}
    </span>
  );
}

export function Hero() {
  const { t } = useI18n();

  // Parallax halus mengikuti mouse
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 60, damping: 18, mass: 0.6 });
  const sy = useSpring(my, { stiffness: 60, damping: 18, mass: 0.6 });
  const textX = useTransform(sx, (v) => v * -14);
  const mouseY = useTransform(sy, (v) => v * -10);
  const glowX = useTransform(sx, (v) => v * 40);
  const glowY = useTransform(sy, (v) => v * 30);
  // Saat di-scroll, isi Hero bergerak lebih lambat & memudar (parallax, jalan juga di HP)
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const scrollY = useTransform(scrollYProgress, [0, 1], [0, 140]);
  const scrollFade = useTransform(scrollYProgress, [0, 0.35], [1, 0]);
  const textY = useTransform(() => mouseY.get() + scrollY.get() * 0.6);

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const onMove = (e: PointerEvent) => {
      mx.set(e.clientX / window.innerWidth - 0.5);
      my.set(e.clientY / window.innerHeight - 0.5);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [mx, my]);

  return (
    <section
      ref={sectionRef}
      id="home"
      className="relative min-h-svh scroll-mt-0 overflow-hidden"
    >
      {/* cahaya biru yang ikut bergerak */}
      <motion.div
        aria-hidden
        style={{ x: glowX, y: glowY }}
        className="pointer-events-none absolute left-[8%] top-[22%] h-[420px] w-[420px] rounded-full bg-primary/20 blur-[120px]"
      />

      <div className="mx-auto grid min-h-svh max-w-6xl grid-cols-1 items-center gap-2 px-5 pt-28 md:grid-cols-2 md:gap-6 md:pt-0">
        <motion.div
          style={{ x: textX, y: textY, opacity: scrollFade }}
          className="relative z-10 min-w-0"
        >
          <h1 className="text-[2.35rem] font-extrabold leading-[1.08] tracking-tight [overflow-wrap:anywhere] min-[400px]:text-[2.6rem] md:text-[2.9rem] lg:text-[3.6rem] xl:text-[4rem]">
            <Words
              text={t.hero.welcome}
              className="text-gradient"
              delay={0.35}
            />
            <br />
            <Words text={t.hero.title} delay={0.55} />
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 1, ease: EASE }}
            className="mt-4 min-h-[1.75rem] text-lg font-semibold text-primary-light"
          >
            <TypingText words={t.hero.roles} />
          </motion.p>

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 1.1, ease: EASE }}
            className="mt-5 max-w-lg text-[15px] leading-relaxed text-muted sm:text-base"
          >
            {t.hero.intro}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 1.25, ease: EASE }}
            className="mt-8 flex flex-wrap gap-3"
          >
            <button
              type="button"
              onClick={() => scrollToId("portfolio")}
              className="magnetic shine press group inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold shadow-lg shadow-primary/30 transition-[background-color,box-shadow] duration-300 hover:bg-blue-500 hover:shadow-primary/50"
            >
              {t.hero.seeProjects}
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </button>
            <button
              type="button"
              onClick={() => scrollToId("contact")}
              className="glass magnetic press group inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold transition-colors duration-300 hover:bg-white/10"
            >
              {t.hero.contactMe}
              <Send className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 1.4 }}
            className="mt-10 flex flex-wrap items-center gap-x-4 gap-y-3"
          >
            <span className="text-[11px] font-bold tracking-[0.25em] text-primary-light">
              {t.hero.findMe.toUpperCase()}
            </span>
            <span className="h-px w-8 bg-white/15" aria-hidden />
            {socials.map((s, i) => (
              <motion.span
                key={s.key}
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{
                  type: "spring",
                  stiffness: 300,
                  damping: 18,
                  delay: 1.5 + i * 0.07,
                }}
              >
                <a
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.label}
                  data-magnet="0.45"
                  className="glass magnetic press grid h-9 w-9 place-items-center rounded-full text-white/70 transition-colors duration-300 hover:border-primary/50 hover:bg-primary/20 hover:text-white"
                >
                  <SocialIcon name={s.key} className="h-4 w-4" />
                </a>
              </motion.span>
            ))}
          </motion.div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: -40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.2, delay: 0.2, ease: EASE }}
          className="relative h-[540px] md:pointer-events-none md:absolute md:inset-0 md:z-20 md:h-auto"
        >
          <LanyardSlot />
        </motion.div>
      </div>

      {/* indikator scroll */}
      <motion.button
        type="button"
        onClick={() => scrollToId("about")}
        aria-label={t.nav.about}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2 }}
        className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-1 text-[10px] font-semibold tracking-[0.3em] text-white/40 transition-colors hover:text-white md:flex"
      >
        SCROLL
        <ChevronDown className="h-4 w-4 animate-bounce" />
      </motion.button>
    </section>
  );
}

"use client";

import {
  motion,
  useScroll,
  useSpring,
  useMotionValueEvent,
  AnimatePresence,
} from "motion/react";
import { useState } from "react";
import { ArrowUp } from "lucide-react";
import { useI18n } from "./I18nProvider";

/** Progress bar scroll di atas layar + tombol kembali ke atas. */
export function ScrollExtras() {
  const { locale } = useI18n();
  const { scrollYProgress, scrollY } = useScroll();
  const width = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 30,
    mass: 0.3,
  });
  const [showTop, setShowTop] = useState(false);
  useMotionValueEvent(scrollY, "change", (y) => setShowTop(y > 900));

  const toTop = () => {
    const lenis = (
      window as unknown as { __lenis?: { scrollTo: (n: number) => void } }
    ).__lenis;
    if (lenis) lenis.scrollTo(0);
    else window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <>
      <motion.div
        aria-hidden
        style={{ scaleX: width }}
        className="fixed inset-x-0 top-0 z-[60] h-[2px] origin-left bg-gradient-to-r from-primary via-primary-light to-sky-300"
      />
      <AnimatePresence>
        {showTop && (
          <motion.button
            type="button"
            onClick={toTop}
            aria-label={locale === "id" ? "Kembali ke atas" : "Back to top"}
            initial={{ opacity: 0, scale: 0.6, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.6, y: 20 }}
            transition={{ type: "spring", stiffness: 320, damping: 24 }}
            className="glass magnetic press fixed bottom-[calc(5.5rem+env(safe-area-inset-bottom))] right-4 z-40 grid h-11 w-11 md:bottom-6 md:left-6 md:right-auto place-items-center rounded-full text-white/80 shadow-lg shadow-black/40 hover:text-white"
            data-magnet="0.4"
          >
            <ArrowUp className="h-4 w-4" />
          </motion.button>
        )}
      </AnimatePresence>
    </>
  );
}

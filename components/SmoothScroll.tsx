"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { animate } from "motion";

export function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Di layar sentuh, scroll bawaan HP jauh lebih mulus & stabil
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const lenis = new Lenis({
      lerp: 0.085,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.4,
      anchors: { offset: -80 },
    });
    (window as unknown as { __lenis?: Lenis }).__lenis = lenis;
    let raf = 0;
    const loop = (t: number) => {
      lenis.raf(t);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      lenis.destroy();
    };
  }, []);
  return null;
}

/** Scroll halus ke section (dipakai tombol & navbar). */
export function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  const lenis = (window as unknown as { __lenis?: Lenis }).__lenis;
  if (lenis) lenis.scrollTo(el, { offset: -80 });
  else smoothWindowScroll(el.getBoundingClientRect().top + window.scrollY - 8);
  history.replaceState(null, "", `#${id}`);
}

let stopCurrent: (() => void) | null = null;

/** Scroll halus berkurva (untuk HP) — durasi menyesuaikan jarak, bisa disela jari. */
function smoothWindowScroll(target: number) {
  stopCurrent?.();
  const from = window.scrollY;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  const to = Math.max(0, Math.min(target, max));
  const dist = Math.abs(to - from);
  if (dist < 2) return;
  const duration = Math.min(1.1, 0.45 + dist / 4000);
  const html = document.documentElement;
  const prevBehavior = html.style.scrollBehavior;
  html.style.scrollBehavior = "auto";
  const controls = animate(from, to, {
    duration,
    ease: [0.65, 0, 0.35, 1],
    onUpdate: (y) => window.scrollTo(0, y),
    onComplete: cleanup,
  });
  const cancel = () => controls.stop();
  window.addEventListener("touchstart", cancel, { passive: true, once: true });
  window.addEventListener("wheel", cancel, { passive: true, once: true });
  function cleanup() {
    html.style.scrollBehavior = prevBehavior;
    window.removeEventListener("touchstart", cancel);
    window.removeEventListener("wheel", cancel);
  }
  stopCurrent = () => {
    controls.stop();
    cleanup();
  };
}

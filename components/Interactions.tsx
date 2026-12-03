"use client";

import { useEffect, useRef } from "react";

/**
 * Satu listener global untuk semua efek mouse (ringan, tanpa re-render React):
 * - .spotlight  → cahaya mengikuti mouse (CSS var --mx/--my)
 * - .tilt       → kartu miring 3D (CSS var --rx/--ry)
 * - .magnetic   → elemen tertarik ke arah kursor (CSS var --mgx/--mgy)
 * - kursor custom (titik + cincin) yang membesar di atas elemen interaktif
 * Otomatis nonaktif di layar sentuh & saat prefers-reduced-motion.
 */
export function Interactions() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);

  // ===== Layar sentuh: cahaya saat disentuh, kartu menyala saat di tengah layar, getar halus =====
  useEffect(() => {
    if (window.matchMedia("(pointer: fine)").matches) return;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const timers = new WeakMap<HTMLElement, number>();

    const onDown = (e: PointerEvent) => {
      const target = e.target as Element | null;
      const spot = target?.closest<HTMLElement>(".spotlight");
      if (spot) {
        const r = spot.getBoundingClientRect();
        spot.style.setProperty("--mx", `${e.clientX - r.left}px`);
        spot.style.setProperty("--my", `${e.clientY - r.top}px`);
        spot.dataset.touch = "true";
        clearTimeout(timers.get(spot));
        timers.set(
          spot,
          window.setTimeout(() => (spot.dataset.touch = "false"), 650),
        );
      }
      // getar halus saat menekan tombol (Android)
      if (
        target?.closest("button, a, [role='tab'], label") &&
        "vibrate" in navigator
      ) {
        try {
          navigator.vibrate(8);
        } catch {
          /* abaikan */
        }
      }
    };
    window.addEventListener("pointerdown", onDown, { passive: true });

    // Kartu yang sedang berada di tengah layar ikut menyala → terasa "hidup" saat di-scroll
    let io: IntersectionObserver | null = null;
    let mo: MutationObserver | null = null;
    if (!reduced) {
      const obs = new IntersectionObserver(
        (entries) => {
          for (const en of entries) {
            (en.target as HTMLElement).dataset.inview = en.isIntersecting
              ? "true"
              : "false";
          }
        },
        { rootMargin: "-38% 0px -38% 0px" },
      );
      io = obs;
      const scan = () =>
        document
          .querySelectorAll<HTMLElement>(".spotlight:not([data-io])")
          .forEach((el) => {
            el.dataset.io = "1";
            obs.observe(el);
          });
      scan();
      mo = new MutationObserver(scan);
      mo.observe(document.body, { childList: true, subtree: true });
    }
    return () => {
      window.removeEventListener("pointerdown", onDown);
      io?.disconnect();
      mo?.disconnect();
    };
  }, []);

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)").matches;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (!fine) return;

    const root = document.documentElement;
    const useCursor = !reduced;
    if (useCursor) root.classList.add("has-cursor");

    let mx = -100,
      my = -100,
      rx = -100,
      ry = -100,
      raf = 0,
      visible = false;
    let tiltEl: HTMLElement | null = null;
    let magEl: HTMLElement | null = null;

    const resetTilt = () => {
      if (!tiltEl) return;
      tiltEl.style.setProperty("--rx", "0deg");
      tiltEl.style.setProperty("--ry", "0deg");
      tiltEl.dataset.tilting = "false";
      tiltEl = null;
    };
    const resetMag = () => {
      if (!magEl) return;
      magEl.style.setProperty("--mgx", "0px");
      magEl.style.setProperty("--mgy", "0px");
      magEl.dataset.pulling = "false";
      magEl = null;
    };

    const onMove = (e: PointerEvent) => {
      mx = e.clientX;
      my = e.clientY;
      if (!visible && useCursor) {
        visible = true;
        rx = mx;
        ry = my;
        dot.current?.style.setProperty("opacity", "1");
        ring.current?.style.setProperty("opacity", "1");
      }
      const target = e.target as Element | null;

      // spotlight
      const spot = target?.closest<HTMLElement>(".spotlight");
      if (spot) {
        const r = spot.getBoundingClientRect();
        spot.style.setProperty("--mx", `${mx - r.left}px`);
        spot.style.setProperty("--my", `${my - r.top}px`);
      }

      if (reduced) return;

      // tilt
      const t = target?.closest<HTMLElement>(".tilt") ?? null;
      if (t !== tiltEl) resetTilt();
      if (t) {
        tiltEl = t;
        const r = t.getBoundingClientRect();
        const px = (mx - r.left) / r.width - 0.5;
        const py = (my - r.top) / r.height - 0.5;
        const max = Number(t.dataset.tiltMax ?? 8);
        t.dataset.tilting = "true";
        t.style.setProperty("--rx", `${(-py * max).toFixed(2)}deg`);
        t.style.setProperty("--ry", `${(px * max).toFixed(2)}deg`);
      }

      // magnetic
      const m = target?.closest<HTMLElement>(".magnetic") ?? null;
      if (m !== magEl) resetMag();
      if (m) {
        magEl = m;
        const r = m.getBoundingClientRect();
        const strength = Number(m.dataset.magnet ?? 0.3);
        m.dataset.pulling = "true";
        m.style.setProperty(
          "--mgx",
          `${((mx - (r.left + r.width / 2)) * strength).toFixed(1)}px`,
        );
        m.style.setProperty(
          "--mgy",
          `${((my - (r.top + r.height / 2)) * strength).toFixed(1)}px`,
        );
      }

      // kursor membesar di atas elemen interaktif
      if (ring.current) {
        const hot = target?.closest(
          "a, button, [role='tab'], label, input, textarea, [data-cursor]",
        );
        ring.current.dataset.hover = hot ? "true" : "false";
      }
    };

    const onLeave = () => {
      resetTilt();
      resetMag();
      visible = false;
      dot.current?.style.setProperty("opacity", "0");
      ring.current?.style.setProperty("opacity", "0");
    };
    const onDown = () => ring.current && (ring.current.dataset.down = "true");
    const onUp = () => ring.current && (ring.current.dataset.down = "false");

    const loop = () => {
      // cincin mengikuti dengan sedikit jeda → terasa halus
      rx += (mx - rx) * 0.18;
      ry += (my - ry) * 0.18;
      if (dot.current)
        dot.current.style.transform = `translate3d(${mx}px, ${my}px, 0)`;
      if (ring.current)
        ring.current.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
      raf = requestAnimationFrame(loop);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    window.addEventListener("blur", onLeave);
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    if (useCursor) raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      root.classList.remove("has-cursor");
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("blur", onLeave);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
    };
  }, []);

  return (
    <>
      <div
        ref={ring}
        className="cursor-ring hidden opacity-0 [@media(pointer:fine)]:block"
        aria-hidden
      />
      <div
        ref={dot}
        className="cursor-dot hidden opacity-0 [@media(pointer:fine)]:block"
        aria-hidden
      />
    </>
  );
}

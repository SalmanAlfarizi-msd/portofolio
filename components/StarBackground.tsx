"use client";

import { useEffect, useRef } from "react";

/** Langit berbintang + meteor (canvas 2D, ringan, pause saat tab tidak aktif). */
export function StarBackground() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    let w = 0,
      h = 0,
      dpr = 1,
      raf = 0;
    type Star = {
      x: number;
      y: number;
      r: number;
      tw: number;
      sp: number;
      depth: number;
    };
    type Meteor = {
      x: number;
      y: number;
      vx: number;
      vy: number;
      life: number;
    };
    let stars: Star[] = [];
    const meteors: Meteor[] = [];
    let scrollY = window.scrollY;
    // parallax mouse (bintang dekat bergerak lebih jauh)
    let tx = 0,
      ty = 0,
      px = 0,
      py = 0;
    const onPointer = (e: PointerEvent) => {
      tx = e.clientX / w - 0.5;
      ty = e.clientY / h - 0.5;
    };

    let lastW = 0;
    const resize = () => {
      // Di HP, address bar muncul/hilang memicu resize tinggi saja → abaikan supaya bintang tidak "lompat"
      if (window.innerWidth === lastW && h >= window.innerHeight) return;
      lastW = window.innerWidth;
      dpr = Math.min(window.devicePixelRatio, 2);
      w = window.innerWidth;
      h = Math.max(window.innerHeight, canvas.getBoundingClientRect().height);
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round((w * h) / 4200);
      stars = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 1.2 + 0.2,
        tw: Math.random() * Math.PI * 2,
        sp: 0.5 + Math.random() * 1.5,
        depth: 0.2 + Math.random() * 0.8,
      }));
    };

    const onScroll = () => (scrollY = window.scrollY);

    const draw = (t: number) => {
      ctx.clearRect(0, 0, w, h);
      px += (tx - px) * 0.04;
      py += (ty - py) * 0.04;
      for (const s of stars) {
        const a = reduced
          ? 0.7
          : 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 0.001 * s.sp + s.tw));
        const y =
          (((s.y - scrollY * s.depth * 0.15 - py * s.depth * 28) % h) + h) % h;
        const x = s.x - px * s.depth * 36;
        ctx.globalAlpha = a;
        ctx.fillStyle = s.r > 1.1 ? "#cfe0ff" : "#ffffff";
        ctx.beginPath();
        ctx.arc(x, y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      if (!reduced && Math.random() < 0.006 && meteors.length < 2) {
        meteors.push({
          x: Math.random() * w * 0.8 + w * 0.2,
          y: Math.random() * h * 0.4,
          vx: -(6 + Math.random() * 5),
          vy: 2.5 + Math.random() * 2,
          life: 1,
        });
      }
      for (let i = meteors.length - 1; i >= 0; i--) {
        const m = meteors[i];
        const grad = ctx.createLinearGradient(
          m.x,
          m.y,
          m.x - m.vx * 14,
          m.y - m.vy * 14,
        );
        grad.addColorStop(0, `rgba(255,255,255,${m.life})`);
        grad.addColorStop(1, "rgba(96,165,250,0)");
        ctx.globalAlpha = 1;
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(m.x, m.y);
        ctx.lineTo(m.x - m.vx * 14, m.y - m.vy * 14);
        ctx.stroke();
        m.x += m.vx;
        m.y += m.vy;
        m.life -= 0.012;
        if (m.life <= 0 || m.x < -200 || m.y > h + 200) meteors.splice(i, 1);
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(draw);
    };

    resize();
    raf = requestAnimationFrame(draw);
    window.addEventListener("resize", resize);
    window.addEventListener("scroll", onScroll, { passive: true });
    if (!reduced)
      window.addEventListener("pointermove", onPointer, { passive: true });
    const onVis = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden) raf = requestAnimationFrame(draw);
    };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onPointer);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  return (
    <>
      <div className="space-bg" aria-hidden />
      <canvas
        ref={ref}
        aria-hidden
        className="pointer-events-none fixed left-0 top-0 -z-10 w-full"
        style={{ height: "100lvh" }}
      />
    </>
  );
}

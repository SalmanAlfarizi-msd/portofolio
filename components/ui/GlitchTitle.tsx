"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";
import { cn } from "@/lib/utils";

gsap.registerPlugin(ScrambleTextPlugin);

/** Judul section dengan efek scramble + glitch saat pertama kali terlihat. */
export function GlitchTitle({
  text,
  className,
}: {
  text: string;
  className?: string;
}) {
  const ref = useRef<HTMLHeadingElement>(null);
  const [glitching, setGlitching] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.textContent = text;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let tween: gsap.core.Tween | undefined;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        obs.disconnect();
        setGlitching(true);
        tween = gsap.to(el, {
          duration: 1.1,
          scrambleText: { text, chars: "!<>-_\\/[]{}—=+*^?#01", speed: 0.6 },
          onComplete: () => setGlitching(false),
        });
      },
      { threshold: 0.6 },
    );
    obs.observe(el);
    return () => {
      obs.disconnect();
      tween?.kill();
    };
  }, [text]);

  return (
    <h2
      ref={ref}
      data-text={text}
      data-glitching={glitching}
      className={cn(
        "glitch text-center text-4xl font-extrabold tracking-tight md:text-5xl",
        className,
      )}
    >
      {text}
    </h2>
  );
}

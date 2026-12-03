"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { motion, useMotionValue, useTransform } from "motion/react";
import { profile, socials } from "@/data/profile";
import { useI18n } from "../I18nProvider";

const Lanyard = dynamic(() => import("./Lanyard"), { ssr: false });

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

let cachedMode: "3d" | "lite" | null = null;
function getMode(): "3d" | "lite" {
  if (cachedMode) return cachedMode;
  const small = window.matchMedia("(max-width: 767px)").matches;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  cachedMode = small || reduced || !hasWebGL() ? "lite" : "3d";
  return cachedMode;
}
const subscribe = () => () => {};

/** 3D di desktop; kartu ringan (CSS) di HP, reduced-motion, atau tanpa WebGL. */
export function LanyardSlot() {
  const { t } = useI18n();
  const mode = useSyncExternalStore(
    subscribe,
    getMode,
    () => "pending" as const,
  );

  useEffect(() => {
    if (mode === "lite") window.dispatchEvent(new Event("lanyard:ready"));
  }, [mode]);

  return (
    <div data-lanyard className="relative h-full w-full">
      {mode === "3d" && (
        <>
          <Lanyard />
          <p className="pointer-events-none absolute bottom-[14%] left-1/2 -translate-x-1/2 text-xs text-white/40 md:left-3/4">
            {t.hero.dragHint}
          </p>
        </>
      )}
      {mode === "lite" && <LiteCard />}
    </div>
  );
}

function LiteCard() {
  const { t } = useI18n();
  const initials = `${profile.firstName[0]}${profile.lastName[0]}`;
  const [flipped, setFlipped] = useState(false);
  const [qr, setQr] = useState<string | null>(null);
  const moved = useRef(false);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  // kartu ikut miring mengikuti arah tarikan
  const rotate = useTransform(x, [-160, 160], [-22, 22]);
  const rotateX = useTransform(y, [-120, 120], [14, -14]);
  // tali selalu nyambung dari titik gantung ke klip kartu
  const STRAP = 112;
  const strapLen = useTransform(() =>
    Math.hypot(x.get(), Math.max(8, STRAP + y.get())),
  );
  const strapAngle = useTransform(
    () => (-Math.atan2(x.get(), Math.max(8, STRAP + y.get())) * 180) / Math.PI,
  );
  const strapText = `${profile.name.toUpperCase()} · FULL STACK DEV · `;
  const qrUrl = socials.find((s) => s.key === "github")?.url ?? "";

  useEffect(() => {
    if (!qrUrl) return;
    import("qrcode").then((QR) =>
      QR.toDataURL(qrUrl, {
        width: 240,
        margin: 1,
        color: { dark: "#05070f", light: "#ffffff" },
      }).then(setQr),
    );
  }, [qrUrl]);

  return (
    <div className="flex h-full flex-col items-center">
      <div className="relative h-28 w-full shrink-0" aria-hidden>
        <motion.div
          style={{ height: strapLen, rotate: strapAngle }}
          className="absolute left-1/2 top-0 -ml-3 w-6 origin-top overflow-hidden bg-gradient-to-b from-blue-900 to-blue-600 shadow-[inset_0_0_0_1px_rgba(147,197,253,0.25)]"
        >
          <p className="whitespace-nowrap pt-2 text-[8.5px] font-bold leading-6 tracking-[0.18em] text-white/85 [writing-mode:vertical-rl]">
            {strapText.repeat(4)}
          </p>
        </motion.div>
      </div>
      <div className="origin-top animate-[swing_4s_ease-in-out_infinite] motion-reduce:animate-none">
        <motion.div
          drag
          dragSnapToOrigin
          dragElastic={0.55}
          dragConstraints={{ left: -140, right: 140, top: -60, bottom: 200 }}
          dragTransition={{ bounceStiffness: 260, bounceDamping: 12 }}
          whileDrag={{ scale: 1.04 }}
          onDragStart={() => (moved.current = true)}
          onTap={() => {
            if (moved.current) {
              moved.current = false;
              return;
            }
            setFlipped((f) => !f);
            if ("vibrate" in navigator) navigator.vibrate?.(10);
          }}
          style={{
            x,
            y,
            rotate,
            rotateX,
            originY: 0,
            touchAction: "none",
            perspective: 900,
          }}
          className="relative cursor-grab touch-none select-none active:cursor-grabbing"
          role="button"
          aria-label={t.hero.dragHint}
        >
          <div
            className="mx-auto -mt-1 h-4 w-12 rounded-sm bg-indigo-200/90"
            aria-hidden
          />
          <motion.div
            animate={{ rotateY: flipped ? 180 : 0 }}
            transition={{ type: "spring", stiffness: 160, damping: 18 }}
            style={{ transformStyle: "preserve-3d" }}
            className="relative mt-1 h-[340px] w-56"
          >
            {/* depan */}
            <div className="absolute inset-0 overflow-hidden rounded-3xl border border-blue-300/30 bg-gradient-to-br from-[#0d1736] via-[#0a1027] to-[#050812] p-5 shadow-2xl shadow-blue-900/40 [backface-visibility:hidden]">
              <p className="text-[10px] font-bold tracking-[0.3em] text-primary-light">
                ID · PORTFOLIO
              </p>
              <p className="mt-1 text-3xl font-extrabold">
                DEV<span className="text-white/15">ELOPER</span>
              </p>
              <div className="relative mx-auto mt-4 grid h-28 w-28 place-items-center overflow-hidden rounded-full bg-gradient-to-br from-primary to-[#0b1a4a] text-4xl font-extrabold ring-2 ring-primary-light/70 ring-offset-4 ring-offset-[#0a1027]">
                {profile.photo ? (
                  <Image
                    src={profile.photo}
                    alt={profile.name}
                    width={240}
                    height={295}
                    draggable={false}
                    className="pointer-events-none absolute left-1/2 top-1 w-[155%] max-w-none -translate-x-1/2"
                  />
                ) : (
                  initials
                )}
              </div>
              <p className="mt-4 text-center text-xl font-extrabold uppercase leading-tight">
                {profile.firstName}
                <br />
                <span className="text-blue-300">{profile.lastName}</span>
              </p>
              <p className="mt-1 text-center text-[9px] font-semibold tracking-[0.25em] text-white/60">
                {profile.role}
              </p>
            </div>
            {/* belakang */}
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-3xl border border-blue-300/30 bg-gradient-to-br from-[#0d1736] via-[#0a1027] to-[#050812] p-5 shadow-2xl shadow-blue-900/40 [backface-visibility:hidden] [transform:rotateY(180deg)]">
              <p className="text-[10px] font-bold tracking-[0.35em] text-primary-light">
                SCAN ME
              </p>
              <div className="rounded-2xl bg-white p-2.5">
                {qr ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={qr}
                    alt="QR GitHub"
                    width={140}
                    height={140}
                    draggable={false}
                    className="pointer-events-none"
                  />
                ) : (
                  <div className="h-[140px] w-[140px]" />
                )}
              </div>
              <p className="text-center text-sm font-bold">{profile.name}</p>
              <p className="text-[10px] text-white/50">
                {qrUrl.replace(/^https?:\/\//, "")}
              </p>
            </div>
          </motion.div>
        </motion.div>
      </div>
      <p className="mt-4 text-[11px] text-white/40">
        {t.hero.dragHint} · {t.hero.tapFlip}
      </p>
    </div>
  );
}

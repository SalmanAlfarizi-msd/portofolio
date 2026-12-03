"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useI18n } from "./I18nProvider";

/**
 * Loading screen persen. Selesai ketika halaman + lanyard 3D siap
 * (event "lanyard:ready"), atau paling lama 4 detik.
 */
export function Loader() {
  const { t } = useI18n();
  const [progress, setProgress] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    let target = 60;
    let pageReady = document.readyState === "complete";
    let lanyardReady = !document.querySelector("[data-lanyard]");
    const finish = () => {
      if (pageReady && lanyardReady) target = 100;
    };
    const onLoad = () => {
      pageReady = true;
      target = Math.max(target, 85);
      finish();
    };
    const onLanyard = () => {
      lanyardReady = true;
      finish();
    };
    window.addEventListener("load", onLoad);
    window.addEventListener("lanyard:ready", onLanyard);
    if (pageReady) onLoad();
    const timeout = setTimeout(() => (target = 100), 4000);

    const id = setInterval(() => {
      setProgress((p) => {
        const next = Math.min(
          target,
          p + Math.max(1, Math.round((target - p) * 0.12)),
        );
        if (next >= 100) {
          clearInterval(id);
          setTimeout(() => setDone(true), 350);
        }
        return next;
      });
    }, 40);
    return () => {
      clearInterval(id);
      clearTimeout(timeout);
      window.removeEventListener("load", onLoad);
      window.removeEventListener("lanyard:ready", onLanyard);
    };
  }, []);

  return (
    <AnimatePresence>
      {!done && (
        <motion.div
          key="loader"
          role="progressbar"
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={t.loader.loading}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-space-950"
          exit={{ opacity: 0, filter: "blur(8px)" }}
          transition={{ duration: 0.6 }}
        >
          <div className="flex items-start font-extrabold tracking-tight">
            <span className="text-7xl tabular-nums md:text-8xl">
              {progress}
            </span>
            <span className="mt-2 text-3xl text-primary-light">%</span>
          </div>
          <div className="mt-5 h-[2px] w-48 overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full bg-gradient-to-r from-primary to-primary-light transition-[width] duration-150"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="mt-3 text-xs text-muted">{t.loader.loading}</p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

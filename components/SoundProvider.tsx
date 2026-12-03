"use client";

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

type SoundCtx = {
  enabled: boolean;
  toggle: () => void;
  blip: (freq?: number) => void;
};
const Ctx = createContext<SoundCtx>({
  enabled: false,
  toggle: () => {},
  blip: () => {},
});
export const useSound = () => useContext(Ctx);

/**
 * Suara ambient luar angkasa dibuat langsung dengan Web Audio API
 * (tanpa file mp3 → ringan & tanpa hak cipta). Default: mati.
 */
export function SoundProvider({ children }: { children: ReactNode }) {
  const [enabled, setEnabled] = useState(false);
  const audio = useRef<{ ctx: AudioContext; master: GainNode } | null>(null);

  const ensure = () => {
    if (audio.current) return audio.current;
    const ctx = new AudioContext();
    const master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 900;
    filter.connect(master);

    // Pad akord lembut (A minor 9) dengan detune pelan
    [110, 164.81, 220, 261.63, 329.63, 493.88].forEach((f, i) => {
      const osc = ctx.createOscillator();
      osc.type = i % 2 ? "sine" : "triangle";
      osc.frequency.value = f;
      const g = ctx.createGain();
      g.gain.value = 0.045 / (1 + i * 0.4);
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 0.05 + i * 0.03;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 3;
      lfo.connect(lfoGain).connect(osc.detune);
      osc.connect(g).connect(filter);
      osc.start();
      lfo.start();
    });
    audio.current = { ctx, master };
    return audio.current;
  };

  const toggle = () => {
    const a = ensure();
    const next = !enabled;
    void a.ctx.resume();
    a.master.gain.cancelScheduledValues(a.ctx.currentTime);
    a.master.gain.linearRampToValueAtTime(
      next ? 0.6 : 0,
      a.ctx.currentTime + 1.2,
    );
    setEnabled(next);
  };

  const blip = (freq = 880) => {
    if (!enabled || !audio.current) return;
    const { ctx } = audio.current;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.frequency.value = freq;
    g.gain.setValueAtTime(0.05, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.15);
    osc.connect(g).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.16);
  };

  useEffect(() => () => void audio.current?.ctx.close(), []);

  return (
    <Ctx.Provider value={{ enabled, toggle, blip }}>{children}</Ctx.Provider>
  );
}

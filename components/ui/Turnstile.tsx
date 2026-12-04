"use client";

import Script from "next/script";
import {
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type Ref,
} from "react";

type TurnstileApi = {
  render: (el: HTMLElement, opts: Record<string, unknown>) => string;
  reset: (id: string) => void;
  remove: (id: string) => void;
};
declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

export type TurnstileHandle = { reset: () => void };

import { getFormToken } from "@/actions/formtoken";

// Kalau kunci Turnstile asli belum diisi, form memakai token anti-bot buatan
// server (sekali pakai + minimal waktu isi), tanpa widget pihak ketiga.
const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || "";

export function Turnstile({
  nonce,
  onToken,
  locale,
  ref,
}: {
  nonce?: string;
  onToken: (token: string | null) => void;
  locale: string;
  ref?: Ref<TurnstileHandle>;
}) {
  const box = useRef<HTMLDivElement>(null);
  const id = useRef<string | null>(null);
  const [ready, setReady] = useState(
    () => typeof window !== "undefined" && !!window.turnstile,
  );

  const fetchToken = useCallback(() => {
    onToken(null);
    getFormToken()
      .then((t) => onToken(t))
      .catch(() => onToken(null));
  }, [onToken]);

  useImperativeHandle(ref, () => ({
    reset: () => {
      if (!SITE_KEY) return fetchToken();
      if (id.current && window.turnstile) window.turnstile.reset(id.current);
      onToken(null);
    },
  }));

  useEffect(() => {
    if (!SITE_KEY) fetchToken();
  }, [fetchToken]);

  useEffect(() => {
    if (!SITE_KEY || !ready || !box.current || !window.turnstile || id.current)
      return;
    id.current = window.turnstile.render(box.current, {
      sitekey: SITE_KEY,
      theme: "dark",
      size: "flexible",
      appearance: "interaction-only",
      language: locale,
      callback: (token: string) => onToken(token),
      "expired-callback": () => onToken(null),
      "error-callback": () => onToken(null),
    });
    return () => {
      if (id.current) window.turnstile?.remove(id.current);
      id.current = null;
    };
  }, [ready, locale, onToken]);

  if (!SITE_KEY) return null;

  return (
    <>
      <Script
        src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
        strategy="afterInteractive"
        nonce={nonce}
        onReady={() => setReady(true)}
      />
      <div ref={box} className="empty:hidden" />
    </>
  );
}

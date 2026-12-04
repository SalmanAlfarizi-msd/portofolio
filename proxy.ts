import { NextResponse, type NextRequest } from "next/server";
import { LOCALE_COOKIE, hasLocale, pickLocale } from "@/lib/i18n";

function buildCsp(nonce: string, isDev: boolean, isHttps: boolean) {
  const supabase = process.env.NEXT_PUBLIC_SUPABASE_URL
    ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).origin
    : "";
  return [
    `default-src 'self'`,
    // 'strict-dynamic' → hanya skrip ber-nonce (dan yang dimuatnya) yang boleh jalan.
    // 'wasm-unsafe-eval' → dibutuhkan mesin fisika Rapier (WebAssembly) untuk lanyard 3D.
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic' 'wasm-unsafe-eval'${isDev ? " 'unsafe-eval'" : ""}`,
    // Atribut style inline dipakai library animasi/3D; risikonya rendah dibanding skrip.
    `style-src 'self' 'unsafe-inline'`,
    `img-src 'self' blob: data: ${supabase}`.trim(),
    `font-src 'self'`,
    `connect-src 'self' https://challenges.cloudflare.com${isDev ? " ws: wss:" : ""}`,
    `frame-src https://challenges.cloudflare.com https://open.spotify.com`,
    `media-src 'self'`,
    `worker-src 'self' blob:`,
    `object-src 'none'`,
    `base-uri 'self'`,
    `form-action 'self'`,
    `frame-ancestors 'none'`,
    isHttps ? `upgrade-insecure-requests` : "",
  ]
    .filter(Boolean)
    .join("; ");
}

function applySecurityHeaders(res: NextResponse, csp: string) {
  res.headers.set("Content-Security-Policy", csp);
  res.headers.set(
    "Strict-Transport-Security",
    "max-age=63072000; includeSubDomains; preload",
  );
  res.headers.set("X-Content-Type-Options", "nosniff");
  res.headers.set("X-Frame-Options", "DENY");
  res.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  res.headers.set(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()",
  );
  res.headers.set("Cross-Origin-Opener-Policy", "same-origin");
  res.headers.set("X-DNS-Prefetch-Control", "off");
  res.headers.set("Cross-Origin-Resource-Policy", "same-origin");
  res.headers.set("X-Permitted-Cross-Domain-Policies", "none");
  return res;
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isDev = process.env.NODE_ENV === "development";

  // 1) Routing bahasa: /id/... atau /en/...
  const first = pathname.split("/")[1] ?? "";
  if (!hasLocale(first)) {
    const saved = request.cookies.get(LOCALE_COOKIE)?.value;
    const locale =
      saved && hasLocale(saved)
        ? saved
        : pickLocale(request.headers.get("accept-language"));
    const url = request.nextUrl.clone();
    url.pathname = `/${locale}${pathname === "/" ? "" : pathname}`;
    return NextResponse.redirect(url);
  }

  // 2) CSP dengan nonce baru di setiap request
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const csp = buildCsp(nonce, isDev, request.nextUrl.protocol === "https:");

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("Content-Security-Policy", csp);

  const res = NextResponse.next({ request: { headers: requestHeaders } });
  res.cookies.set(LOCALE_COOKIE, first, {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
    secure: !isDev,
  });
  return applySecurityHeaders(res, csp);
}

export const config = {
  matcher: [
    {
      source:
        "/((?!api|monitoring|_next/static|_next/image|_vercel|favicon.ico|robots.txt|sitemap.xml|.*\\.(?:png|jpg|jpeg|webp|avif|svg|ico|glb|mp3|txt|xml)$).*)",
      missing: [
        { type: "header", key: "next-router-prefetch" },
        { type: "header", key: "purpose", value: "prefetch" },
      ],
    },
  ],
};

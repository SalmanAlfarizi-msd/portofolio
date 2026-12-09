import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { headers } from "next/headers";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Toaster } from "sonner";
import "../globals.css";
import { getDictionary } from "@/lib/dictionaries";
import { hasLocale } from "@/lib/i18n";
import { siteUrl } from "@/lib/utils";
import { profile, socials } from "@/data/profile";
import { I18nProvider } from "@/components/I18nProvider";
import { SmoothScroll } from "@/components/SmoothScroll";
import { StarBackground } from "@/components/StarBackground";
import { Loader } from "@/components/Loader";
import { Navbar } from "@/components/Navbar";
import { SoundProvider } from "@/components/SoundProvider";
import { Interactions } from "@/components/Interactions";
import { ScrollExtras } from "@/components/ScrollExtras";

const jakarta = localFont({
  src: "../fonts/PlusJakartaSans.woff2",
  variable: "--font-jakarta",
  weight: "200 800",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#05070f",
  colorScheme: "dark",
  viewportFit: "cover", // agar tab bar bawah menghormati area aman iPhone
};

export async function generateMetadata({
  params,
}: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const dict = await getDictionary(lang);
  return {
    metadataBase: new URL(siteUrl),
    title: { default: dict.meta.title, template: `%s | ${profile.name}` },
    description: dict.meta.description,
    authors: [{ name: profile.name }],
    alternates: {
      canonical: `/${lang}`,
      languages: { id: "/id", en: "/en", "x-default": "/en" },
    },
    openGraph: {
      type: "website",
      locale: lang === "id" ? "id_ID" : "en_US",
      title: dict.meta.title,
      description: dict.meta.description,
      siteName: profile.name,
    },
    twitter: {
      card: "summary_large_image",
      title: dict.meta.title,
      description: dict.meta.description,
    },
    robots: { index: true, follow: true },
  };
}

export default async function RootLayout({
  children,
  params,
}: LayoutProps<"/[lang]">) {
  // Render dinamis agar setiap request mendapat nonce CSP baru.
  await connection();
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  const nonce = (await headers()).get("x-nonce") ?? undefined;
  const dict = await getDictionary(lang);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.name,
    jobTitle: "Full Stack Web Developer",
    address: {
      "@type": "PostalAddress",
      addressLocality: "Surabaya",
      addressCountry: "ID",
    },
    alumniOf: 'UPN "Veteran" Jawa Timur',
    url: `${siteUrl}/${lang}`,
    sameAs: socials.map((s) => s.url),
  };

  return (
    <html
      lang={lang}
      className={`${jakarta.variable} antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-dvh font-sans">
        <script
          type="application/ld+json"
          nonce={nonce}
          // JSON.stringify + escape "<" → aman dari injeksi tag </script>
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
          }}
        />
        <I18nProvider dict={dict} locale={lang}>
          <SoundProvider>
            <Loader />
            <StarBackground />
            <SmoothScroll />
            <ScrollExtras />
            <Navbar />
            {children}
            <Interactions />
            <Toaster
              theme="dark"
              position="bottom-right"
              mobileOffset={{
                bottom: "calc(4.5rem + env(safe-area-inset-bottom))",
              }}
              richColors
              closeButton
            />
          </SoundProvider>
        </I18nProvider>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}

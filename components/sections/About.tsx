"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { animate, useInView } from "motion/react";
import {
  Award,
  BadgeCheck,
  Code2,
  GraduationCap,
  Briefcase,
  Music2,
  ExternalLink,
  Send,
} from "lucide-react";
import { siSpotify } from "simple-icons";
import { useI18n } from "../I18nProvider";
import { TechIcon } from "../ui/SocialIcon";
import { scrollToId } from "../SmoothScroll";
import { GlitchTitle } from "../ui/GlitchTitle";
import { Reveal } from "../ui/Reveal";
import { Rich } from "../ui/Rich";
import {
  profile,
  education,
  experience,
  type TimelineItem,
} from "@/data/profile";
import { projects } from "@/data/projects";
import { certificates, achievements } from "@/data/achievements";

export function About() {
  const { t } = useI18n();
  return (
    <section id="about" className="section">
      <div className="mx-auto max-w-6xl px-5">
        <GlitchTitle text={t.about.title} />

        <div className="mt-14 grid items-center gap-10 md:grid-cols-[1fr_1fr_1.1fr]">
          <Reveal className="order-2 md:order-1">
            <p className="text-4xl font-extrabold leading-tight md:text-5xl">
              <span className="text-gradient">{t.about.hi}</span>
              <br />
              {profile.name}
            </p>
            <button
              type="button"
              onClick={() => scrollToId("contact")}
              className="magnetic shine press mt-6 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold hover:bg-blue-500"
            >
              <Send className="h-4 w-4" /> {t.hero.contactMe}
            </button>
          </Reveal>

          <Reveal delay={0.1} className="order-1 md:order-2">
            <Portrait />
          </Reveal>

          <Reveal
            delay={0.2}
            className="order-3 space-y-4 leading-relaxed text-muted"
          >
            <p>
              <Rich text={t.about.bio1} />
            </p>
            <p>
              <Rich text={t.about.bio2} />
            </p>
            <button
              type="button"
              onClick={() => scrollToId("portfolio")}
              className="glass inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold text-white transition hover:bg-white/10"
            >
              <Code2 className="h-3.5 w-3.5" /> {t.hero.seeProjects} ↗
            </button>
          </Reveal>
        </div>

        <div className="mt-24 grid gap-8 md:grid-cols-2">
          <Timeline
            title={t.about.education}
            items={education}
            icon={<GraduationCap className="h-5 w-5" />}
          />
          <Timeline
            title={t.about.experience}
            items={experience}
            icon={<Briefcase className="h-5 w-5" />}
          />
        </div>

        <div className="mt-16 grid grid-cols-3 gap-2 sm:gap-4">
          <Stat
            icon={<Code2 />}
            value={projects.length}
            label={t.about.stats.projects}
            sub={t.about.stats.projectsSub}
          />
          <Stat
            icon={<BadgeCheck />}
            value={certificates.length}
            label={t.about.stats.certificates}
            sub={t.about.stats.certificatesSub}
            delay={0.1}
          />
          <Stat
            icon={<Award />}
            value={achievements.length}
            label={t.about.stats.awards}
            sub={t.about.stats.awardsSub}
            delay={0.2}
          />
        </div>

        <MusicCard />
      </div>
    </section>
  );
}

function Portrait() {
  const initials = `${profile.firstName[0]}${profile.lastName[0]}`;
  return (
    <div
      data-tilt-max="6"
      className="tilt group relative mx-auto aspect-[4/5] w-64 md:w-full md:max-w-xs"
    >
      <div className="absolute inset-x-6 bottom-0 top-10 rounded-[2rem] bg-gradient-to-b from-primary/40 to-transparent blur-2xl transition group-hover:from-primary/60" />
      {profile.photo ? (
        <Image
          src={profile.photo}
          alt={profile.name}
          fill
          sizes="(max-width: 768px) 256px, 320px"
          className="object-contain object-bottom drop-shadow-2xl transition duration-500 [mask-image:linear-gradient(to_bottom,black_75%,transparent)] group-hover:scale-[1.03]"
          priority={false}
        />
      ) : (
        <div className="glass relative grid h-full w-full place-items-center overflow-hidden rounded-[2rem]">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_30%,rgba(47,107,255,0.35),transparent_60%)]" />
          <span className="relative text-8xl font-extrabold text-white/90 transition duration-500 group-hover:scale-110">
            {initials}
          </span>
        </div>
      )}
    </div>
  );
}

function Timeline({
  title,
  items,
  icon,
}: {
  title: string;
  items: TimelineItem[];
  icon: React.ReactNode;
}) {
  const { l } = useI18n();
  return (
    <Reveal>
      <h3 className="mb-4 text-xl font-bold">{title}</h3>
      <ul className="space-y-3">
        {items.map((item) => (
          <li
            key={item.title}
            className="glass spotlight group flex items-center gap-4 rounded-xl p-4 transition-[translate,border-color] duration-500 hover:translate-x-1 hover:border-primary/30"
          >
            <div className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-full bg-primary/15 text-primary-light ring-1 ring-primary/30">
              {item.logo ? (
                <Image
                  src={item.logo}
                  alt=""
                  width={48}
                  height={48}
                  className="h-full w-full object-cover"
                />
              ) : (
                icon
              )}
            </div>
            <div>
              <p className="font-semibold">{item.title}</p>
              <p className="text-sm text-muted">{l(item.subtitle)}</p>
              <p className="mt-0.5 text-xs font-semibold text-primary-light">
                {l(item.period)}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </Reveal>
  );
}

function Stat({
  icon,
  value,
  label,
  sub,
  delay = 0,
}: {
  icon: React.ReactNode;
  value: number;
  label: string;
  sub: string;
  delay?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  useEffect(() => {
    if (!inView || !ref.current) return;
    const el = ref.current;
    const c = animate(0, value, {
      duration: 1.4,
      onUpdate: (v) => (el.textContent = String(Math.round(v))),
    });
    return () => c.stop();
  }, [inView, value]);

  return (
    <Reveal delay={delay} className="h-full">
      <div
        data-tilt-max="7"
        className="glass spotlight tilt press group relative flex h-full flex-col items-center overflow-hidden rounded-2xl px-2 py-4 text-center hover:-translate-y-1 hover:border-primary/40 sm:block sm:p-6 sm:text-left"
      >
        <div className="flex flex-col items-center gap-2 sm:flex-row sm:items-start sm:justify-between">
          <span className="grid h-8 w-8 place-items-center rounded-xl bg-primary/15 text-primary-light sm:h-10 sm:w-10 [&>svg]:h-4 [&>svg]:w-4 sm:[&>svg]:h-5 sm:[&>svg]:w-5">
            {icon}
          </span>
          <span
            ref={ref}
            className="text-[2rem] font-extrabold leading-none tabular-nums sm:text-5xl sm:leading-tight"
          >
            0
          </span>
        </div>
        <p className="mt-2 text-[9.5px] font-bold tracking-[0.1em] text-white/80 sm:mt-6 sm:text-xs sm:tracking-[0.2em] sm:text-white">
          {label.toUpperCase()}
        </p>
        <p className="hidden text-sm text-muted sm:block">{sub}</p>
      </div>
    </Reveal>
  );
}

// Posisi & ukuran sampul di embed Spotify (tinggi 352px): offset ±3.2% lebar
// (min 16px), sisi ±22.4% lebar (min 112px).
const ART_POS = "max(16px,3.2cqw)";
const ART_SIZE = "max(112px,22.4cqw)";
const ARTWORK_HOLE: React.CSSProperties = {
  WebkitMask: `linear-gradient(#000 0 0) ${ART_POS} ${ART_POS}/${ART_SIZE} ${ART_SIZE} no-repeat, linear-gradient(#000 0 0)`,
  WebkitMaskComposite: "xor",
  mask: `linear-gradient(#000 0 0) ${ART_POS} ${ART_POS}/${ART_SIZE} ${ART_SIZE} no-repeat exclude, linear-gradient(#000 0 0)`,
};

function MusicCard() {
  const { t } = useI18n();
  const url = profile.spotifyPlaylist.split("?")[0];
  const embeddable =
    /open\.spotify\.com\/(playlist|album|track|artist|show|episode)\//.test(
      url,
    );
  const embed = embeddable
    ? url.replace("open.spotify.com/", "open.spotify.com/embed/") +
      "?utm_source=generator&theme=0"
    : "";

  return (
    <div className="glass spotlight mt-16 grid grid-cols-1 items-center gap-8 overflow-hidden rounded-3xl p-5 sm:p-6 md:grid-cols-2 md:p-10">
      <Reveal className="min-w-0">
        <p className="text-4xl font-extrabold leading-tight md:text-5xl">
          {t.about.musicTitle1}
          <br />
          <span className="text-gradient">{t.about.musicTitle2}</span>
        </p>
        <p className="mt-4 max-w-md text-muted">{t.about.musicText}</p>
        {embed && (
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-flex items-center gap-2 rounded-lg border border-primary/40 bg-primary/10 px-4 py-2 text-xs font-semibold text-white transition hover:border-primary-light hover:bg-primary/20"
          >
            <Music2 className="h-3.5 w-3.5" /> {t.about.musicButton}
            <ExternalLink className="h-3 w-3" />
          </a>
        )}
      </Reveal>
      <Reveal delay={0.1} className="min-w-0">
        {embed ? (
          <div className="@container relative overflow-hidden rounded-xl bg-[#0b1636] shadow-2xl shadow-primary/30 ring-1 ring-primary/40">
            {/* Lapisan warna biru mengikuti tema web. Area foto artis dilubangi
                supaya warnanya tetap asli; klik tetap tembus ke pemutar. */}
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-br from-[#1d4ed8] via-[#1e3a8a] to-[#0b1636] opacity-85 mix-blend-color"
              style={ARTWORK_HOLE}
            />
            <iframe
              title="Spotify"
              src={embed}
              className="block h-[352px] w-full"
              loading="lazy"
              allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
              sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"
            />
          </div>
        ) : url ? (
          <SpotifyProfileCard url={url} />
        ) : (
          <div className="grid h-60 place-items-center rounded-2xl bg-white/[0.03] text-sm text-muted ring-1 ring-white/10">
            <span className="flex items-center gap-2">
              <Music2 className="h-5 w-5" /> {t.about.musicEmpty}
            </span>
          </div>
        )}
      </Reveal>
    </div>
  );
}

/** Spotify tidak menyediakan embed untuk halaman profil, jadi dibuat kartu sendiri. */
function SpotifyProfileCard({ url }: { url: string }) {
  const { t } = useI18n();
  const bars = Array.from(
    { length: 32 },
    (_, i) => 0.3 + 0.7 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.6)),
  );
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="group block w-full overflow-hidden rounded-2xl bg-gradient-to-br from-[#1db954]/25 via-[#0d1736] to-[#070c1d] p-5 ring-1 sm:p-6 ring-white/10 transition hover:ring-[#1db954]/60"
    >
      <div className="flex min-w-0 items-center gap-3 sm:gap-4">
        <div className="relative h-16 w-16 shrink-0 sm:h-20 sm:w-20 overflow-hidden rounded-full bg-primary/30 ring-2 ring-[#1db954]/70">
          {profile.photo && (
            <Image
              src={profile.photo}
              alt=""
              width={160}
              height={197}
              className="absolute left-1/2 top-0 w-[150%] max-w-none -translate-x-1/2"
            />
          )}
        </div>
        <div className="min-w-0">
          <p className="text-[10px] font-bold tracking-[0.18em] text-[#1ed760] sm:text-[11px]">
            {t.about.musicProfile.toUpperCase()}
          </p>
          <p className="truncate text-xl font-extrabold sm:text-2xl">
            {profile.name}
          </p>
          <p className="text-[13px] leading-snug text-muted sm:text-sm">
            {t.about.musicProfileSub}
          </p>
        </div>
        <TechIcon
          path={siSpotify.path}
          color="#1ed760"
          className="ml-auto hidden h-8 w-8 shrink-0 sm:block"
        />
      </div>
      <div
        className="mt-6 flex h-14 items-end gap-[3px] sm:mt-8 sm:h-16"
        aria-hidden
      >
        {bars.map((h, i) => (
          <span
            key={i}
            className="min-w-0 flex-1 origin-bottom rounded-sm bg-[#1ed760]/75 motion-safe:animate-[eq_1.2s_ease-in-out_infinite]"
            style={{
              height: `${Math.round(h * 100)}%`,
              animationDelay: `${i * 0.09}s`,
            }}
          />
        ))}
      </div>
      <span className="mt-6 inline-flex max-w-full items-center gap-2 rounded-full bg-[#1ed760] px-5 py-2.5 text-sm font-bold text-black transition group-hover:scale-105">
        <Music2 className="h-4 w-4" /> {t.about.musicOpen}{" "}
        <ExternalLink className="h-3.5 w-3.5" />
      </span>
    </a>
  );
}

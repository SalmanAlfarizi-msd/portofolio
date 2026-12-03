"use client";

import Image from "next/image";
import Link from "next/link";
import * as Tabs from "@radix-ui/react-tabs";
import * as Dialog from "@radix-ui/react-dialog";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { ArrowRight, Award, BadgeCheck, Code2, Cpu, X } from "lucide-react";
import { useI18n } from "../I18nProvider";
import { GlitchTitle } from "../ui/GlitchTitle";
import { TechIcon } from "../ui/SocialIcon";
import { ProjectVisual } from "../ui/ProjectVisual";
import { projects } from "@/data/projects";
import {
  certificates,
  achievements,
  type Credential,
} from "@/data/achievements";
import { techStack } from "@/data/techstack";
import { cn, iconColor } from "@/lib/utils";

const TABS = [
  { value: "projects", icon: Code2 },
  { value: "certificates", icon: BadgeCheck },
  { value: "achievements", icon: Award },
  { value: "techstack", icon: Cpu },
] as const;
type TabValue = (typeof TABS)[number]["value"];

export function Portfolio() {
  const { t } = useI18n();
  const [tab, setTab] = useState<TabValue>("projects");
  const [dir, setDir] = useState(0);

  return (
    <section id="portfolio" className="section">
      <div className="mx-auto max-w-6xl px-5">
        <GlitchTitle text={t.portfolio.title} />

        <Tabs.Root
          value={tab}
          onValueChange={(v) => {
            const from = TABS.findIndex((x) => x.value === tab);
            const to = TABS.findIndex((x) => x.value === v);
            setDir(to > from ? 1 : -1);
            setTab(v as TabValue);
          }}
          className="mt-10"
        >
          <Tabs.List
            aria-label={t.portfolio.title}
            className="glass isolate mx-auto flex w-full max-w-full snap-x gap-1 overflow-x-auto rounded-2xl p-1 [scrollbar-width:none] sm:w-fit sm:flex-wrap sm:justify-center sm:overflow-visible [&::-webkit-scrollbar]:hidden"
          >
            {TABS.map(({ value, icon: Icon }) => (
              <Tabs.Trigger
                key={value}
                value={value}
                className={cn(
                  "press relative flex shrink-0 snap-start items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition-colors duration-300 outline-none focus-visible:ring-2 focus-visible:ring-primary-light",
                  tab === value
                    ? "text-white"
                    : "text-white/60 hover:text-white",
                )}
              >
                {tab === value && (
                  <motion.span
                    layoutId="tab-pill"
                    className="absolute inset-0 -z-10 rounded-xl bg-primary shadow-lg shadow-primary/30"
                    transition={{ type: "spring", stiffness: 400, damping: 32 }}
                  />
                )}
                <Icon className="h-4 w-4" aria-hidden />
                {t.portfolio.tabs[value]}
              </Tabs.Trigger>
            ))}
          </Tabs.List>

          <motion.div
            className="mt-10 min-h-[320px]"
            style={{ touchAction: "pan-y" }}
            onPanEnd={(_, info) => {
              // geser kiri/kanan di HP untuk pindah tab
              if (
                Math.abs(info.offset.x) < 70 ||
                Math.abs(info.offset.y) > Math.abs(info.offset.x)
              )
                return;
              const i = TABS.findIndex((x) => x.value === tab);
              const next = info.offset.x < 0 ? i + 1 : i - 1;
              if (next < 0 || next >= TABS.length) return;
              setDir(info.offset.x < 0 ? 1 : -1);
              setTab(TABS[next].value);
            }}
          >
            <AnimatePresence mode="wait" custom={dir}>
              <motion.div
                key={tab}
                custom={dir}
                initial={{
                  opacity: 0,
                  x: dir * 40,
                  y: dir ? 0 : 20,
                  filter: "blur(6px)",
                }}
                animate={{
                  opacity: 1,
                  x: 0,
                  y: 0,
                  filter: "blur(0px)",
                  transitionEnd: { filter: "none" },
                }}
                exit={{
                  opacity: 0,
                  x: dir * -40,
                  y: dir ? 0 : -12,
                  filter: "blur(6px)",
                }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              >
                <Tabs.Content
                  value="projects"
                  forceMount
                  hidden={tab !== "projects"}
                >
                  <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {projects.map((p, i) => (
                      <ProjectCard key={p.slug} index={i} slug={p.slug} />
                    ))}
                  </div>
                </Tabs.Content>
                <Tabs.Content
                  value="certificates"
                  forceMount
                  hidden={tab !== "certificates"}
                >
                  <CredentialGrid items={certificates} />
                </Tabs.Content>
                <Tabs.Content
                  value="achievements"
                  forceMount
                  hidden={tab !== "achievements"}
                >
                  <CredentialGrid items={achievements} />
                </Tabs.Content>
                <Tabs.Content
                  value="techstack"
                  forceMount
                  hidden={tab !== "techstack"}
                >
                  <TechGrid />
                </Tabs.Content>
              </motion.div>
            </AnimatePresence>
          </motion.div>
        </Tabs.Root>
      </div>
    </section>
  );
}

function ProjectCard({ slug, index }: { slug: string; index: number }) {
  const { t, l, locale } = useI18n();
  const p = projects.find((x) => x.slug === slug)!;
  return (
    <motion.div
      initial={{ opacity: 0, y: 30, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{
        duration: 0.7,
        delay: index * 0.09,
        ease: [0.16, 1, 0.3, 1],
      }}
      className="h-full"
    >
      <article
        data-tilt-max="6"
        className="glass spotlight tilt press group flex h-full flex-col overflow-hidden rounded-2xl hover:-translate-y-1.5 hover:border-primary/40 hover:shadow-2xl hover:shadow-primary/15"
      >
        <div className="relative aspect-[16/10] overflow-hidden border-b border-white/5">
          <ProjectVisual
            project={p}
            className="transition duration-700 ease-out group-hover:scale-[1.07]"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070c1d]/70 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100 [@media(hover:none)]:opacity-100" />
          {p.tech.slice(0, 3).length > 0 && (
            <div className="pointer-events-none absolute bottom-3 left-3 flex translate-y-3 gap-1.5 opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100 [@media(hover:none)]:translate-y-0 [@media(hover:none)]:opacity-100">
              {p.tech.slice(0, 3).map((name) => (
                <span
                  key={name}
                  className="rounded-md bg-black/60 px-2 py-0.5 text-[10px] font-semibold backdrop-blur"
                >
                  {name}
                </span>
              ))}
            </div>
          )}
        </div>
        <div className="flex flex-1 flex-col p-5">
          <h3 className="text-lg font-bold transition-colors duration-300 group-hover:text-primary-light">
            {p.title}
          </h3>
          <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-muted">
            {l(p.short)}
          </p>
          <Link
            href={`/${locale}/project/${p.slug}`}
            className="press group/btn mt-5 inline-flex w-fit items-center gap-1.5 rounded-lg bg-white/5 px-3.5 py-2 text-xs font-semibold ring-1 ring-white/10 transition-colors duration-300 hover:bg-primary hover:ring-primary"
          >
            {t.portfolio.details}{" "}
            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover/btn:translate-x-1" />
          </Link>
        </div>
      </article>
    </motion.div>
  );
}

function CredentialGrid({ items }: { items: Credential[] }) {
  const { t, l } = useI18n();
  if (!items.length)
    return (
      <div className="glass grid h-60 place-items-center rounded-2xl text-sm text-muted">
        {t.portfolio.empty}
      </div>
    );
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((c) => (
        <Dialog.Root key={c.image}>
          <Dialog.Trigger
            className="glass spotlight tilt group block w-full overflow-hidden rounded-2xl text-left hover:-translate-y-1 hover:border-primary/40 hover:shadow-xl hover:shadow-primary/10"
            data-tilt-max="5"
          >
            <div className="relative aspect-[1.414] overflow-hidden bg-white/5">
              <Image
                src={c.image}
                alt={l(c.title)}
                fill
                sizes="(max-width: 640px) 100vw, 33vw"
                className="object-cover transition duration-500 group-hover:scale-105"
              />
            </div>
            <div className="p-4">
              <p className="font-semibold">{l(c.title)}</p>
              <p className="text-xs text-muted">
                {c.issuer} · {l(c.date)}
              </p>
            </div>
          </Dialog.Trigger>
          <Dialog.Portal>
            <Dialog.Overlay className="fixed inset-0 z-[90] bg-black/80 backdrop-blur-sm" />
            <Dialog.Content className="fixed left-1/2 top-1/2 z-[91] w-[min(92vw,960px)] -translate-x-1/2 -translate-y-1/2 outline-none">
              <Dialog.Title className="sr-only">{l(c.title)}</Dialog.Title>
              <Dialog.Description className="sr-only">
                {c.issuer} · {l(c.date)}
              </Dialog.Description>
              <div className="relative aspect-[1.414] max-h-[85vh] w-full">
                <Image
                  src={c.image}
                  alt={l(c.title)}
                  fill
                  sizes="92vw"
                  className="rounded-xl object-contain"
                />
              </div>
              <Dialog.Close
                aria-label={t.portfolio.close}
                className="absolute -top-12 right-0 rounded-full bg-white/10 p-2 transition hover:bg-white/20"
              >
                <X className="h-5 w-5" />
              </Dialog.Close>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      ))}
    </div>
  );
}

function TechGrid() {
  return (
    <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6">
      {techStack.map((tech, i) => (
        <motion.li
          key={tech.name}
          initial={{ opacity: 0, y: 16, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{
            duration: 0.5,
            delay: i * 0.025,
            ease: [0.16, 1, 0.3, 1],
          }}
        >
          <div
            data-tilt-max="14"
            className="glass spotlight tilt press group flex h-full flex-col items-center gap-3 rounded-2xl px-2 py-5 hover:-translate-y-1 hover:border-primary/40"
          >
            <TechIcon
              path={tech.path}
              className="h-9 w-9 transition-transform duration-500 ease-out group-hover:-rotate-6 group-hover:scale-125 group-active:-rotate-12 group-active:scale-125"
              color={iconColor(tech.hex)}
            />
            <span className="text-center text-xs font-semibold text-white/85">
              {tech.name}
            </span>
          </div>
        </motion.li>
      ))}
    </ul>
  );
}

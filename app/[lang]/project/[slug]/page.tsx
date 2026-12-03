import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ChevronRight, ExternalLink } from "lucide-react";
import { getDictionary } from "@/lib/dictionaries";
import { hasLocale } from "@/lib/i18n";
import { getProject } from "@/data/projects";
import { techStack } from "@/data/techstack";
import { ProjectVisual } from "@/components/ui/ProjectVisual";
import { TechIcon, SocialIcon } from "@/components/ui/SocialIcon";
import { Footer } from "@/components/Footer";
import { iconColor } from "@/lib/utils";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/project/[slug]">): Promise<Metadata> {
  const { lang, slug } = await params;
  const p = getProject(slug);
  if (!p || !hasLocale(lang)) return {};
  return {
    title: p.title,
    description: p.short[lang],
    alternates: {
      canonical: `/${lang}/project/${slug}`,
      languages: { id: `/id/project/${slug}`, en: `/en/project/${slug}` },
    },
  };
}

export default async function ProjectPage({
  params,
}: PageProps<"/[lang]/project/[slug]">) {
  const { lang, slug } = await params;
  if (!hasLocale(lang)) notFound();
  const p = getProject(slug);
  if (!p) notFound();
  const t = await getDictionary(lang);
  const gallery = p.images?.length ? p.images : [undefined];

  return (
    <>
      <main className="mx-auto max-w-6xl px-5 pb-24 pt-32">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-3 text-sm"
        >
          <Link
            href={`/${lang}#portfolio`}
            className="glass magnetic press group inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-medium hover:bg-white/10"
          >
            <ArrowLeft className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-1" />{" "}
            {t.project.back}
          </Link>
          <Link
            href={`/${lang}#portfolio`}
            className="text-white/50 transition hover:text-white"
          >
            {t.project.projects}
          </Link>
          <ChevronRight className="h-4 w-4 text-white/30" aria-hidden />
          <span aria-current="page" className="font-medium">
            {p.title}
          </span>
        </nav>

        <div className="mt-10 grid gap-10 lg:grid-cols-2">
          <div>
            <h1 className="text-4xl font-extrabold tracking-tight md:text-5xl">
              {p.title}
            </h1>
            <p className="mt-5 leading-relaxed text-muted">
              {p.description[lang]}
            </p>

            {(p.demo || p.repo) && (
              <div className="mt-6 flex flex-wrap gap-3">
                {p.demo && (
                  <a
                    href={p.demo}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="magnetic shine press inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold hover:bg-blue-500"
                  >
                    <ExternalLink className="h-4 w-4" /> {t.project.demo}
                  </a>
                )}
                {p.repo && (
                  <a
                    href={p.repo}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="glass magnetic press inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold hover:bg-white/10"
                  >
                    <SocialIcon name="github" className="h-4 w-4" />{" "}
                    {t.project.source}
                  </a>
                )}
              </div>
            )}

            <h2 className="mt-10 text-lg font-bold">
              {"</>"} {t.project.tech}
            </h2>
            <ul className="mt-4 flex flex-wrap gap-2">
              {p.tech.map((name) => {
                const icon = techStack.find(
                  (x) =>
                    x.name.toLowerCase() ===
                    name.toLowerCase().replace(/^html$/, "html5"),
                );
                return (
                  <li
                    key={name}
                    className="glass spotlight flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-semibold transition-[translate,border-color] duration-300 hover:-translate-y-0.5 hover:border-primary/40"
                  >
                    {icon && (
                      <TechIcon
                        path={icon.path}
                        className="h-3.5 w-3.5"
                        color={iconColor(icon.hex)}
                      />
                    )}
                    {name}
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="space-y-4">
            {gallery.map((src, i) => (
              <div
                key={src ?? i}
                className="glass spotlight tilt group relative aspect-[16/10] overflow-hidden rounded-2xl hover:border-primary/40"
                data-tilt-max="4"
              >
                <ProjectVisual
                  project={p}
                  src={src}
                  className="transition duration-700 ease-out group-hover:scale-[1.04]"
                />
              </div>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}

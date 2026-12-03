import { techStack } from "@/data/techstack";
import { TechIcon } from "./SocialIcon";
import { iconColor } from "@/lib/utils";

/** Pita logo tech stack yang berjalan terus (berhenti saat di-hover). */
export function TechMarquee() {
  const items = [...techStack, ...techStack];
  return (
    <div
      className="marquee relative overflow-hidden border-y border-white/5 bg-white/[0.015] py-5 [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]"
      aria-hidden
    >
      <div className="marquee-track flex w-max gap-10">
        {items.map((t, i) => (
          <div
            key={i}
            className="flex shrink-0 items-center gap-2.5 text-sm font-semibold text-white/55"
          >
            <TechIcon
              path={t.path}
              color={iconColor(t.hex)}
              className="h-5 w-5 opacity-80"
            />
            {t.name}
          </div>
        ))}
      </div>
    </div>
  );
}

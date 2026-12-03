import Image from "next/image";
import type { Project } from "@/data/projects";
import { cn } from "@/lib/utils";

/**
 * Screenshot proyek. Kalau belum ada screenshot, tampilkan mockup
 * browser otomatis supaya kartu tetap terlihat rapi.
 */
export function ProjectVisual({
  project,
  className,
  src,
}: {
  project: Project;
  className?: string;
  src?: string;
}) {
  const image = src ?? project.thumbnail;
  if (image)
    return (
      <Image
        src={image}
        alt={project.title}
        fill
        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
        className={cn("object-cover", className)}
      />
    );

  return (
    <div
      className={cn("absolute inset-0 p-4", className)}
      style={{
        background: `radial-gradient(circle at 80% 10%, ${project.accent}55, transparent 60%), linear-gradient(160deg, #0b1430, #060a18)`,
      }}
      aria-hidden
    >
      <div className="h-full overflow-hidden rounded-lg bg-[#070c1d]/90 ring-1 ring-white/10">
        <div className="flex items-center gap-1.5 border-b border-white/5 px-3 py-2">
          <span className="h-2 w-2 rounded-full bg-red-400/70" />
          <span className="h-2 w-2 rounded-full bg-yellow-400/70" />
          <span className="h-2 w-2 rounded-full bg-green-400/70" />
          <span className="ml-3 h-2 w-24 rounded-full bg-white/10" />
        </div>
        <div className="grid grid-cols-[1fr_1.2fr] gap-3 p-3">
          <div className="space-y-2">
            <p
              className="text-sm font-extrabold"
              style={{ color: project.accent }}
            >
              {project.title}
            </p>
            <div className="h-1.5 w-full rounded-full bg-white/15" />
            <div className="h-1.5 w-4/5 rounded-full bg-white/10" />
            <div className="h-1.5 w-3/5 rounded-full bg-white/10" />
            <div
              className="mt-3 h-5 w-16 rounded-md"
              style={{ background: project.accent }}
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-10 rounded-md bg-white/[0.06] ring-1 ring-white/5"
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

import { siFacebook, siGithub, siInstagram, siTiktok } from "simple-icons";
import type { SocialKey } from "@/data/profile";

// LinkedIn tidak lagi tersedia di simple-icons, jadi path-nya ditulis manual.
const LINKEDIN =
  "M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z";

const paths: Record<SocialKey, string> = {
  github: siGithub.path,
  instagram: siInstagram.path,
  tiktok: siTiktok.path,
  linkedin: LINKEDIN,
  facebook: siFacebook.path,
};

export function SocialIcon({
  name,
  className,
}: {
  name: SocialKey;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
      className={className}
    >
      <path d={paths[name]} />
    </svg>
  );
}

export function TechIcon({
  path,
  className,
  color,
}: {
  path: string;
  className?: string;
  color?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill={color ?? "currentColor"}
      aria-hidden
      className={className}
    >
      <path d={path} />
    </svg>
  );
}

/**
 * Logo resmi berwarna ala ikon aplikasi (tile). Ukuran ikut className
 * (mis. "h-10 w-10 rounded-xl").
 */
export function BrandIcon({
  name,
  className = "",
}: {
  name: SocialKey;
  className?: string;
}) {
  const base = `relative grid shrink-0 place-items-center overflow-hidden shadow-lg ${className}`;
  switch (name) {
    case "github":
      return (
        <span
          className={`${base} bg-[#24292f] text-white ring-1 ring-white/15`}
        >
          <SocialIcon name="github" className="h-[58%] w-[58%]" />
        </span>
      );
    case "linkedin":
      return (
        <span className={`${base} bg-[#0A66C2]`}>
          <svg viewBox="0 0 24 24" aria-hidden className="h-[55%] w-[55%]">
            <path
              fill="#fff"
              d="M5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45zM20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28z"
            />
          </svg>
        </span>
      );
    case "instagram":
      return (
        <span
          className={`${base} text-white`}
          style={{
            background:
              "radial-gradient(circle at 30% 107%, #fdf497 0%, #fdf497 5%, #fd5949 45%, #d6249f 60%, #285AEB 90%)",
          }}
        >
          <SocialIcon name="instagram" className="h-[58%] w-[58%]" />
        </span>
      );
    case "tiktok":
      return (
        <span className={`${base} bg-black ring-1 ring-white/15`}>
          <span className="relative h-[56%] w-[56%]">
            <SocialIcon
              name="tiktok"
              className="absolute inset-0 h-full w-full -translate-x-[6%] -translate-y-[4%] text-[#25F4EE]"
            />
            <SocialIcon
              name="tiktok"
              className="absolute inset-0 h-full w-full translate-x-[6%] translate-y-[4%] text-[#FE2C55]"
            />
            <SocialIcon
              name="tiktok"
              className="absolute inset-0 h-full w-full text-white"
            />
          </span>
        </span>
      );
    case "facebook":
      return (
        <span className={`${base} bg-[#0866FF] text-white`}>
          <svg
            viewBox="0 0 24 24"
            aria-hidden
            className="h-[62%] w-[62%] translate-y-[8%]"
          >
            <path
              fill="#fff"
              d="M15.12 5.32H17V2.14A26.11 26.11 0 0 0 14.26 2c-2.72 0-4.58 1.66-4.58 4.7v2.62H6.61v3.56h3.07V24h3.68V12.88h3.06l.46-3.56h-3.52V7.05c0-1.03.28-1.73 1.76-1.73z"
            />
          </svg>
        </span>
      );
  }
}

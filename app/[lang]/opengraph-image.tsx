import { ImageResponse } from "next/og";
import { profile } from "@/data/profile";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = `${profile.name} — Full Stack Web Developer`;

export default async function OgImage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        padding: 80,
        color: "white",
        background:
          "radial-gradient(circle at 80% 10%, #1d3aa8 0%, #0a1230 45%, #05070f 100%)",
      }}
    >
      <div style={{ fontSize: 28, color: "#60a5fa", letterSpacing: 6 }}>
        PORTFOLIO
      </div>
      <div style={{ fontSize: 88, fontWeight: 800, marginTop: 16 }}>
        {profile.name}
      </div>
      <div style={{ fontSize: 40, color: "#93c5fd", marginTop: 12 }}>
        Full Stack Web Developer · Cybersecurity Enthusiast
      </div>
      <div style={{ fontSize: 26, color: "#94a3b8", marginTop: 40 }}>
        {lang === "id"
          ? "Surabaya, Indonesia · Portofolio"
          : "Surabaya, Indonesia · Portfolio"}
      </div>
    </div>,
    size,
  );
}

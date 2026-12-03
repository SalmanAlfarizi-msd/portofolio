import * as THREE from "three";
import QRCode from "qrcode";

export const CARD_W = 1.6;
export const CARD_H = 2.25;
const PX = 640; // lebar canvas
const PY = Math.round((PX * CARD_H) / CARD_W);

function roundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function base(ctx: CanvasRenderingContext2D) {
  ctx.clearRect(0, 0, PX, PY);
  roundedRect(ctx, 0, 0, PX, PY, 44);
  ctx.save();
  ctx.clip();
  const g = ctx.createLinearGradient(0, 0, PX, PY);
  g.addColorStop(0, "#0d1736");
  g.addColorStop(0.55, "#0a1027");
  g.addColorStop(1, "#050812");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, PX, PY);
  // grid halus
  ctx.strokeStyle = "rgba(96,165,250,0.07)";
  ctx.lineWidth = 1;
  for (let x = 0; x < PX; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, PY);
    ctx.stroke();
  }
  for (let y = 0; y < PY; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(PX, y);
    ctx.stroke();
  }
  // glow
  const glow = ctx.createRadialGradient(
    PX * 0.8,
    PY * 0.15,
    10,
    PX * 0.8,
    PY * 0.15,
    PX * 0.8,
  );
  glow.addColorStop(0, "rgba(47,107,255,0.35)");
  glow.addColorStop(1, "rgba(47,107,255,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, PX, PY);
  // slot lubang tali
  roundedRect(ctx, PX / 2 - 60, 34, 120, 22, 11);
  ctx.fillStyle = "#02040a";
  ctx.fill();
  ctx.restore();
  // border
  roundedRect(ctx, 2, 2, PX - 4, PY - 4, 42);
  ctx.strokeStyle = "rgba(147,197,253,0.35)";
  ctx.lineWidth = 3;
  ctx.stroke();
}

let family = "ui-sans-serif, system-ui, sans-serif";
/** Pakai font website (next/font) di canvas. Panggil sebelum membuat tekstur. */
export async function prepareFonts() {
  const v = getComputedStyle(document.documentElement)
    .getPropertyValue("--font-jakarta")
    .trim();
  if (v) family = `${v}, ui-sans-serif, system-ui, sans-serif`;
  try {
    await document.fonts.ready;
  } catch {
    /* abaikan */
  }
}
const font = (weight: number, size: number) => `${weight} ${size}px ${family}`;

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

export async function makeFrontTexture(opts: {
  firstName: string;
  lastName: string;
  role: string;
  photo?: string;
}) {
  const canvas = document.createElement("canvas");
  canvas.width = PX;
  canvas.height = PY;
  const ctx = canvas.getContext("2d")!;
  base(ctx);

  ctx.fillStyle = "#60a5fa";
  ctx.font = font(700, 22);
  ctx.letterSpacing = "6px";
  ctx.fillText("ID · PORTFOLIO", 48, 112);
  ctx.letterSpacing = "0px";

  ctx.fillStyle = "#ffffff";
  ctx.font = font(800, 86);
  ctx.fillText("DEV", 44, 196);
  ctx.fillStyle = "rgba(255,255,255,0.12)";
  ctx.fillText("ELOPER", 44 + ctx.measureText("DEV").width, 196);

  // Foto / avatar
  const cx = PX / 2,
    cy = 430,
    r = 150;
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.closePath();
  ctx.clip();
  const ag = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
  ag.addColorStop(0, "#2f6bff");
  ag.addColorStop(1, "#0b1a4a");
  ctx.fillStyle = ag;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  let drewPhoto = false;
  if (opts.photo) {
    try {
      const img = await loadImage(opts.photo);
      // zoom ke kepala: foto potret, wajah di sepertiga atas
      const s = ((r * 2) / img.width) * 1.55;
      ctx.drawImage(
        img,
        cx - (img.width * s) / 2,
        cy - r + 6,
        img.width * s,
        img.height * s,
      );
      drewPhoto = true;
    } catch {
      /* fallback ke inisial */
    }
  }
  if (!drewPhoto) {
    ctx.fillStyle = "#ffffff";
    ctx.font = font(800, 120);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(`${opts.firstName[0]}${opts.lastName[0]}`, cx, cy + 6);
    ctx.textAlign = "start";
    ctx.textBaseline = "alphabetic";
  }
  ctx.restore();
  ctx.beginPath();
  ctx.arc(cx, cy, r + 6, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(96,165,250,0.8)";
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.fillStyle = "#ffffff";
  ctx.font = font(800, 54);
  ctx.fillText(opts.firstName.toUpperCase(), cx, 664);
  ctx.fillStyle = "#93c5fd";
  ctx.fillText(opts.lastName.toUpperCase(), cx, 722);
  ctx.fillStyle = "rgba(255,255,255,0.7)";
  ctx.font = font(600, 24);
  ctx.letterSpacing = "5px";
  ctx.fillText(opts.role, cx, 778);
  ctx.letterSpacing = "0px";
  ctx.textAlign = "start";

  // barcode dekoratif
  let x = 48;
  ctx.fillStyle = "rgba(255,255,255,0.55)";
  let seed = 7;
  while (x < 300) {
    seed = (seed * 9301 + 49297) % 233280;
    const w = 2 + (seed % 5);
    ctx.fillRect(x, 820, w, 46);
    x += w + 3 + (seed % 3);
  }
  ctx.fillStyle = "#60a5fa";
  ctx.font = font(800, 34);
  ctx.textAlign = "right";
  ctx.fillText("PORTFOLIO", PX - 48, 862);
  ctx.textAlign = "start";

  return toTexture(canvas);
}

export async function makeBackTexture(opts: { qrUrl: string; name: string }) {
  const canvas = document.createElement("canvas");
  canvas.width = PX;
  canvas.height = PY;
  const ctx = canvas.getContext("2d")!;
  base(ctx);

  const qr = document.createElement("canvas");
  await QRCode.toCanvas(qr, opts.qrUrl, {
    width: 340,
    margin: 1,
    color: { dark: "#05070f", light: "#ffffff" },
    errorCorrectionLevel: "M",
  });
  const qx = (PX - 380) / 2,
    qy = 230;
  roundedRect(ctx, qx, qy, 380, 380, 28);
  ctx.fillStyle = "#ffffff";
  ctx.fill();
  ctx.drawImage(qr, qx + 20, qy + 20, 340, 340);

  ctx.textAlign = "center";
  ctx.fillStyle = "#60a5fa";
  ctx.font = font(700, 26);
  ctx.letterSpacing = "8px";
  ctx.fillText("SCAN ME", PX / 2, 170);
  ctx.letterSpacing = "0px";
  ctx.fillStyle = "#ffffff";
  ctx.font = font(800, 40);
  ctx.fillText(opts.name, PX / 2, 690);
  ctx.fillStyle = "rgba(255,255,255,0.55)";
  ctx.font = font(500, 22);
  ctx.fillText(opts.qrUrl.replace(/^https?:\/\//, ""), PX / 2, 732);
  ctx.textAlign = "start";
  return toTexture(canvas);
}

export function makeBandTexture(text: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 64;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#1d4ed8";
  ctx.fillRect(0, 0, 1024, 64);
  ctx.fillStyle = "#0f2a7a";
  ctx.fillRect(0, 0, 1024, 6);
  ctx.fillRect(0, 58, 1024, 6);
  ctx.fillStyle = "#ffffff";
  ctx.font = font(800, 30);
  ctx.textBaseline = "middle";
  ctx.letterSpacing = "4px";
  const label = `${text}  ✦  `;
  const w = ctx.measureText(label).width;
  for (let x = 10; x < 1024; x += w) ctx.fillText(label, x, 33);
  const tex = toTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function toTexture(canvas: HTMLCanvasElement) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

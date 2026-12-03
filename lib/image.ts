import "server-only";
import sharp from "sharp";
import { MAX_AVATAR_BYTES } from "./validations";

/** Cek "magic bytes" — tipe file asli, bukan sekadar ekstensi/MIME dari browser. */
export function detectImageType(
  buf: Uint8Array,
): "jpeg" | "png" | "webp" | null {
  if (buf.length < 12) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "jpeg";
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a
  )
    return "png";
  const riff = String.fromCharCode(...buf.slice(0, 4));
  const webp = String.fromCharCode(...buf.slice(8, 12));
  if (riff === "RIFF" && webp === "WEBP") return "webp";
  return null;
}

/**
 * Validasi + re-encode avatar → WebP 256×256.
 * Re-encode membuang metadata (EXIF/GPS) dan payload tersembunyi di dalam file.
 */
export async function processAvatar(file: File): Promise<Buffer | null> {
  if (file.size === 0 || file.size > MAX_AVATAR_BYTES) return null;
  const buf = new Uint8Array(await file.arrayBuffer());
  if (!detectImageType(buf)) return null;
  try {
    return await sharp(buf, { limitInputPixels: 40_000_000, failOn: "error" })
      .rotate()
      .resize(256, 256, { fit: "cover", position: "attention" })
      .webp({ quality: 82 })
      .toBuffer();
  } catch {
    return null;
  }
}

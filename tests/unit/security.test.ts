import { describe, expect, it } from "vitest";
import { hasProfanity } from "@/lib/profanity";
import { detectImageType } from "@/lib/image";
import { memoryLimiter } from "@/lib/ratelimit";

describe("hasProfanity", () => {
  it("mendeteksi kata kasar termasuk leetspeak", () => {
    expect(hasProfanity("dasar b4ngs4t")).toBe(true);
    expect(hasProfanity("FUCK")).toBe(true);
  });
  it("tidak salah tangkap kata biasa", () => {
    expect(hasProfanity("Keren banget websitenya, sukses terus!")).toBe(false);
    expect(hasProfanity("Saya suka assembly dan tailwind")).toBe(false);
  });
});

describe("detectImageType (magic bytes)", () => {
  it("mengenali JPEG, PNG, WebP", () => {
    expect(detectImageType(new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0]))).toBe("jpeg");
    expect(detectImageType(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]))).toBe("png");
    const webp = new TextEncoder().encode("RIFF\0\0\0\0WEBPVP8 ");
    expect(detectImageType(webp)).toBe("webp");
  });
  it("menolak file PHP yang diganti nama jadi .jpg", () => {
    expect(detectImageType(new TextEncoder().encode("<?php system($_GET['c']); ?>"))).toBeNull();
  });
});

describe("memoryLimiter", () => {
  it("memblokir setelah batas tercapai", async () => {
    const l = memoryLimiter(3, 60_000);
    const results = [];
    for (let i = 0; i < 4; i++) results.push((await l.limit("ip")).success);
    expect(results).toEqual([true, true, true, false]);
    expect((await l.limit("ip-lain")).success).toBe(true);
  });
});

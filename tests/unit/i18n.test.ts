import { describe, expect, it } from "vitest";
import { pickLocale } from "@/lib/i18n";
import { timeAgo } from "@/lib/utils";
import id from "@/dictionaries/id.json";
import en from "@/dictionaries/en.json";

describe("pickLocale", () => {
  it("bahasa Indonesia → id, lainnya → en", () => {
    expect(pickLocale("id-ID,id;q=0.9,en;q=0.8")).toBe("id");
    expect(pickLocale("en-US,en;q=0.9")).toBe("en");
    expect(pickLocale("ja-JP")).toBe("en");
    expect(pickLocale(null)).toBe("en");
  });
});

describe("kamus ID & EN", () => {
  const keys = (o: object, p = ""): string[] =>
    Object.entries(o).flatMap(([k, v]) =>
      v && typeof v === "object" && !Array.isArray(v) ? keys(v, `${p}${k}.`) : [`${p}${k}`],
    );
  it("punya kunci yang sama persis (tidak ada teks campur)", () => {
    expect(keys(id).sort()).toEqual(keys(en).sort());
  });
});

describe("timeAgo", () => {
  it("format waktu relatif dua bahasa", () => {
    const now = new Date("2026-12-03T10:00:00Z");
    const twoDays = new Date("2026-12-01T10:00:00Z");
    expect(timeAgo(twoDays, "en", now)).toBe("2 days ago");
    expect(timeAgo(new Date("2026-11-30T10:00:00Z"), "id", now)).toBe("3 hari yang lalu");
  });
});

import { describe, expect, it } from "vitest";
import { commentSchema, contactSchema } from "@/lib/validations";

describe("contactSchema", () => {
  it("menerima data valid & merapikan input", () => {
    const r = contactSchema.parse({ name: "  Salman ", email: " SALMAN@Mail.COM ", message: "Halo, mau tanya proyek." });
    expect(r.name).toBe("Salman");
    expect(r.email).toBe("salman@mail.com");
  });
  it("menolak email tidak valid", () => {
    const r = contactSchema.safeParse({ name: "A", email: "bukan-email", message: "pesan cukup panjang" });
    expect(r.success).toBe(false);
    expect(r.error?.issues[0].message).toBe("emailInvalid");
  });
  it("menolak pesan terlalu pendek", () => {
    const r = contactSchema.safeParse({ name: "A", email: "a@b.co", message: "hai" });
    expect(r.error?.issues[0].message).toBe("messageShort");
  });
  it("membuang karakter kontrol tersembunyi", () => {
    const r = contactSchema.parse({ name: "Sal​man\u0007", email: "a@b.co", message: "pesan yang cukup panjang" });
    expect(r.name).toBe("Salman");
  });
});

describe("commentSchema", () => {
  it("menolak komentar > 500 karakter", () => {
    const r = commentSchema.safeParse({ name: "A", content: "x".repeat(501) });
    expect(r.error?.issues[0].message).toBe("commentLong");
  });
  it("honeypot harus kosong", () => {
    expect(commentSchema.safeParse({ name: "A", content: "ok", website: "spam.com" }).success).toBe(false);
  });
  it("tidak mengubah tag HTML jadi elemen (disimpan sebagai teks)", () => {
    const r = commentSchema.parse({ name: "A", content: "<script>alert(1)</script>" });
    expect(r.content).toBe("<script>alert(1)</script>");
  });
});

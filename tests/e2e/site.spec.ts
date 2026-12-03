import { expect, test } from "@playwright/test";

test("root mengarahkan sesuai bahasa browser", async ({ browser }) => {
  const ctx = await browser.newContext({ locale: "id-ID", extraHTTPHeaders: { "Accept-Language": "id-ID,id;q=0.9" } });
  const page = await ctx.newPage();
  await page.goto("/");
  await expect(page).toHaveURL(/\/id$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Selamat Datang");
  await ctx.close();
});

test("header keamanan lengkap", async ({ request }) => {
  const res = await request.get("/en");
  const h = res.headers();
  expect(h["content-security-policy"]).toMatch(/script-src 'self' 'nonce-[^']+' 'strict-dynamic'/);
  expect(h["content-security-policy"]).toContain("frame-ancestors 'none'");
  expect(h["strict-transport-security"]).toContain("max-age=63072000");
  expect(h["x-content-type-options"]).toBe("nosniff");
  expect(h["x-frame-options"]).toBe("DENY");
  expect(h["referrer-policy"]).toBe("strict-origin-when-cross-origin");
  expect(h["permissions-policy"]).toContain("camera=()");
  expect(h["x-powered-by"]).toBeUndefined();
});

test("nonce CSP berbeda di setiap request", async ({ request }) => {
  const a = (await request.get("/en")).headers()["content-security-policy"];
  const b = (await request.get("/en")).headers()["content-security-policy"];
  expect(a).not.toEqual(b);
});

test("ganti bahasa EN → ID mengubah seluruh teks", async ({ page }) => {
  await page.goto("/en");
  await expect(page.getByRole("link", { name: "About" })).toBeVisible();
  await page.getByRole("button", { name: "Switch language" }).click();
  await expect(page).toHaveURL(/\/id/);
  await expect(page.getByRole("link", { name: "Tentang" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Tentang Saya" })).toBeAttached();
  await expect(page.getByText("About Me")).toHaveCount(0);
});

test("tab portofolio & halaman detail proyek", async ({ page }) => {
  await page.goto("/en#portfolio");
  await page.getByRole("tab", { name: "Tech Stack" }).click();
  await expect(page.getByRole("tabpanel").getByText("Next.js", { exact: true })).toBeVisible();
  await page.getByRole("tab", { name: "Projects" }).click();
  await page.getByRole("link", { name: "Details" }).first().click();
  await expect(page).toHaveURL(/\/en\/project\/lancar-jaya/);
  await expect(page.getByRole("heading", { level: 1, name: "Lancar Jaya" })).toBeVisible();
  await expect(page.getByText("Technologies Used")).toBeVisible();
});

test("form kontak menampilkan pesan validasi", async ({ page }) => {
  await page.goto("/id#contact");
  const form = page.locator("form").filter({ hasText: "Kirim Pesan" });
  await form.getByLabel("Email").fill("bukan-email");
  await form.getByRole("button", { name: "Kirim Pesan" }).click();
  await expect(form.getByText("Nama wajib diisi")).toBeVisible();
  await expect(form.getByText("Format email tidak valid")).toBeVisible();
});

test("halaman 404 dua bahasa", async ({ page }) => {
  const res = await page.goto("/en/tidak-ada");
  expect(res?.status()).toBe(404);
  await expect(page.getByText("Page not found")).toBeVisible();
});

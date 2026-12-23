import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("melodi-welcome-2026-10", "1"));
});

test.describe("Tentang, legal, dan 404", () => {
  test("Tentang gives both addresses as mail links", async ({ page }) => {
    await page.goto("/tentang");
    const contact = page.locator("section[aria-labelledby='contact-title']");
    await expect(contact.locator("a[href^='mailto:']")).toHaveCount(2);
  });

  test("a legal page's contents jump to a section below the header", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/privasi");
    const contents = page.getByRole("navigation", { name: "Isi halaman" });
    await contents.getByRole("link", { name: "Berapa lama disimpan" }).click();

    await expect(page).toHaveURL(/#masa-simpan$/);
    const heading = page.locator("#masa-simpan-title");
    const header = page.locator("[data-site-header]");
    await expect(heading).toBeInViewport();
    await expect
      .poll(async () => {
        const [a, b] = await Promise.all([heading.boundingBox(), header.boundingBox()]);
        return a && b ? a.y - (b.y + b.height) : -1;
      })
      .toBeGreaterThanOrEqual(0);
  });

  test("keeps the security anchor that security.txt points at", async ({ page }) => {
    await page.goto("/privasi#keamanan");
    await expect(page.locator("#keamanan h2")).toBeInViewport();
  });

  for (const path of ["/tidak-ada", "/stories/tidak-ada"]) {
    test(`${path} is not found and leads to the five desks`, async ({ page }) => {
      const response = await page.goto(path);
      // `next start` streams an unknown article as 200; Vercel answers 404.
      if (path === "/tidak-ada") expect(response?.status()).toBe(404);
      await expect(page.locator("main h1")).toHaveText("Halaman tidak ditemukan");
      await expect(page.locator("main li a")).toHaveCount(5);
    });
  }
});

test("share pictures exist and stay under WhatsApp's limit", async ({ page, request }) => {
  for (const path of ["/", "/terkini", "/stories", "/tentang", "/stories/spill-pilihan-lagu-arctic-monkeys"]) {
    await page.goto(path);
    const url = await page.locator("meta[property='og:image']").first().getAttribute("content");
    const { pathname, search } = new URL(url ?? "", page.url());
    const response = await request.get(pathname + search);
    expect(response.status(), path).toBe(200);
    expect(response.headers()["content-type"]).toBe("image/jpeg");
    expect((await response.body()).length).toBeLessThan(600_000);
  }
});

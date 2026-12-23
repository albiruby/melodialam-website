import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    try {
      window.localStorage.setItem("melodi-welcome-2026-10", "1");
    } catch {
      // Storage is optional in the test browser.
    }
  });
});

test.describe("Home", () => {
  test("opens on a cover that leads to a story", async ({ page }) => {
    await page.goto("/");

    const cover = page.locator("section[aria-labelledby='cover-title']");
    await expect(cover.getByRole("heading", { level: 1 })).toBeVisible();
    await cover.getByRole("link", { name: /^Baca/ }).click();
    await expect(page).toHaveURL(/\/stories\/[a-z0-9-]+$/);
  });

  test("swaps a session into the big screen and keeps focus there", async ({ page }) => {
    await page.goto("/");

    const samsara = page.locator("section[aria-labelledby='samsara-title']");
    await expect(samsara.locator("iframe")).toHaveCount(0);

    const first = samsara.locator("ul button").first();
    const label = (await first.getAttribute("aria-label")) ?? "";
    const artist = label.replace(/^Putar sesi /, "").replace(/, [\d:]+$/, "");
    await first.click();

    await expect(samsara.locator("iframe")).toHaveAttribute("src", /youtube-nocookie\.com\/embed/);
    await expect(samsara.getByRole("heading", { level: 3 })).toHaveText(artist);
    await expect(samsara.getByRole("button", { name: label })).toHaveCount(0);
    expect(
      await page.evaluate(() =>
        Boolean(document.activeElement?.closest("[aria-labelledby='samsara-title']")),
      ),
    ).toBe(true);
  });

  for (const width of [360, 390, 768, 1024, 1440, 1920]) {
    test(`never scrolls sideways at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/");
      expect(
        await page.evaluate(() => {
          const limit = document.documentElement.clientWidth;
          return [...document.querySelectorAll("main h1, main h2, main h3, main p, main a")]
            .filter((el) => !el.closest("[aria-label^='Daftar Shorts']"))
            .filter((el) => el.getBoundingClientRect().right > limit + 1)
            .map((el) => el.textContent?.slice(0, 40));
        }),
      ).toEqual([]);
    });
  }
});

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

async function filterCount(page: import("@playwright/test").Page, name: RegExp) {
  const label = await page.getByRole("button", { name }).innerText();
  const match = label.match(/\((\d+)\)/);
  if (!match) throw new Error(`Filter count not found in "${label}"`);
  return Number(match[1]);
}

test.describe("Discover", () => {
  test("lists the feed and filters by pillar and search", async ({ page }) => {
    await page.goto("/discover");
    await expect(page.getByRole("heading", { level: 1, name: "Discover" })).toBeVisible();

    const tiles = page.locator("main section a[href*='instagram.com']");
    await expect(tiles).toHaveCount(await filterCount(page, /^Semua/));
    await expect(page.locator("main section h2")).toHaveCount(4);

    await page.getByRole("button", { name: /^Lirik/ }).click();
    await expect(tiles).toHaveCount(await filterCount(page, /^Lirik & Kutipan/));
    await expect(page).toHaveURL(/pillar=lirik-kutipan/);
    await expect(page.locator("main section h2")).toHaveCount(1);

    await page.getByRole("searchbox").fill("sheila");
    await expect(page).toHaveURL(/q=sheila/);
    await expect(tiles.first()).toBeVisible();
    expect(await tiles.count()).toBeGreaterThan(0);

    await page.getByRole("searchbox").fill("zzzzzz");
    await expect(page.getByText("Belum ada post yang cocok.")).toBeVisible();
  });

  test("keeps legacy pillar links inside their new group", async ({ page }) => {
    await page.goto("/discover?pillar=lirik");

    await expect(
      page.locator("main section a[href*='instagram.com']"),
    ).toHaveCount(await filterCount(page, /^Lirik & Kutipan/));
    await expect(
      page.getByRole("button", { name: /^Lirik & Kutipan/ }),
    ).toHaveAttribute("aria-pressed", "true");
  });

  test("narrows the page to one group from the section head", async ({ page }) => {
    await page.goto("/discover");

    await page
      .getByRole("button", { name: "Tampilkan hanya Fakta & Trivia" })
      .click();

    await expect(page).toHaveURL(/pillar=fakta-trivia/);
    await expect(page.locator("main section h2")).toHaveCount(1);
    await expect(
      page.locator("main section a[href*='instagram.com']"),
    ).toHaveCount(await filterCount(page, /^Fakta & Trivia/));

    await page.getByRole("button", { name: "Tampilkan semua grup" }).click();
    await expect(page).toHaveURL(/\/discover$/);
    await expect(page.locator("main section h2")).toHaveCount(4);
  });

  test("keeps /kurasi as a redirect", async ({ page }) => {
    await page.goto("/kurasi");
    await expect(page).toHaveURL(/\/discover$/);
    await expect(page.getByRole("heading", { level: 1, name: "Discover" })).toBeVisible();
  });

  test("uses two columns on a phone", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/discover");

    // Measure after the fonts and the first two covers have settled. Measuring
    // on `load` alone lets a font swap or a late image change the card height
    // between the two boundingBox() calls, which made this check flaky. Only
    // the first two tiles are awaited: images further down are lazy and would
    // never report `complete` before they scroll into view.
    await page.evaluate(() => document.fonts.ready);

    const tiles = page.locator("main section a[href*='instagram.com']");
    await expect(tiles.nth(0).locator("img")).toHaveJSProperty("complete", true);
    await expect(tiles.nth(1).locator("img")).toHaveJSProperty("complete", true);

    const first = await tiles.nth(0).boundingBox();
    const second = await tiles.nth(1).boundingBox();

    expect(first).not.toBeNull();
    expect(second).not.toBeNull();
    if (first && second) {
      expect(Math.abs(first.y - second.y)).toBeLessThan(4);
      expect(second.x).toBeGreaterThan(first.x + first.width / 2);
    }
  });
});

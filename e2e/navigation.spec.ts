import { expect, test } from "@playwright/test";

/**
 * One sticky bar on every screen; the four desks sit in it from 1024px and move
 * to a fixed bottom bar below that. These checks cover the breakpoint, the
 * active state, and that the bar never covers the end of the footer.
 */

const DESKS = ["Terkini", "Baca", "Tonton", "Simak", "Discover"];

test.beforeEach(async ({ page }) => {
  // Skip the first-visit welcome dialog; it is covered by its own spec and
  // would otherwise sit in the top layer on every page here.
  await page.addInitScript(() => {
    try {
      window.localStorage.setItem("melodi-welcome-2026-10", "1");
    } catch {
      // Storage can be unavailable in private modes; the spec still works.
    }
  });
});

test.describe("Site navigation", () => {
  test("shows the desks in the header on a wide screen", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");

    const main = page.getByRole("navigation", { name: "Navigasi utama" });
    for (const label of DESKS) {
      await expect(main.getByRole("link", { name: label, exact: true })).toBeVisible();
    }
    await expect(page.getByRole("navigation", { name: "Navigasi cepat" })).toBeHidden();
    await expect(
      page.locator("[data-site-header]").getByRole("link", { name: "Submit Karya" }),
    ).toBeVisible();
  });

  test("moves the desks to the bottom bar on a phone", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");

    const quick = page.getByRole("navigation", { name: "Navigasi cepat" });
    for (const label of DESKS) {
      await expect(quick.getByRole("link", { name: label, exact: true })).toBeVisible();
    }
    await expect(page.getByRole("navigation", { name: "Navigasi utama" })).toBeHidden();

    await quick.getByRole("link", { name: "Baca", exact: true }).click();
    await expect(page).toHaveURL(/\/stories$/);
    await expect(quick.getByRole("link", { name: "Baca", exact: true })).toHaveAttribute(
      "aria-current",
      "page",
    );
  });

  test("keeps the header in place while the page scrolls", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");

    await page.evaluate(() => window.scrollTo({ top: 1500, behavior: "instant" }));
    await expect
      .poll(async () => Math.round((await page.locator("[data-site-header]").boundingBox())?.y ?? -1))
      .toBe(0);
  });

  test("leaves the end of the footer above the bottom bar", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/tentang");

    await page.evaluate(() =>
      window.scrollTo({ top: document.body.scrollHeight, behavior: "instant" }),
    );
    const bar = page.getByRole("navigation", { name: "Navigasi cepat" });
    const last = page.locator("footer").getByRole("link", { name: "Ketentuan" });
    await expect
      .poll(async () => {
        const [a, b] = await Promise.all([last.boundingBox(), bar.boundingBox()]);
        return a && b ? a.y + a.height <= b.y : false;
      })
      .toBe(true);
  });
});

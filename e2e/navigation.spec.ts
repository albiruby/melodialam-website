import { expect, test } from "@playwright/test";

/**
 * The mobile chrome has two layers: a fixed five-desk bar for quick access and
 * a drawer for the full taxonomy. These checks cover the parts that are easy to
 * regress: the breakpoint, the dialog contract, scroll lock, focus return and
 * the active state after a drawer navigation.
 */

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
  test("keeps the desktop masthead and hides the mobile bars", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");

    await expect(page.getByRole("navigation", { name: "Navigasi utama" })).toBeVisible();
    await expect(page.getByRole("navigation", { name: "Navigasi cepat" })).toBeHidden();
    await expect(page.getByRole("button", { name: "Buka menu" })).toBeHidden();
  });

  test("shows five quick links on a phone", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");

    const quick = page.getByRole("navigation", { name: "Navigasi cepat" });
    await expect(quick).toBeVisible();

    for (const label of ["Top News", "Stories", "Bicara", "Samsara", "Discover"]) {
      await expect(quick.getByRole("link", { name: label })).toBeVisible();
    }
    await expect(quick.getByRole("link", { name: "Top News" })).toHaveAttribute(
      "aria-current",
      "page",
    );
  });

  test("opens the drawer, locks the page and closes with Escape", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");

    const trigger = page.getByRole("button", { name: "Buka menu" });
    await trigger.click();

    const dialog = page.getByRole("dialog", { name: "Menu utama" });
    await expect(dialog).toBeVisible();
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    await expect
      .poll(() => page.evaluate(() => document.body.style.overflow))
      .toBe("hidden");

    // Focus starts on the close button and stays inside the panel on Tab.
    const focusInside = () =>
      page.evaluate(() => Boolean(document.activeElement?.closest("#site-menu")));
    await expect.poll(focusInside).toBe(true);
    await page.keyboard.press("Tab");
    await expect.poll(focusInside).toBe(true);

    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await expect.poll(() => page.evaluate(() => document.body.style.overflow)).toBe("");
    await expect(trigger).toBeFocused();
  });

  test("navigates from the drawer and moves the active quick link", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");

    await page.getByRole("button", { name: "Buka menu" }).click();
    await page
      .getByRole("dialog", { name: "Menu utama" })
      .getByRole("link", { name: /Stories/ })
      .click();

    await expect(page).toHaveURL(/\/stories$/);
    await expect(page.getByRole("dialog", { name: "Menu utama" })).toHaveCount(0);
    await expect
      .poll(() => page.evaluate(() => document.body.style.overflow))
      .toBe("");
    await expect(
      page
        .getByRole("navigation", { name: "Navigasi cepat" })
        .getByRole("link", { name: "Stories" }),
    ).toHaveAttribute("aria-current", "page");
  });

  test("minimizes the desktop masthead and reveals it on scroll up", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");

    const header = page.locator("header");
    const desktopLogo = page.locator('[data-header-logo="desktop"] img');
    const headerBox = async () => header.boundingBox();
    const desktopLogoWidth = async () => Math.round((await desktopLogo.boundingBox())?.width ?? 0);

    // The reference masthead: one card, 140px tall, with the 300px lockup.
    await expect.poll(async () => Math.round((await headerBox())?.height ?? 0)).toBe(140);
    await expect.poll(desktopLogoWidth).toBe(300);

    // Just below the top: the same card shrinks to 84px and the lockup moves
    // to the centre.
    await page.evaluate(() => window.scrollTo(0, 50));
    await expect.poll(async () => Math.round((await headerBox())?.height ?? 0)).toBe(84);
    await expect.poll(desktopLogoWidth).toBe(300);
    const centredLogo = await desktopLogo.boundingBox();
    expect(centredLogo).not.toBeNull();
    if (centredLogo) {
      expect(Math.abs(centredLogo.x + centredLogo.width / 2 - 720)).toBeLessThan(2);
    }

    // Further down: the card gets out of the way instead of covering the story.
    await page.evaluate(() => window.scrollTo(0, 180));
    await expect.poll(async () => Math.round((await headerBox())?.y ?? 0)).toBeLessThan(-40);
    await page.evaluate(() => window.scrollTo(0, 520));
    await expect.poll(async () => Math.round((await headerBox())?.y ?? 0)).toBeLessThan(-40);

    // Up: the compact card reveals itself again.
    await page.evaluate(() => window.scrollTo(0, 300));
    await expect.poll(async () => Math.round((await headerBox())?.y ?? 0)).toBe(0);
    await expect.poll(async () => Math.round((await headerBox())?.height ?? 0)).toBe(84);

    // Back at the top: the full masthead returns.
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect.poll(async () => Math.round((await headerBox())?.height ?? 0)).toBe(140);
    await expect.poll(desktopLogoWidth).toBe(300);
  });
});

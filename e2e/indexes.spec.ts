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

test.describe("Index pages", () => {
  test("Baca pages forward and back without repeating a story", async ({ page }) => {
    const slugs = () =>
      page
        // Next keeps the previous page hidden in the DOM; count this one only.
        .locator("main > div:visible a[href^='/stories/']:not([href*='/page/'])")
        .evaluateAll((links) => links.map((link) => link.getAttribute("href")));

    await page.goto("/stories");
    await expect(page.getByRole("heading", { level: 1, name: "Baca" })).toBeVisible();
    const first = await slugs();
    expect(new Set(first).size).toBe(first.length);

    await page.getByRole("link", { name: "Halaman berikutnya" }).click();
    await expect(page).toHaveURL(/\/stories\/page\/2$/);
    await expect(page.locator("main > div:visible header").getByText("Halaman 2 dari")).toBeVisible();
    const second = await slugs();
    expect(second.filter((slug) => first.includes(slug))).toEqual([]);

    await page.getByRole("link", { name: "Halaman sebelumnya" }).click();
    await expect(page).toHaveURL(/\/stories$/);
  });

  test("Tonton plays a chosen session on the big screen", async ({ page }) => {
    await page.goto("/videos");
    await expect(page.locator("main iframe")).toHaveCount(0);

    const session = page.locator("main ul button").nth(3);
    const label = (await session.getAttribute("aria-label")) ?? "";
    await session.click();

    await expect(page.locator("main iframe")).toHaveAttribute("src", /youtube-nocookie\.com/);
    await expect(page.getByRole("button", { name: label })).toHaveCount(0);
  });

  test("leaving a page stops its video and restores the page frame", async ({ page }) => {
    await page.route(/youtube-nocookie/, (route) =>
      route.fulfill({ contentType: "text/html", body: "" }),
    );
    const padding = () =>
      page.locator("main").evaluate((main) => getComputedStyle(main).paddingLeft);

    await page.goto("/tentang");
    const framed = await padding();
    expect(framed).not.toBe("0px");

    for (const path of ["/videos", "/bicara-melodi"]) {
      await page.goto(path);
      const start =
        path === "/videos"
          ? page.locator("main ul button").first()
          : page.locator("section[aria-labelledby='season-title'] a").first();
      await start.click();
      await expect(page.locator("iframe")).toHaveCount(1);

      // The dialog covers the footer, so press the link the way a back or
      // forward navigation would: without the pointer.
      await page.locator("footer a[href='/tentang']").evaluate((a) => (a as HTMLElement).click());
      await expect(page).toHaveURL(/\/tentang$/);
      await expect(page.locator("iframe")).toHaveCount(0);
      expect(await padding()).toBe(framed);
    }
  });

  test("Simak opens an episode and returns focus on close", async ({ page }) => {
    await page.goto("/bicara-melodi");

    const episode = page.locator("section[aria-labelledby='season-title'] a").first();
    await episode.click();
    const dialog = page.getByRole("dialog");
    await expect(dialog.locator("iframe")).toHaveAttribute("src", /youtube-nocookie\.com/);

    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
    await expect(episode).toBeFocused();
  });

  for (const path of ["/terkini", "/stories", "/stories/page/2", "/videos", "/bicara-melodi", "/discover", "/submit"]) {
    test(`${path} fits a phone and a wide screen`, async ({ page }) => {
      for (const width of [360, 1024, 1920]) {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(path);
        expect(
          await page.evaluate(() => {
            const limit = document.documentElement.clientWidth;
            return [...document.querySelectorAll("main h1, main h2, main h3, main p, main a")]
              .filter((el) => !el.closest(".rail"))
              .filter((el) => el.getBoundingClientRect().right > limit + 1)
              .map((el) => el.textContent?.slice(0, 40));
          }),
          `${path} at ${width}px`,
        ).toEqual([]);
      }
    });
  }

  for (const [path, content] of [
    ["/terkini", "main h2 + div img"],
    ["/stories", "main header a img"],
    ["/videos", "main header + * img"],
    ["/submit", "#demo-artist"],
  ]) {
    test(`${path} shows its content on a short laptop screen`, async ({ page }) => {
      await page.setViewportSize({ width: 1536, height: 694 });
      await page.goto(path);
      const box = await page.locator(content).locator("visible=true").first().boundingBox();
      // At least a quarter of the screen is left for it under the heading.
      expect(box?.y).toBeLessThan(694 * 0.75);
    });
  }

  // The artist's name is the point of these two covers: all of it, not a sliver.
  for (const [path, name] of [
    ["/", "#cover-title"],
    ["/bicara-melodi", "main header h2"],
  ]) {
    test(`${path} shows the whole artist name on a short laptop screen`, async ({ page }) => {
      await page.setViewportSize({ width: 1536, height: 694 });
      await page.goto(path);
      const box = await page.locator(name).locator("visible=true").first().boundingBox();
      expect((box?.y ?? 9999) + (box?.height ?? 0)).toBeLessThanOrEqual(694);
    });
  }
});

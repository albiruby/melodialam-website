import fs from "node:fs";
import path from "node:path";
import { chromium } from "@playwright/test";

/**
 * Social cards for the pages that are not articles — public/og*.jpg, 1200x630.
 *
 * The same shape as the pages themselves: a photograph from the room, and a
 * band of the page's own colour with its name set large. Drawn in a browser so
 * the type matches the site, and saved as JPEG because WhatsApp drops a preview
 * picture above roughly 600 KB. Run with `node scripts/build-og-sections.mjs`.
 */
const ROOT = path.join(import.meta.dirname, "..");

const INK = "#0d0d0d";
const WHITE = "#ffffff";
const FOREST = "#1b3b2b";
const TERAKOTA = "#b23f1c";
const KUNING = "#eab308";

/** `size` is the largest that leaves room for the lockup beside the name. */
const CARDS = [
  { file: "og.jpg", photo: "dsc08220", y: 45, band: FOREST, text: WHITE },
  { file: "og-terkini.jpg", title: "Terkini", photo: "dsc09014", y: 50, band: WHITE, text: INK, size: 170 },
  { file: "og-stories.jpg", title: "Baca", photo: "dsc08930", y: 45, band: FOREST, text: WHITE, size: 190 },
  { file: "og-videos.jpg", title: "Melodi Samsara", photo: "dsc08926", y: 50, band: INK, text: WHITE, size: 104 },
  { file: "og-bicara.jpg", title: "Bicara Melodi", photo: "dsc08558", y: 62, band: TERAKOTA, text: WHITE, size: 116 },
  { file: "og-discover.jpg", title: "Discover", photo: "dsc09052", y: 45, band: KUNING, text: INK, size: 160 },
  { file: "og-tentang.jpg", title: "Tentang", photo: "dsc08635", y: 20, band: FOREST, text: WHITE, size: 160 },
  { file: "og-submit.jpg", title: "Submit Karya", photo: "dsc09408", y: 72, band: KUNING, text: INK, size: 116 },
];

const data = (file, type) =>
  `data:${type};base64,${fs.readFileSync(path.join(ROOT, file)).toString("base64")}`;

const font = data("assets/fonts/RedHatDisplay-Black.ttf", "font/ttf");
const lockups = {
  [WHITE]: data("public/brand/melodi-alam-lockup-white.png", "image/png"),
  [INK]: data("public/brand/melodi-alam-lockup-black.png", "image/png"),
};

const html = ({ title, photo, y, band, text, size }) => `<!doctype html><meta charset="utf-8"><style>
@font-face { font-family: "Red Hat Display"; font-weight: 900; src: url(${font}); }
* { margin: 0; box-sizing: border-box; }
body { width: 1200px; height: 630px; display: flex; flex-direction: column; background: ${band}; color: ${text}; }
.photo { width: 100%; flex: 1; min-height: 0; object-fit: cover; object-position: 50% ${y}%; }
.band { height: 230px; padding: 0 60px; display: flex; align-items: center; justify-content: space-between; gap: 40px; }
h1 { font: 900 ${size ?? 0}px/1 "Red Hat Display"; letter-spacing: -0.05em; margin-left: -0.04em; white-space: nowrap; }
</style>
<img class="photo" src="${data(`public/photos/${photo}.webp`, "image/webp")}">
<div class="band">${title ? `<h1>${title}</h1>` : ""}<img src="${lockups[text]}" width="${title ? 290 : 1080}"></div>`;

const browser = await chromium.launch({ channel: process.env.CI ? undefined : "chrome" });
await Promise.all(
  CARDS.map(async (card) => {
    const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
    await page.setContent(html(card), { waitUntil: "load" });
    await page.evaluate(() => document.fonts.ready);
    const over = await page.evaluate(() => {
      const band = document.querySelector(".band");
      return band.scrollWidth > band.clientWidth;
    });
    if (over) throw new Error(`${card.file}: the name does not fit`);
    await page.screenshot({
      path: path.join(ROOT, "public", card.file),
      type: "jpeg",
      quality: 84,
    });
    console.log(`public/${card.file} 1200x630`);
  }),
);
await browser.close();

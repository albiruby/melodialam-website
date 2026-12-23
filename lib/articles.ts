import { cacheLife, cacheTag } from "next/cache";
import { ARTICLES, type Article } from "./content-fallback";
import { contentClient, imageUrl } from "./sanity";
import { isArticleCategory } from "./taxonomy";
import { relativeDate } from "./relative-time";

/**
 * Article data layer.
 *
 * One rule, unchanged from the previous backend: the CMS wins when it is
 * reachable, the static file is the fallback when it is not. That keeps two
 * promises at once —
 *
 *  - what an editor publishes in the Studio shows up on the site without a code
 *    change, and
 *  - if Sanity cannot be reached, the site still renders the twelve articles in
 *    `lib/content-fallback.ts` rather than failing.
 *
 * The read client needs no credentials (the dataset is public and the project id
 * is a literal), so Sanity is the default source rather than something you opt
 * into with `.env`.
 */

export interface SiteArticle extends Article {
  /**
   * Portable Text blocks, present only for CMS articles. The reader renders
   * them through `<PortableText>` so headings, lists, quotes and inline images
   * survive; `body` above stays the plain-text projection used when no rich
   * body is available.
   */
  richBody?: unknown[];
  /** Where this article came from. Handy in the UI and when debugging. */
  source: "static" | "cms";
  /**
   * Feed photo (`foto`) or reel (`reel`). The site's rule: Top News and
   * Stories only carry feed photos, so a reel story is marked and held back.
   */
  mediaType: "foto" | "reel";
  /** Intrinsic cover dimensions, when the CMS knows them. */
  imageWidth?: number;
  imageHeight?: number;
  /**
   * A 3:2 crop from the top of the cover. Covers are Instagram posts with the
   * headline set across the lower half, so the top is the part that is only
   * photograph. Landscape slots use this and set their own headline.
   */
  leadImage?: string;
  /**
   * Age label computed inside the cached read ("Kemarin", "3 minggu lalu").
   * Anything 30 days or older keeps the absolute `date` label — a curated
   * archive reads better with real dates than with "2 tahun lalu".
   */
  dateLabel: string;
}

type BaseArticle = Omit<SiteArticle, "dateLabel">;

/**
 * Newest first, matching the CMS query's `order(date desc)` — the home page
 * slices the head of this list, so both sources keep the
 * same order. Age labels are added later, inside the cached read.
 */
const STATIC: BaseArticle[] = [...ARTICLES]
  .sort((a, b) => b.dateISO.localeCompare(a.dateISO))
  .map((a) => ({
    ...a,
    source: "static" as const,
    mediaType: a.mediaType === "reel" ? ("reel" as const) : ("foto" as const),
  }));

/** Fallback art when an article has no cover of its own. */
const PLACEHOLDER_IMAGE = "/photos/dsc09408.webp";

/**
 * Cache tag for every article read. `POST /api/revalidate` bumps it from a
 * Sanity webhook, so publishing invalidates this immediately rather than
 * waiting for the cache window to lapse.
 */
export const ARTICLES_TAG = "articles";

const ARTICLE_FIELDS = /* groq */ `{
  "slug": slug.current,
  title,
  category,
  date,
  author,
  excerpt,
  note,
  mediaType,
  image,
  "imageWidth": image.asset->metadata.dimensions.width,
  "imageHeight": image.asset->metadata.dimensions.height,
  imagePath,
  body
}`;

const ALL_ARTICLES_QUERY = /* groq */ `*[_type == "article" && defined(slug.current)] | order(date desc) ${ARTICLE_FIELDS}`;

const ARTICLE_BY_SLUG_QUERY = /* groq */ `*[_type == "article" && slug.current == $slug][0] ${ARTICLE_FIELDS}`;

interface CmsArticleDoc {
  slug?: string;
  title?: string;
  category?: string;
  date?: string;
  author?: string;
  excerpt?: string;
  note?: string;
  mediaType?: string;
  image?: unknown;
  imageWidth?: number;
  imageHeight?: number;
  imagePath?: string;
  body?: unknown[];
}

/** Pulls the readable text out of Portable Text when no rich body is available. */
function portableTextToParagraphs(blocks: unknown): string[] {
  if (!Array.isArray(blocks)) return [];

  const out: string[] = [];
  for (const block of blocks) {
    if (!block || typeof block !== "object") continue;
    const rec = block as Record<string, unknown>;

    // Inline images and other non-text blocks contribute nothing to the count.
    if (rec._type !== "block" || !Array.isArray(rec.children)) continue;

    const text = rec.children
      .map((child) =>
        child && typeof child === "object" && typeof (child as { text?: unknown }).text === "string"
          ? (child as { text: string }).text
          : "",
      )
      .join("")
      .trim();

    if (text) out.push(text);
  }

  return out;
}

const MONTHS = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

/** Matches the hand-written date format already used across the static file. */
function formatDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return iso;
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

/** A Sanity article document → the shape the site's UI already speaks. */
function fromCms(doc: CmsArticleDoc): BaseArticle | null {
  const slug = typeof doc.slug === "string" ? doc.slug : null;
  const title = typeof doc.title === "string" ? doc.title : null;
  if (!slug || !title) return null;

  const iso = typeof doc.date === "string" ? doc.date.slice(0, 10) : "";

  return {
    slug,
    title,
    // An unknown desk falls back rather than rendering an undefined label.
    category: isArticleCategory(doc.category) ? doc.category : "Fakta Musik",
    date: iso ? formatDate(iso) : "",
    dateISO: iso,
    author: typeof doc.author === "string" && doc.author.trim() ? doc.author.trim() : undefined,
    excerpt: typeof doc.excerpt === "string" ? doc.excerpt : "",
    // Empty in the Studio means "not filled in", so the curtain falls back to
    // the excerpt instead of rendering a blank panel.
    note: typeof doc.note === "string" && doc.note.trim() ? doc.note.trim() : undefined,
    // An uploaded cover wins; then the carried-over local path from the import;
    // then the shared placeholder.
    image: imageUrl(doc.image, { width: 1600 }) ?? doc.imagePath ?? PLACEHOLDER_IMAGE,
    leadImage:
      imageUrl(doc.image, { width: 1600, height: 1067, fit: "crop", crop: "top" }) ?? undefined,
    // A reel story is the exception to the feed-photo rule; anything the editor
    // has not marked counts as a feed photo.
    mediaType: doc.mediaType === "reel" ? ("reel" as const) : ("foto" as const),
    imageWidth: typeof doc.imageWidth === "number" ? doc.imageWidth : undefined,
    imageHeight: typeof doc.imageHeight === "number" ? doc.imageHeight : undefined,
    body: portableTextToParagraphs(doc.body),
    richBody: Array.isArray(doc.body) ? doc.body : undefined,
    source: "cms",
  };
}

/**
 * Age labels are computed here — inside the cached read — because `new Date()`
 * is a cache-fill input there, not an unstable value during prerendering.
 */
function withDateLabel(article: BaseArticle): SiteArticle {
  return { ...article, dateLabel: relativeDate(article.dateISO, article.date) };
}

export async function allArticles(): Promise<SiteArticle[]> {
  "use cache";
  // A news site: fresh within minutes, and revalidated on publish anyway.
  cacheLife("minutes");
  cacheTag(ARTICLES_TAG);

  try {
    const docs = await contentClient.fetch<CmsArticleDoc[]>(ALL_ARTICLES_QUERY, {}, { cache: "no-store" });

    const bySlug = new Map(STATIC.map((a) => [a.slug, a]));
    for (const doc of docs) {
      const article = fromCms(doc);
      // The CMS replaces the static article of the same slug.
      if (article) bySlug.set(article.slug, article);
    }

    return [...bySlug.values()].sort((a, b) => b.dateISO.localeCompare(a.dateISO)).map(withDateLabel);
  } catch {
    // Sanity unreachable mid-request: the site keeps working from the file.
    return STATIC.map(withDateLabel);
  }
}

/**
 * The feed-photo articles, newest first.
 *
 * The house rule: Top News (home) and Stories (/stories) only carry stories
 * that came from a feed photo on Instagram. A reel story stays in the CMS — and
 * its own URL keeps working — but it does not take a slot in either section
 * until an editor gives it a photo of its own.
 */
/**
 * The shared story list.
 *
 * Feed-photo stories first (newest first), then the reel stories (newest
 * first). The headline slots are always picture-led, and a reel story waits at
 * the end of the list - it still has a page and still belongs in the archive,
 * but it never takes a headline away from a story we have a photograph of.
 *
 * One pool for every listing: the home page shows the first four of it, the
 * Stories page shows eight, the sitemap and the feed list the same eight, so
 * the numbers can never disagree between pages.
 */
export async function latestStories(count = 8): Promise<SiteArticle[]> {
  const articles = await allArticles();
  const photo = articles.filter((a) => a.mediaType !== "reel");
  const reel = articles.filter((a) => a.mediaType === "reel");
  return [...photo, ...reel].slice(0, count);
}

export async function articleBySlug(slug: string): Promise<SiteArticle | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag(ARTICLES_TAG);

  try {
    const doc = await contentClient.fetch<CmsArticleDoc | null>(
      ARTICLE_BY_SLUG_QUERY,
      { slug },
      { cache: "no-store" },
    );

    if (doc) {
      const article = fromCms(doc);
      if (article) return withDateLabel(article);
    }
  } catch {
    // fall through to the static file
  }

  const staticArticle = STATIC.find((a) => a.slug === slug);
  return staticArticle ? withDateLabel(staticArticle) : null;
}

/** Slugs that exist as files, used to prerender them at build time. */
export function staticArticleSlugs(): string[] {
  return STATIC.map((a) => a.slug);
}

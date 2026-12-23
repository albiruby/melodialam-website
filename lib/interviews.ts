import { cacheLife, cacheTag } from "next/cache";
import { INTERVIEW_ROWS } from "./content-fallback";
import { contentClient } from "./sanity";

/**
 * The curated Bicara Melodi index.
 *
 * This is the editor's short list of episodes worth featuring, not a mirror of
 * the catalogue. The card artwork is the episode's YouTube thumbnail, drawn by
 * `YoutubeThumb` from `youtubeId` — which is why this type has no image field:
 * a stored cover would be a second thing to keep in sync with the video it
 * points at.
 */

export const INTERVIEWS_TAG = "interviews";

export interface SiteInterview {
  slug: string;
  artist: string;
  headline: string;
  videoId: string;
  caption: string;
  /** The topic in sentence case. Missing for an episode not listed below. */
  deck?: string;
  /** YYYY-MM-DD, when the editor has filled it in. */
  publishedAt?: string;
  source: "cms" | "static";
}

/**
 * The CMS stores these headlines in capitals. Lowercasing them in code would
 * break the names inside, so the same words are written out here by hand. An
 * episode that is not listed shows its CMS headline as it is.
 */
const DECKS: Record<string, string> = {
  "7Y2w6CwzYFQ": "Evolusi Float dari 3 Hari Untuk Selamanya sampai EP Constant Changes",
  es2jVgV3A1Q: "Insecure, self-love, dan berdamai dengan diri sendiri",
  AIcZqVHF6CA: "FILM. dan Manuskrip: menjembatani Gen Z dengan musik 2000-an",
  Up1_eWr0iig: "Gemuruh riuh kehidupan dan perjalanan Semesta Nirvana",
  Wu0EtT1tdiU: "Terjebak hubungan menyakitkan dan belum siap kehilangan",
  QzTweFmwUig: "Band stoner Bogor yang dilirik media dan pendengar luar negeri",
  "WN-Go-1hA68": "Dari band rock sampai jadi icon Pamulang",
  _uqU8Q4Vwl8: "Menjiwai puisi, britpop dan menyelami The Beatles",
  j5DjXbSSLoU: "Menjaga legacy Ade Paloh, formasi baru dan Paloh Pop",
  VOg_B_0yigw: "Isu plagiat, tulang punggung keluarga & mengagumi Hindia",
  "OYeOf-jqLC0": "Perjalanan dari Ciledug ke Eropa & agregator baru",
  U0RUMakt_GM: "Pengaruh Kurt Cobain, Ahmad Dhani & Dewa 19",
  Tj90MOZ4QWA: "Trauma masa kecil & lagu untuk Glenn Fredly",
  j7jx5cqgULw: "Dari Lampu Merah ke Bunga Maaf",
  iqfqKFS2sQc: "Akan ngelakuin apapun untuk musik",
};

const STATIC: SiteInterview[] = INTERVIEW_ROWS.map((row) => ({
  slug: row.slug,
  artist: row.artist,
  headline: row.headline,
  videoId: row.videoId,
  caption: row.caption,
  deck: DECKS[row.videoId],
  source: "static",
}));

const INTERVIEW_QUERY = /* groq */ `*[_type == "interview"] | order(coalesce(order, 9999) asc, artist asc) {
  "slug": slug.current,
  artist,
  headline,
  youtubeId,
  caption,
  publishedAt
}`;

interface InterviewDoc {
  slug?: string;
  artist?: string;
  headline?: string;
  youtubeId?: string;
  caption?: string;
  publishedAt?: string;
}

/** Falls back to the artist name so a missing slug cannot break the key. */
function slugFor(doc: InterviewDoc): string {
  if (doc.slug) return doc.slug;
  return String(doc.artist ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export async function allInterviews(): Promise<SiteInterview[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(INTERVIEWS_TAG);

  try {
    const docs = await contentClient.fetch<InterviewDoc[]>(
      INTERVIEW_QUERY,
      {},
      { cache: "no-store" },
    );

    const rows = docs
      .filter((d): d is InterviewDoc & { artist: string; headline: string; youtubeId: string } =>
        Boolean(d.artist && d.headline && d.youtubeId),
      )
      .map((d) => ({
        slug: slugFor(d),
        artist: d.artist,
        headline: d.headline,
        videoId: d.youtubeId,
        caption: d.caption ?? "",
        deck: DECKS[d.youtubeId],
        publishedAt: d.publishedAt,
        source: "cms" as const,
      }));

    if (rows.length > 0) return rows;
  } catch {
    // Sanity unreachable: the rows in lib/content-fallback.ts still fill the index.
  }

  return STATIC;
}

import { cacheLife, cacheTag } from "next/cache";
import { episodeLabel, sessionArtist, sessionSongs } from "./artist-match";
import type { SiteArticle } from "./articles";
import { relativeDate } from "./relative-time";
import type { SiteInterview } from "./interviews";
import { contentClient } from "./sanity";
import type { SiteVideo } from "./videos";

/**
 * What goes on the Terkini page.
 *
 * With picks in the Studio the page is the editor's: first pick opens it, the
 * next five are the list. Without picks it takes turns between the newest
 * stories, sessions and episodes, so one busy rubric cannot fill the whole
 * front. There is no "most read": the site has no such figure to show.
 */

export const TERKINI_TAG = "terkini";

export interface TerkiniPick {
  type: "article" | "video" | "interview";
  /** Article slug, or the YouTube id of a session or episode. */
  id: string;
  hook?: string;
}

export interface TerkiniItem {
  key: string;
  kind: "cerita" | "sesi" | "episode";
  /** Article slug, or YouTube id. */
  id: string;
  title: string;
  /** The one line that makes somebody want to open it. */
  hook: string;
  /** YYYY-MM-DD, only when the CMS knows the real date. */
  date?: string;
  /** For a story: how its cover may be framed. */
  image?: { src: string; portrait: boolean };
}

export interface Terkini {
  lead: TerkiniItem | undefined;
  list: TerkiniItem[];
  /** Newest dated items that are not already above. */
  latest: TerkiniItem[];
  picked: boolean;
}

const LIST_SIZE = 5;
const LATEST_SIZE = 8;

const PICKS_QUERY = /* groq */ `*[_type == "terkiniPage"][0].picks[]{
  hook,
  "type": item->_type,
  "id": coalesce(item->slug.current, item->youtubeId),
  "youtubeId": item->youtubeId
}`;

export async function terkiniPicks(): Promise<TerkiniPick[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(TERKINI_TAG);

  try {
    const rows = await contentClient.fetch<
      { type?: string; id?: string; youtubeId?: string; hook?: string }[] | null
    >(PICKS_QUERY, {}, { cache: "no-store" });

    return (rows ?? []).flatMap((row) => {
      if (row.type !== "article" && row.type !== "video" && row.type !== "interview") return [];
      // Sessions and episodes are addressed by their video, stories by slug.
      const id = row.type === "article" ? row.id : row.youtubeId;
      return id ? [{ type: row.type, id, hook: row.hook?.trim() || undefined }] : [];
    });
  } catch {
    // Sanity unreachable: the page still fills itself with the newest content.
    return [];
  }
}

export function storyItem(article: SiteArticle): TerkiniItem {
  const portrait = article.mediaType === "reel";
  return {
    key: `article:${article.slug}`,
    kind: "cerita",
    id: article.slug,
    title: article.title,
    hook: article.excerpt,
    date: article.dateISO,
    image: {
      src: portrait ? article.image : (article.leadImage ?? article.image),
      portrait,
    },
  };
}

export function sessionItem(video: SiteVideo): TerkiniItem {
  const artist = sessionArtist(video);
  return {
    key: `video:${video.id}`,
    kind: "sesi",
    id: video.id,
    title: `${artist} main live di ${video.venue}`,
    hook: sessionSongs(video.title).join(", "),
    date: video.publishedAt?.slice(0, 10),
  };
}

export function episodeItem(row: SiteInterview): TerkiniItem {
  const label = episodeLabel(row.caption);
  return {
    key: `interview:${row.videoId}`,
    kind: "episode",
    id: row.videoId,
    title: label ? `Bicara Melodi ${label}: ${row.artist}` : `Bicara Melodi: ${row.artist}`,
    hook: row.deck ?? row.headline,
    date: row.publishedAt,
  };
}

/** Newest first; an item with no known date goes last. */
const byDate = (a: TerkiniItem, b: TerkiniItem) => (b.date ?? "").localeCompare(a.date ?? "");

export function selectTerkini({
  picks,
  articles,
  videos,
  interviews,
}: {
  picks: TerkiniPick[];
  articles: SiteArticle[];
  videos: SiteVideo[];
  interviews: SiteInterview[];
}): Terkini {
  const stories = articles.map(storyItem);
  // Catalogue entries only carry an approximate age, so they are not "news".
  const sessions = videos
    .filter((video) => video.source === "cms" && video.venue !== "Interview")
    .map(sessionItem);
  const episodes = interviews.map(episodeItem);

  const known = new Map([...stories, ...sessions, ...episodes].map((item) => [item.key, item]));
  const chosen = picks.flatMap((pick) => {
    const item = known.get(`${pick.type}:${pick.id}`);
    return item ? [{ ...item, hook: pick.hook ?? item.hook }] : [];
  });

  const picked = chosen.length > 0;
  let front = chosen.slice(0, 1 + LIST_SIZE);

  if (!picked) {
    // The page opens on a photograph, so the newest photo story leads.
    const lead = [...stories].sort(byDate).find((item) => item.image && !item.image.portrait);
    const queues = [
      stories.filter((item) => item.key !== lead?.key).sort(byDate),
      [...sessions].sort(byDate),
      // Studio order is the release order, newest first.
      episodes,
    ].map((queue) => queue.slice(0, LIST_SIZE));

    const mixed: TerkiniItem[] = [];
    for (let turn = 0; turn < LIST_SIZE; turn += 1) {
      for (const queue of queues) if (queue[turn]) mixed.push(queue[turn]);
    }
    front = [...(lead ? [lead] : []), ...mixed].slice(0, 1 + LIST_SIZE);
  }

  const shown = new Set(front.map((item) => item.key));
  const latest = [...stories, ...sessions, ...episodes]
    .filter((item) => item.date && !shown.has(item.key))
    .sort(byDate)
    .slice(0, LATEST_SIZE);

  return { lead: front[0], list: front.slice(1), latest, picked };
}

/**
 * Labels for the dates on the page. Cached, because "Kemarin" depends on the
 * clock and a prerendered route may not read it during render.
 */
export async function dateTexts(dates: string[]): Promise<Record<string, string>> {
  "use cache";
  cacheLife("minutes");

  const absolute = new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
  return Object.fromEntries(
    dates.map((iso) => [iso, relativeDate(iso, absolute.format(new Date(`${iso}T00:00:00Z`)))]),
  );
}

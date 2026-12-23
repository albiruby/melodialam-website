import { mentions, sameArtist, sessionArtist } from "./artist-match";
import type { SiteArticle } from "./articles";
import type { SiteInterview } from "./interviews";
import { coverFit, type PillarPost } from "./pillars-shared";
import type { SiteVideo } from "./videos";

/**
 * What the home page shows, chosen once and passed down as plain props.
 *
 * These selectors keep the editorial rules in one pure function that can be
 * tested without Sanity, Next or a browser. The counts are deliberately small:
 * the full lists stay on /stories, /videos, /bicara-melodi and /discover.
 */

export interface HomeCover {
  /** Set when one artist has a story, a session and an episode at once. */
  artist: string | null;
  story: SiteArticle;
  session: SiteVideo | null;
  episode: SiteInterview | null;
}

export interface HomeContent {
  cover: HomeCover | null;
  /** The large story under "Terbaru". */
  lead: SiteArticle | null;
  /** The medium story beside it. */
  side: SiteArticle | null;
  /** Three text-only headlines. */
  headlines: SiteArticle[];
  /** Melodi Samsara: the first one is on the big screen. */
  sessions: SiteVideo[];
  episodes: SiteInterview[];
  discover: PillarPost[];
}

export interface HomeInput {
  stories: SiteArticle[];
  videos: SiteVideo[];
  interviews: SiteInterview[];
  discover: PillarPost[];
}

/**
 * The cover belongs to one artist we can read about, watch and listen to.
 *
 * Interviews are walked in Studio order, so an editor changes the cover by
 * moving an episode up. When nobody has all three, the newest story takes the
 * cover on its own.
 */
function selectCover({ stories, videos, interviews }: HomeInput): HomeCover | null {
  for (const episode of interviews) {
    const story = stories.find((item) => mentions(item.title, episode.artist));
    const session = videos.find(
      (video) => video.source === "cms" && sameArtist(sessionArtist(video), episode.artist),
    );
    if (story && session) return { artist: episode.artist, story, session, episode };
  }

  return stories[0] ? { artist: null, story: stories[0], session: null, episode: null } : null;
}

export function selectHomeContent(input: HomeInput): HomeContent {
  const cover = selectCover(input);
  const stories = input.stories.filter((story) => story.slug !== cover?.story.slug);

  // The scraped catalogue is the last resort: its titles read like an archive.
  const cms = input.videos.filter((video) => video.source === "cms");
  const pool = cms.length > 0 ? cms : input.videos;

  return {
    cover,
    lead: stories[0] ?? null,
    side: stories[1] ?? null,
    headlines: stories.slice(2, 5),
    sessions: pool.filter((video) => video.id !== cover?.session?.id).slice(0, 5),
    episodes: input.interviews.filter((row) => row.slug !== cover?.episode?.slug).slice(0, 4),
    // The covers carry their own headline, so only whole 4:5 frames qualify.
    discover: input.discover
      .filter((post) => post.mediaType !== "reel" && post.image && coverFit(post) === "cover")
      .slice(0, 8),
  };
}

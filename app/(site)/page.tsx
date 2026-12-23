import { BicaraEpisodes } from "@/components/home/BicaraEpisodes";
import { Cover } from "@/components/home/Cover";
import { DiscoverWall } from "@/components/home/DiscoverWall";
import { LatestStories } from "@/components/home/LatestStories";
import { SamsaraSessions } from "@/components/home/SamsaraSessions";
import { ShortsRail } from "@/components/home/ShortsRail";
import { SubmitCTA } from "@/components/home/SubmitCTA";
import { VideoModal } from "@/components/VideoModal";
import { artistNames } from "@/lib/artist-match";
import { latestStories } from "@/lib/articles";
import { selectHomeContent } from "@/lib/home";
import { allInterviews } from "@/lib/interviews";
import { pageMetadata } from "@/lib/page-metadata";
import { allPillarPosts } from "@/lib/pillars";
import { SITE } from "@/lib/site";
import { allVideos } from "@/lib/videos";

export const metadata = pageMetadata({
  /**
   * A page in the same segment as its layout does not get that layout's
   * `title.template` applied, so the home page passes its full title and skips
   * the suffix.
   */
  title: `${SITE.name} — ${SITE.tagline}`,
  absolute: true,
  description:
    "Melodi Alam mencatat musik Indonesia lewat jurnalisme, sesi panggung intim di Samsara Bogor, dan post pendek dari feed @melodi.alam.",
  path: "/",
});

/**
 * Home: a cover, then one band per rubric.
 *
 * Each rubric keeps the shape its material has: headlines for stories, one big
 * screen for sessions, a coloured series for the podcast, a rail for vertical
 * clips, a wall for feed covers. `VideoModal` is shared by the cover's doors and
 * the podcast cards.
 */
export default async function HomePage() {
  const [stories, videos, interviews, discover] = await Promise.all([
    latestStories(8),
    allVideos(),
    allInterviews(),
    allPillarPosts(),
  ]);

  const content = selectHomeContent({ stories, videos, interviews, discover });
  const artists = artistNames(videos, interviews);

  return (
    <div className="full-bleed">
      {content.cover ? (
        <Cover cover={content.cover} artists={artists} />
      ) : (
        <h1 className="sr-only">{SITE.name}</h1>
      )}

      {content.lead ? (
        <LatestStories
          lead={content.lead}
          side={content.side}
          headlines={content.headlines}
          artists={artists}
        />
      ) : null}

      {content.sessions.length > 0 ? <SamsaraSessions sessions={content.sessions} /> : null}
      {content.episodes.length > 0 ? <BicaraEpisodes episodes={content.episodes} /> : null}
      <ShortsRail />
      {content.discover.length > 0 ? <DiscoverWall posts={content.discover} /> : null}
      <SubmitCTA />

      <VideoModal />
    </div>
  );
}

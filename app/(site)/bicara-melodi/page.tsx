import { EpisodePhoto } from "@/components/EpisodePhoto";
import { SectionHeading } from "@/components/SectionHeading";
import { VideoModal } from "@/components/VideoModal";
import { WatchLink } from "@/components/WatchLink";
import {
  episodeCode,
  episodeLabel,
  episodeTopic,
  sameArtist,
  sessionArtist,
} from "@/lib/artist-match";
import { allInterviews, type SiteInterview } from "@/lib/interviews";
import { pageMetadata } from "@/lib/page-metadata";
import { allVideos, videoById, type SiteVideo } from "@/lib/videos";

export const metadata = pageMetadata({
  title: "Bicara Melodi",
  description:
    "Wawancara dan sesi Bicara Melodi Season 3 bersama musisi Indonesia tentang musikalitas, industri, dan proses kreatif.",
  path: "/bicara-melodi",
  image: "/og-bicara.png",
});

/** The season being filmed now, in the orange room. */
const CURRENT_SEASON = 3;

interface Episode {
  id: string;
  artist: string;
  topic: string;
  label: string | null;
  duration: string | null;
  /** False for the earlier seasons, which were filmed in another room. */
  current: boolean;
  /** The same artist's Melodi Samsara session, when there is one. */
  session: SiteVideo | undefined;
}

function toEpisode(row: SiteInterview, videos: SiteVideo[]): Episode {
  const video = videoById(videos, row.videoId);
  const { season, episode } = episodeCode(video?.title ?? "");
  // An episode newer than the catalogue has no video entry yet, so it counts
  // as current.
  const current = !video || season === CURRENT_SEASON;
  const number = episodeLabel(row.caption) ?? (episode ? `Ep. ${episode}` : null);

  return {
    id: row.videoId,
    artist: row.artist,
    topic: row.deck ?? episodeTopic(row.headline, row.artist),
    label: current || !season ? number : [`Season ${season}`, number].filter(Boolean).join(", "),
    duration: video?.duration || null,
    current,
    session: videos.find(
      (item) => item.source === "cms" && sameArtist(sessionArtist(item), row.artist),
    ),
  };
}

const details = (episode: Episode) => [episode.label, episode.duration].filter(Boolean).join(", ");

/** Simak: the series as a guest list, one face and one name at a time. */
export default async function BicaraMelodiPage() {
  const [interviews, videos] = await Promise.all([allInterviews(), allVideos()]);
  const [latest, ...rest] = interviews.map((row) => toEpisode(row, videos));
  const current = rest.filter((episode) => episode.current);
  const earlier = rest.filter((episode) => !episode.current);

  return (
    <div className="full-bleed">
      <header className="bg-terakota text-white">
        <div className="page-shell masthead">
          <h1 className="-ml-[0.04em] font-display text-[clamp(3.5rem,min(13vw,19svh),12rem)] leading-[0.84] font-black tracking-[-0.05em]">
            Bicara Melodi
          </h1>
        </div>
        {latest ? (
          <>
            <EpisodePhoto
              id={latest.id}
              alt={`${latest.artist} di studio Bicara Melodi`}
              priority
              className="aspect-[2.05] sm:aspect-[2.6] lg:aspect-auto lg:h-[min(28.7vw,520px,46svh)]"
            />
            <div className="page-shell grid items-end gap-x-[5vw] gap-y-6 pt-7 pb-10 lg:grid-cols-[7fr_5fr] lg:pt-[clamp(1.75rem,4.5svh,3rem)] lg:pb-14">
              <div>
                <h2 className="font-display text-[clamp(2.75rem,min(6vw,11svh),5.5rem)] leading-[0.92] font-black tracking-[-0.045em]">
                  {latest.artist}
                </h2>
                <p className="mt-4 max-w-[28em] font-serif text-[1.1875rem] leading-[1.45] lg:text-[1.3125rem]">
                  {latest.topic}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-x-7 gap-y-3 lg:justify-end">
                <WatchLink
                  id={latest.id}
                  title={`${latest.artist} di Bicara Melodi`}
                  className="inline-flex min-h-12 items-center bg-ink px-6 font-bold transition-colors hover:bg-forest"
                >
                  {latest.label ? `Simak ${details(latest)}` : "Simak obrolannya"}
                </WatchLink>
                <SessionLink episode={latest} />
              </div>
            </div>
          </>
        ) : null}
      </header>

      {current.length > 0 ? (
        <section aria-labelledby="season-title" className="page-shell py-14 lg:py-24">
          <SectionHeading id="season-title" title={`Season ${CURRENT_SEASON}`} />
          <ul className="border-b border-ink">
            {current.map((episode) => (
              <li key={episode.id} className="border-t border-ink pt-5 pb-7 lg:py-6">
                <WatchLink
                  id={episode.id}
                  title={`${episode.artist} di Bicara Melodi`}
                  className="group grid gap-x-[5vw] gap-y-5 lg:grid-cols-[5fr_7fr]"
                >
                  <div className="flex flex-col gap-3">
                    <h3 className="font-display text-[clamp(2.75rem,5vw,4.5rem)] leading-[0.92] font-black tracking-[-0.045em] decoration-4 underline-offset-8 group-hover:underline">
                      {episode.artist}
                    </h3>
                    <p className="text-lg leading-snug">
                      {episode.topic}
                      <span className="mt-1 block text-neutral-600">{details(episode)}</span>
                    </p>
                  </div>
                  <EpisodePhoto
                    id={episode.id}
                    alt=""
                    className="aspect-[2.2] max-lg:order-first sm:aspect-[3.1]"
                  />
                </WatchLink>
                {episode.session ? (
                  <div className="mt-2 grid gap-x-[5vw] lg:grid-cols-[5fr_7fr]">
                    <SessionLink episode={episode} className="justify-self-start lg:col-start-2" />
                  </div>
                ) : null}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {earlier.length > 0 ? (
        <section aria-labelledby="earlier-title" className="bg-ink text-white">
          <div className="page-shell py-14 lg:py-24">
            <SectionHeading id="earlier-title" title="Season sebelumnya" />
            <ul className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:gap-y-14">
              {earlier.map((episode) => (
                <li key={episode.id}>
                  <WatchLink
                    id={episode.id}
                    title={`${episode.artist} di Bicara Melodi`}
                    className="group block focus-visible:outline-kuning"
                  >
                    <EpisodePhoto id={episode.id} alt="" className="aspect-[2.2] lg:aspect-[2.6]" />
                    <h3 className="mt-4 font-display text-[clamp(2.25rem,3.6vw,3.25rem)] leading-[0.95] font-black tracking-[-0.04em] decoration-4 underline-offset-8 group-hover:underline">
                      {episode.artist}
                    </h3>
                    <p className="mt-2 text-lg leading-snug">{episode.topic}</p>
                    <p className="mt-1 text-white/75">{details(episode)}</p>
                  </WatchLink>
                </li>
              ))}
            </ul>
            <a
              href="https://www.youtube.com/playlist?list=PL3hstHxZXaocRJUKWcGmt9j4RD1e5V5bg"
              target="_blank"
              rel="noreferrer"
              className="mt-12 inline-flex min-h-12 items-center bg-kuning px-6 font-bold text-ink transition-colors hover:bg-white focus-visible:outline-kuning lg:mt-16"
            >
              Semua episode di YouTube
            </a>
          </div>
        </section>
      ) : null}

      <VideoModal />
    </div>
  );
}

/** The other half of the visit: the same guest, playing. */
function SessionLink({ episode, className = "" }: { episode: Episode; className?: string }) {
  if (!episode.session) return null;
  return (
    <WatchLink
      id={episode.session.id}
      title={`${episode.artist} di Melodi Samsara`}
      className={`inline-flex min-h-11 items-center font-bold underline decoration-2 underline-offset-4 ${className}`.trim()}
    >
      {`Tonton ${episode.artist} main live, ${episode.session.duration}`}
    </WatchLink>
  );
}

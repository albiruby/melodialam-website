import { ShortsRail } from "@/components/home/ShortsRail";
import { SectionHeading } from "@/components/SectionHeading";
import { SessionPlayer } from "@/components/SessionPlayer";
import { CHANNEL } from "@/lib/catalogue";
import { SITE } from "@/lib/site";
import { jsonLdScript } from "@/lib/json-ld";
import { pageMetadata } from "@/lib/page-metadata";
import { toSession } from "@/lib/sessions";
import { allPlaylists, allVideos } from "@/lib/videos";
import { getVideosPageCopy } from "@/lib/videos-page";

export const metadata = pageMetadata({
  title: "Melodi Samsara",
  description:
    "Sesi panggung Melodi Samsara di Bogor: live session intim bersama musisi Indonesia, plus playlist resmi Melodi Alam di YouTube.",
  path: "/videos",
  image: "/og-videos.png",
});

/** One on the screen and twelve under it, which fills rows of two and of three. */
const SESSION_COUNT = 13;

/**
 * Seconds as an ISO 8601 duration, the shape schema.org expects.
 *
 * A video of 13:36 becomes "PT13M36S"; a round minute stays "PT13M", because
 * a zero-seconds suffix is noise.
 */
function isoDuration(totalSeconds: number): string {
  const seconds = Math.max(0, Math.round(totalSeconds));
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  if (minutes === 0) return `PT${rest}S`;
  return rest === 0 ? `PT${minutes}M` : `PT${minutes}M${rest}S`;
}

export default async function VideosPage() {
  const [videos, playlists, copy] = await Promise.all([
    allVideos(),
    allPlaylists(),
    getVideosPageCopy(),
  ]);

  // Melodi Samsara, the live sessions. The interview episodes live on their own
  // page, so they are not repeated here.
  const shown = videos.filter((v) => v.venue === "Melodi Samsara").slice(0, SESSION_COUNT);

  // Structured data for the sessions on this page. The videos live on YouTube,
  // so each entry points at the embed and at this page's anchor rather than
  // pretending there is a page per video.
  const videoJsonLd = jsonLdScript({
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: copy.samsaraTitle,
    url: `${SITE.url}/videos`,
    numberOfItems: shown.length,
    itemListElement: shown.map((video, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item: {
        "@type": "VideoObject",
        "@id": `${SITE.url}/videos#${video.id}`,
        name: video.title,
        description: `${video.venue} — ${video.featuring.join(", ") || "Melodi Alam"}`,
        thumbnailUrl: [`https://i.ytimg.com/vi/${video.id}/maxresdefault.jpg`],
        duration: isoDuration(video.seconds),
        embedUrl: `https://www.youtube-nocookie.com/embed/${video.id}`,
        url: `${SITE.url}/videos#${video.id}`,
        publisher: { "@id": `${SITE.url}/#organization` },
      },
    })),
  });

  return (
    <div className="full-bleed">
      {/* The room goes dark and stays dark until the last session. */}
      <div className="bg-ink text-white">
        <div className="page-shell pt-[clamp(1.75rem,4.5svh,3rem)] pb-14 lg:pb-24">
          <header className="mb-7 grid items-end gap-x-[4vw] gap-y-4 lg:mb-[clamp(1.75rem,4.5svh,3rem)] lg:grid-cols-[auto_minmax(17rem,1fr)]">
            <h1 className="-ml-[0.04em] font-display text-[clamp(3.25rem,min(8vw,17svh),7.5rem)] text-balance leading-[0.86] font-black tracking-[-0.05em]">
              {copy.samsaraTitle}
            </h1>
            <p className="max-w-[28em] font-serif text-[1.1875rem] leading-[1.45] lg:text-[1.3125rem]">
              Sesi panggung bersama musisi Indonesia, direkam di Samsara Bogor.
              {copy.samsaraNote ? ` ${copy.samsaraNote}` : null}
            </p>
          </header>

          <SessionPlayer sessions={shown.map(toSession)} layout="library" />

          {/* The site shows a selection; the whole archive stays on the channel. */}
          <a
            href={`https://www.youtube.com/@${CHANNEL.handle}/videos`}
            target="_blank"
            rel="noreferrer"
            className="mt-12 inline-flex min-h-12 items-center bg-kuning px-6 font-bold text-ink transition-colors hover:bg-white focus-visible:outline-kuning lg:mt-16"
          >
            Sesi lainnya di YouTube
          </a>
        </div>
      </div>

      <ShortsRail />

      {/* Playlists: five doors to the channel, set as names. */}
      <section aria-labelledby="playlist-title" className="page-shell py-14 lg:py-24">
        <SectionHeading id="playlist-title" title={copy.playlistsTitle} />
        {copy.playlistsNote ? <p className="-mt-3 mb-6">{copy.playlistsNote}</p> : null}
        <ul className="border-b border-ink">
          {playlists.map((playlist) => (
            <li key={playlist.id} className="border-t border-ink">
              <a
                href={playlist.url}
                target="_blank"
                rel="noreferrer"
                className="group flex min-h-16 items-baseline justify-between gap-6 py-4 lg:py-5"
              >
                <span className="font-display text-[clamp(1.5rem,3vw,2.75rem)] leading-tight font-extrabold tracking-[-0.03em] decoration-2 underline-offset-8 group-hover:underline">
                  {playlist.title}
                </span>
                {/* The Studio count is optional; "-" means nobody filled it in. */}
                {playlist.count !== "-" ? (
                  <span className="shrink-0 tabular-nums">{playlist.count}</span>
                ) : null}
              </a>
            </li>
          ))}
        </ul>
      </section>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: videoJsonLd }} />
    </div>
  );
}

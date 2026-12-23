import { EpisodePhoto } from "@/components/EpisodePhoto";
import { SectionHeading } from "@/components/SectionHeading";
import { WatchLink } from "@/components/WatchLink";
import { episodeLabel, episodeTopic } from "@/lib/artist-match";
import type { SiteInterview } from "@/lib/interviews";

/** Each episode gets its own colour from the room it was filmed in. */
const COVERS = [
  "bg-terakota text-white lg:col-span-7",
  "bg-forest text-white lg:col-span-5",
  "bg-kuning text-ink lg:col-span-5",
  "bg-ink text-white lg:col-span-7",
];

/** Bicara Melodi as a series: same template, new face, new colour. */
export function BicaraEpisodes({ episodes }: { episodes: SiteInterview[] }) {
  return (
    <section aria-labelledby="bicara-title" className="page-shell py-14 lg:py-24">
      <SectionHeading
        id="bicara-title"
        title="Bicara Melodi"
        href="/bicara-melodi"
        linkLabel="Semua episode"
      />
      <ul className="grid gap-4 lg:grid-cols-12 lg:gap-6">
        {episodes.map((episode, index) => (
          <li key={episode.slug} className={`flex ${COVERS[index % COVERS.length]}`}>
            <WatchLink
              id={episode.videoId}
              title={`${episode.artist} di Bicara Melodi`}
              className="group flex w-full flex-col"
            >
              <EpisodePhoto
                id={episode.videoId}
                alt=""
                className="aspect-[2.2] shrink-0 lg:aspect-auto lg:h-[236px]"
              />
              <div className="flex flex-1 flex-col justify-between gap-6 p-[18px] lg:p-6">
                <h3 className="font-display text-[clamp(2.75rem,5vw,4.5rem)] leading-[0.92] font-black tracking-[-0.045em] decoration-4 underline-offset-8 group-hover:underline">
                  {episode.artist}
                </h3>
                <p className="flex items-end justify-between gap-6 text-lg leading-snug font-medium">
                  <span>{episode.deck ?? episodeTopic(episode.headline, episode.artist)}</span>
                  <b className="shrink-0 font-display text-xl leading-none font-extrabold">
                    {episodeLabel(episode.caption)}
                  </b>
                </p>
              </div>
            </WatchLink>
          </li>
        ))}
      </ul>
    </section>
  );
}

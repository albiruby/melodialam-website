import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArtistTitle } from "@/components/ArtistTitle";
import { EpisodePhoto } from "@/components/EpisodePhoto";
import { WatchLink } from "@/components/WatchLink";
import { episodeLabel, nameWidth, sessionSongs } from "@/lib/artist-match";
import type { HomeCover } from "@/lib/home";

const DOOR =
  "group grid min-h-[52px] w-full grid-cols-[78px_1fr_auto] items-baseline gap-3 border-b border-white/35 py-3 hover:bg-white hover:text-forest sm:grid-cols-[92px_1fr_auto]";

/** A headline is often "Phrase: subject"; the subject is enough for a door. */
function shortTitle(title: string): string {
  const cut = title.lastIndexOf(": ");
  return cut === -1 ? title : title.slice(cut + 2);
}

/**
 * The magazine cover: one artist, three doors.
 *
 * When an artist has a story, a session and an episode, their name is the
 * headline and the reader picks how to meet them. Otherwise the newest story
 * takes the cover with its own title and a single door.
 */
export function Cover({ cover, artists }: { cover: HomeCover; artists: string[] }) {
  const { artist, story, session, episode } = cover;
  const songs = session ? sessionSongs(session.title).length : 0;

  return (
    <section aria-labelledby="cover-title" className="bg-forest text-white">
      {artist && episode ? (
        <EpisodePhoto
          id={episode.videoId}
          alt={`${artist} di studio Bicara Melodi`}
          priority
          className="aspect-[2.05] sm:aspect-[2.6] lg:aspect-auto lg:h-[min(28.7vw,520px,52svh)]"
        />
      ) : (
        <div className="relative aspect-[3/2] sm:aspect-[2.2] lg:aspect-auto lg:h-[min(36vw,560px,52svh)]">
          <Image
            src={story.leadImage ?? story.image}
            alt=""
            fill
            preload
            fetchPriority="high"
            sizes="100vw"
            className="object-cover object-[50%_25%]"
          />
        </div>
      )}

      <div className="page-shell grid items-end gap-6 pt-7 pb-8 lg:grid-cols-[7fr_5fr] lg:items-start lg:gap-[5vw] lg:pt-[clamp(1.75rem,4.5svh,3rem)] lg:pb-11">
        {artist ? (
          <h1
            id="cover-title"
            style={{ "--em": nameWidth(artist) } as CSSProperties}
            className="cover-name -ml-[0.05em] font-display leading-[0.8] font-black tracking-[-0.045em]"
          >
            {artist}
          </h1>
        ) : (
          <h1
            id="cover-title"
            className="font-display text-[clamp(2.25rem,5vw,4.75rem)] leading-[1.03] tracking-[-0.035em] text-balance"
          >
            <ArtistTitle title={story.title} artists={artists} />
          </h1>
        )}

        <div>
          <p className="max-w-[30em] font-serif text-[1.1875rem] leading-[1.45] lg:text-[1.3125rem]">
            {story.excerpt}
          </p>
          <div className="mt-5 border-t border-white/35">
            <Link href={`/stories/${story.slug}`} className={DOOR}>
              <b className="font-display text-xl font-extrabold">Baca</b>
              <span className="col-span-2">
                {artist ? shortTitle(story.title) : "Cerita lengkapnya"}
              </span>
            </Link>
            {session ? (
              <WatchLink id={session.id} title={session.title} className={DOOR}>
                <b className="font-display text-xl font-extrabold">Tonton</b>
                <span>{songs > 0 ? `${songs} lagu di Melodi Samsara` : "Sesi Melodi Samsara"}</span>
                <span className="tabular-nums">{session.duration}</span>
              </WatchLink>
            ) : null}
            {episode ? (
              <WatchLink
                id={episode.videoId}
                title={`${episode.artist} di Bicara Melodi`}
                className={DOOR}
              >
                <b className="font-display text-xl font-extrabold">Simak</b>
                <span>Obrolan di Bicara Melodi</span>
                <span className="tabular-nums">{episodeLabel(episode.caption)}</span>
              </WatchLink>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}

import Image from "next/image";
import { ArtistTitle } from "@/components/ArtistTitle";
import { EpisodePhoto } from "@/components/EpisodePhoto";

/**
 * How a story opens. The published page and the draft preview share it, so an
 * editor sees the headline break exactly where readers will.
 */
export function ArticleHeader({
  title,
  excerpt,
  author,
  date,
  image,
  artists,
  episode,
}: {
  title: string;
  excerpt?: string;
  author: string;
  date?: { iso: string; label: string };
  image: string;
  artists: string[];
  /** The guest's own episode, whose wide photograph replaces the cover. */
  episode?: { videoId: string; artist: string };
}) {
  const headline = (
    <>
      <h1
        className={`font-display ${
          episode ? "text-[clamp(2.25rem,5vw,4.75rem)]" : "text-[clamp(2.25rem,4vw,4rem)]"
        } leading-[1.03] tracking-[-0.035em] text-balance`}
      >
        <ArtistTitle title={title} artists={artists} />
      </h1>
      {excerpt ? (
        <p className="mt-5 max-w-[32em] font-serif text-xl leading-[1.45] lg:text-[1.4375rem]">
          {excerpt}
        </p>
      ) : null}
      <p className="mt-6 font-medium text-white/85">
        Oleh {author}
        {date ? (
          <>
            , <time dateTime={date.iso}>{date.label}</time>
          </>
        ) : null}
      </p>
    </>
  );

  if (episode) {
    return (
      <header className="bg-forest text-white">
        <EpisodePhoto
          id={episode.videoId}
          alt={`${episode.artist} di studio Bicara Melodi`}
          priority
          className="aspect-[2.05] sm:aspect-[2.6] lg:aspect-auto lg:h-[min(28.7vw,520px)]"
        />
        <div className="page-shell pt-7 pb-9 lg:pt-11 lg:pb-[52px]">
          <div className="max-w-[1100px]">{headline}</div>
        </div>
      </header>
    );
  }

  // Without a wide photograph the cover's top half sits beside the title:
  // stretched across the page it would lose the faces.
  return (
    <header className="bg-forest text-white lg:grid lg:grid-cols-2">
      <div className="relative aspect-[3/2] lg:order-2 lg:aspect-auto lg:min-h-[560px]">
        <Image
          src={image}
          alt=""
          fill
          preload
          fetchPriority="high"
          sizes="(min-width: 1024px) 50vw, 100vw"
          className="object-cover object-top"
        />
      </div>
      <div className="flex flex-col justify-end px-[clamp(16px,5vw,72px)] pt-7 pb-9 lg:py-[52px] lg:pl-[max(clamp(16px,5vw,72px),calc((100vw-1296px)/2))]">
        {headline}
      </div>
    </header>
  );
}

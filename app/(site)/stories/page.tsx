import Image from "next/image";
import Link from "next/link";
import { ArtistTitle } from "@/components/ArtistTitle";
import { StoryMeta } from "@/components/StoryCard";
import { StoryIndex, StoryPager } from "@/components/StoryIndex";
import { artistNames } from "@/lib/artist-match";
import { allInterviews } from "@/lib/interviews";
import { pageMetadata } from "@/lib/page-metadata";
import { storyPage } from "@/lib/story-pages";
import { allVideos } from "@/lib/videos";

export const metadata = pageMetadata({
  title: "Baca",
  description:
    "Catatan redaksi Melodi Alam: esai skena musik, rekomendasi melodi, catatan wawancara Bicara Melodi, dan liputan panggung.",
  path: "/stories",
  image: "/og-stories.png",
});

/** Baca: the newest story opens the page, the rest follow by shape. */
export default async function StoriesPage() {
  const [{ articles, pages }, videos, interviews] = await Promise.all([
    storyPage(1),
    allVideos(),
    allInterviews(),
  ]);
  const artists = artistNames(videos, interviews);
  const [lead, ...rest] = articles;

  return (
    <div className="full-bleed">
      <header className="bg-forest text-white">
        <div className="page-shell grid items-end gap-x-[5vw] gap-y-4 masthead lg:grid-cols-[7fr_5fr]">
          <h1 className="-ml-[0.04em] font-display text-[clamp(5rem,min(17vw,24svh),15rem)] leading-[0.8] font-black tracking-[-0.05em]">
            Baca
          </h1>
          <p className="max-w-[28em] font-serif text-[1.1875rem] leading-[1.45] lg:text-[1.3125rem]">
            Esai skena, liputan panggung, catatan wawancara, dan rekomendasi dari meja redaksi
            Melodi Alam.
          </p>
        </div>

        {lead ? (
          <Link href={`/stories/${lead.slug}`} className="group block lg:grid lg:grid-cols-[7fr_5fr]">
            <div className="relative aspect-[3/2] overflow-hidden bg-neutral-800 lg:aspect-auto lg:min-h-[min(38vw,600px,60svh)]">
              <Image
                src={lead.leadImage ?? lead.image}
                alt=""
                fill
                preload
                fetchPriority="high"
                sizes="(min-width: 1024px) 58vw, 100vw"
                className="object-cover object-top"
              />
            </div>
            <div className="flex flex-col justify-end px-[clamp(16px,5vw,72px)] pt-6 pb-9 lg:py-11 lg:pr-[max(clamp(16px,5vw,72px),calc((100vw-1296px)/2))] lg:pl-11">
              <h2 className="font-display text-[clamp(2rem,min(3.7vw,6.5svh),3.5rem)] leading-[1.05] tracking-[-0.03em] text-balance decoration-2 underline-offset-8 group-hover:underline">
                <ArtistTitle title={lead.title} artists={artists} />
              </h2>
              <p className="mt-4 max-w-[30em] font-serif text-[1.1875rem] leading-[1.45]">
                {lead.excerpt}
              </p>
              <StoryMeta article={lead} showRubric tone="light" />
            </div>
          </Link>
        ) : null}
      </header>

      <StoryIndex articles={rest} artists={artists} />
      <StoryPager page={1} pages={pages} />
    </div>
  );
}

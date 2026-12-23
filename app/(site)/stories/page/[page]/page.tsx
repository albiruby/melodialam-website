import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { StoryIndex, StoryPager } from "@/components/StoryIndex";
import { artistNames } from "@/lib/artist-match";
import { allInterviews } from "@/lib/interviews";
import { pageMetadata } from "@/lib/page-metadata";
import { storyPage } from "@/lib/story-pages";
import { allVideos } from "@/lib/videos";

/**
 * Page 2 and on.
 *
 * Page 1 is the shared list of eight; every story that did not fit continues
 * here, so nothing published is reachable only by typing its address. Each page
 * is prerendered: the URL carries the number, not a query string, which keeps
 * the pages static and the canonical honest.
 */
export async function generateStaticParams() {
  const { pages } = await storyPage(1);
  return Array.from({ length: Math.max(0, pages - 1) }, (_, i) => ({ page: String(i + 2) }));
}

export async function generateMetadata(props: {
  params: Promise<{ page: string }>;
}): Promise<Metadata> {
  const { page } = await props.params;
  return pageMetadata({
    title: `Baca, halaman ${page}`,
    description:
      "Halaman lanjutan cerita Melodi Alam: esai skena musik, catatan wawancara, dan liputan panggung.",
    path: `/stories/page/${page}`,
    image: "/og-stories.png",
  });
}

export default async function StoriesPaginatedPage(props: {
  params: Promise<{ page: string }>;
}) {
  const { page: raw } = await props.params;
  const page = Number(raw);

  // A page that cannot exist shows the not-found page. It carries `noindex`,
  // and no link points here; the alternative, a redirect, answered 200 with an
  // empty body in this setup, which is worse than either.
  if (!Number.isInteger(page) || page < 2) notFound();

  const [{ articles, pages }, videos, interviews] = await Promise.all([
    storyPage(page),
    allVideos(),
    allInterviews(),
  ]);
  if (page > pages || articles.length === 0) notFound();

  return (
    <div className="full-bleed">
      <header className="bg-forest text-white">
        <div className="page-shell flex flex-wrap items-end justify-between gap-x-8 gap-y-4 pt-8 pb-7 lg:pt-12 lg:pb-10">
          <h1 className="-ml-[0.04em] font-display text-[clamp(4rem,10vw,9rem)] leading-[0.8] font-black tracking-[-0.05em]">
            Baca
          </h1>
          <p className="font-serif text-[1.3125rem]">
            Halaman {page} dari {pages}
          </p>
        </div>
      </header>
      <StoryIndex articles={articles} artists={artistNames(videos, interviews)} />
      <StoryPager page={page} pages={pages} />
    </div>
  );
}

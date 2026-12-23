import Image from "next/image";
import Link from "next/link";
import { ArtistTitle } from "@/components/ArtistTitle";
import { StoryCard, StoryMeta } from "@/components/StoryCard";
import type { SiteArticle } from "@/lib/articles";

/**
 * The stories on one page of Baca, laid out by what their cover can carry.
 *
 * Photo stories have a clean photograph across the top of the cover, so they
 * run wide: a pair first, then rows of three. Reel stories are posters and video
 * stills whose subject sits anywhere in the frame, so they keep the whole cover
 * and set the headline beside it.
 */
export function StoryIndex({ articles, artists }: { articles: SiteArticle[]; artists: string[] }) {
  const photos = articles.filter((article) => article.mediaType !== "reel");
  const reels = articles.filter((article) => article.mediaType === "reel");
  const pair = photos.slice(0, 2);
  const rest = photos.slice(2);

  return (
    <>
      {pair.length > 0 ? (
        <section aria-label="Cerita lainnya" className="page-shell py-14 lg:py-20">
          <div className="grid gap-x-8 gap-y-12 lg:grid-cols-[7fr_5fr]">
            {pair.map((article, index) => (
              <StoryCard
                key={article.slug}
                article={article}
                artists={artists}
                level="h2"
                showRubric
                showExcerpt
                frame="aspect-[3/2] lg:aspect-auto lg:h-[min(30vw,440px)]"
                sizes={
                  index === 0
                    ? "(min-width: 1440px) 738px, (min-width: 1024px) 54vw, 90vw"
                    : "(min-width: 1440px) 660px, (min-width: 1024px) 45vw, 90vw"
                }
              />
            ))}
          </div>
          {rest.length > 0 ? (
            <div className="mt-12 grid gap-x-8 gap-y-12 border-t border-ink pt-8 sm:grid-cols-2 lg:mt-16 lg:grid-cols-3">
              {rest.map((article) => (
                <StoryCard
                  key={article.slug}
                  article={article}
                  artists={artists}
                  level="h2"
                  showRubric
                  sizes="(min-width: 1440px) 411px, (min-width: 1024px) 29vw, (min-width: 640px) 44vw, 90vw"
                />
              ))}
            </div>
          ) : null}
        </section>
      ) : null}

      {reels.length > 0 ? (
        <section aria-labelledby="reel-title" className="bg-paper py-14 lg:py-20">
          <div className="page-shell">
            <h2
              id="reel-title"
              className="mb-6 font-display text-[clamp(2.125rem,4.4vw,3.75rem)] leading-none font-black tracking-[-0.03em] lg:mb-8"
            >
              Cerita dari reel
            </h2>
            <ul className="grid gap-x-8 gap-y-6 lg:grid-cols-2 lg:gap-y-8">
              {reels.map((article) => (
                <li key={article.slug} className="border-t border-ink pt-6 lg:pt-8">
                  <Link
                    href={`/stories/${article.slug}`}
                    className="group grid grid-cols-[38%_1fr] gap-4 sm:grid-cols-[220px_1fr] sm:gap-6"
                  >
                    <div className="relative aspect-[4/5] self-start overflow-hidden bg-neutral-200">
                      <Image
                        src={article.image}
                        alt=""
                        fill
                        sizes="(min-width: 640px) 220px, 35vw"
                        className="object-cover"
                      />
                    </div>
                    <div>
                      <h3 className="font-display text-[1.3125rem] leading-[1.16] tracking-[-0.02em] text-balance decoration-2 underline-offset-4 group-hover:underline sm:text-[1.625rem]">
                        <ArtistTitle title={article.title} artists={artists} />
                      </h3>
                      <StoryMeta article={article} showRubric />
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}
    </>
  );
}

/** Previous and next, as two words large enough to hit on a phone. */
export function StoryPager({ page, pages }: { page: number; pages: number }) {
  if (pages <= 1) return null;
  const previous = page === 2 ? "/stories" : `/stories/page/${page - 1}`;
  const link =
    "flex min-h-11 items-end border-b-2 pb-1 font-display text-2xl font-extrabold lg:text-3xl";

  return (
    <nav
      aria-label="Halaman cerita"
      className="page-shell flex flex-wrap items-end justify-between gap-x-8 gap-y-4 py-12 lg:py-16"
    >
      {page > 1 ? (
        <Link href={previous} rel="prev" className={link}>
          Halaman sebelumnya
        </Link>
      ) : null}
      <span className="order-last w-full text-neutral-600 sm:order-none sm:w-auto">
        Halaman {page} dari {pages}
      </span>
      {page < pages ? (
        <Link href={`/stories/page/${page + 1}`} rel="next" className={link}>
          Halaman berikutnya
        </Link>
      ) : null}
    </nav>
  );
}

import { SectionHeading } from "@/components/SectionHeading";
import { StoryCard, StoryHeadline } from "@/components/StoryCard";
import type { SiteArticle } from "@/lib/articles";

/** One large story, one medium, then headlines: the order is the hierarchy. */
export function LatestStories({
  lead,
  side,
  headlines,
  artists,
}: {
  lead: SiteArticle;
  side: SiteArticle | null;
  headlines: SiteArticle[];
  artists: string[];
}) {
  return (
    <section aria-labelledby="latest-title" className="page-shell py-14 lg:pt-20 lg:pb-24">
      <SectionHeading id="latest-title" title="Terbaru" href="/stories" linkLabel="Semua cerita" />
      <div className="grid gap-x-8 gap-y-11 lg:grid-cols-[7fr_5fr]">
        <StoryCard
          article={lead}
          artists={artists}
          size="large"
          sizes="(min-width: 1440px) 738px, (min-width: 1024px) 54vw, 100vw"
        />
        <div>
          {side ? (
            <StoryCard
              article={side}
              artists={artists}
              frame="aspect-[16/10]"
              sizes="(min-width: 1440px) 527px, (min-width: 1024px) 38vw, 90vw"
            />
          ) : null}
          <div className="mt-8">
            {headlines.map((article) => (
              <StoryHeadline key={article.slug} article={article} artists={artists} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

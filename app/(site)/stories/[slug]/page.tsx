import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArticleBody } from "@/components/ArticleBody";
import { ArtistTitle } from "@/components/ArtistTitle";
import { CopyLinkButton } from "@/components/CopyLinkButton";
import { EpisodePhoto } from "@/components/EpisodePhoto";
import { SectionHeading } from "@/components/SectionHeading";
import { SessionPlayer } from "@/components/SessionPlayer";
import { StoryCard } from "@/components/StoryCard";
import { VideoModal } from "@/components/VideoModal";
import { WatchLink } from "@/components/WatchLink";
import {
  artistNames,
  episodeLabel,
  episodeTopic,
  mentions,
  sessionArtist,
} from "@/lib/artist-match";
import { articleBySlug, latestStories, staticArticleSlugs } from "@/lib/articles";
import { CATEGORY_LABELS } from "@/lib/content-fallback";
import { allInterviews } from "@/lib/interviews";
import { jsonLdScript } from "@/lib/json-ld";
import { toSession } from "@/lib/sessions";
import { SITE } from "@/lib/site";
import { allVideos } from "@/lib/videos";

/**
 * The twelve articles in `lib/content-fallback.ts` are prerendered here. Articles that
 * live only in Sanity are rendered on demand — `dynamicParams` defaults to
 * true, so publishing in the Studio shows up at /stories/<slug> without a
 * rebuild and without touching this list.
 */
export function generateStaticParams() {
  return staticArticleSlugs().map((slug) => ({ slug }));
}

/**
 * This route's entire content is the URL's slug, so there is no
 * params-independent shell to serve and Next.js flags the `await props.params`
 * below as blocking. It is: the page is prerendered per slug, and there is no
 * useful fallback to stream in ahead of it. Declaring that honestly opts the
 * segment out of the instant-navigation check instead of leaving a dev-overlay
 * warning that can never be satisfied.
 */
export const instant = false;

export async function generateMetadata(props: PageProps<"/stories/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const article = await articleBySlug(slug);
  if (!article) return {};

  const path = `/stories/${article.slug}`;
  const author = article.author ?? "Redaksi Melodi Alam";

  return {
    title: article.title,
    description: article.excerpt,
    // Without this a preview deployment canonicalises to whatever host served
    // it, which splits the article's signal across two origins.
    alternates: { canonical: path },
    openGraph: {
      title: article.title,
      description: article.excerpt,
      // The image comes from `opengraph-image.tsx` next to this page: a 1200×630
      // card. Pointing at the 4:5 cover here would only hand the timeline a
      // crop of it.
      type: "article",
      authors: [author],
      publishedTime: article.dateISO,
      url: path,
    },
  };
}

export default async function ArticlePage(props: PageProps<"/stories/[slug]">) {
  const { slug } = await props.params;
  const article = await articleBySlug(slug);
  if (!article) notFound();

  const [every, videos, interviews] = await Promise.all([
    latestStories(8),
    allVideos(),
    allInterviews(),
  ]);

  // Photographs before reel covers, whose faces sit too low for a wide crop;
  // within each, the same desk first.
  const rank = (a: (typeof every)[number]) =>
    (a.mediaType === "reel" ? 2 : 0) + (a.category === article.category ? 0 : 1);
  const more = every
    .filter((a) => a.slug !== article.slug)
    .sort((a, b) => rank(a) - rank(b))
    .slice(0, 3);

  // The artist's own session and episode, when the headline names somebody who
  // has been to Samsara. This is what keeps a reader inside one subject.
  const artists = artistNames(videos, interviews);
  const session = videos.find(
    (video) => video.source === "cms" && mentions(article.title, sessionArtist(video)),
  );
  const episode = interviews.find((row) => mentions(article.title, row.artist));

  const url = `${SITE.url}/stories/${article.slug}`;
  const author = article.author ?? "Redaksi Melodi Alam";

  /**
   * A named person is a `Person`; the editorial desk is an `Organization`.
   * Marking a team as a person would be a false claim in the structured data,
   * and marking a person as an organization throws away the E-E-A-T signal the
   * byline exists for.
   */
  const isDesk = /^redaksi\b/i.test(author) || /\btim redaksi\b/i.test(author);
  const authorNode = isDesk
    ? { "@type": "Organization", name: author }
    : { "@type": "Person", name: author };

  const jsonLd = jsonLdScript({
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        "@id": `${url}#article`,
        headline: article.title,
        description: article.excerpt,
        image: [article.image.startsWith("http") ? article.image : `${SITE.url}${article.image}`],
        datePublished: article.dateISO,
        articleSection: CATEGORY_LABELS[article.category],
        author: authorNode,
        publisher: {
          "@type": "Organization",
          name: SITE.name,
          logo: { "@type": "ImageObject", url: `${SITE.url}/icon.png` },
        },
        mainEntityOfPage: { "@type": "WebPage", "@id": url },
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${url}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Beranda", item: SITE.url },
          { "@type": "ListItem", position: 2, name: "Stories", item: `${SITE.url}/stories` },
          { "@type": "ListItem", position: 3, name: article.title, item: url },
        ],
      },
    ],
  });

  const headline = (
    <>
      <h1
        className={`font-display ${
          episode ? "text-[clamp(2.25rem,5vw,4.75rem)]" : "text-[clamp(2.25rem,4vw,4rem)]"
        } leading-[1.03] tracking-[-0.035em] text-balance`}
      >
        <ArtistTitle title={article.title} artists={artists} />
      </h1>
      <p className="mt-5 max-w-[32em] font-serif text-xl leading-[1.45] lg:text-[1.4375rem]">
        {article.excerpt}
      </p>
      <p className="mt-6 font-medium text-white/85">
        Oleh {author}
        {article.date ? (
          <>
            , <time dateTime={article.dateISO}>{article.date}</time>
          </>
        ) : null}
      </p>
    </>
  );

  return (
    <div className="full-bleed">
      <article>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />

        {episode ? (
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
        ) : (
          // Without a wide photograph the cover's top half sits beside the
          // title: stretched across the page it would lose the faces.
          <header className="bg-forest text-white lg:grid lg:grid-cols-2">
            <div className="relative aspect-[3/2] lg:order-2 lg:aspect-auto lg:min-h-[560px]">
              <Image
                src={article.leadImage ?? article.image}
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
        )}

        <div className="page-shell grid gap-x-20 gap-y-10 py-9 lg:grid-cols-[minmax(0,640px)_minmax(0,380px)] lg:justify-between lg:pt-[72px] lg:pb-24">
          <div>
            <ArticleBody rich={article.richBody} paragraphs={article.body} />
            <div className="mt-9 flex flex-wrap gap-x-7 border-t border-rule pt-4 font-bold">
              <CopyLinkButton className="min-h-11 cursor-pointer border-b-2" />
              <a
                href="https://www.instagram.com/melodi.alam/?hl=en"
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-11 items-center border-b-2"
              >
                Diskusi di Instagram
              </a>
            </div>
          </div>
          {/* The original cover, whole, when the opening picture is another one. */}
          {episode ? (
            <div className="relative aspect-[4/5] bg-neutral-200">
              <Image
                src={article.image}
                alt={`Cover cerita: ${article.title}`}
                fill
                sizes="(min-width: 1024px) 380px, 90vw"
                className="object-cover"
              />
            </div>
          ) : null}
        </div>
      </article>

      {session ? (
        <section aria-labelledby="session-title" className="bg-ink text-white">
          <div className="page-shell py-[52px] lg:py-20">
            <SectionHeading id="session-title" title={`${sessionArtist(session)} di Samsara`} />
            <SessionPlayer sessions={[toSession(session)]} showArtist={false} />
          </div>
        </section>
      ) : null}

      {episode ? (
        <section
          aria-labelledby="episode-title"
          className="grid bg-terakota text-white lg:grid-cols-[7fr_5fr]"
        >
          <EpisodePhoto
            id={episode.videoId}
            alt=""
            className="aspect-[2.05] lg:aspect-auto lg:min-h-[400px]"
          />
          <div className="flex flex-col items-start justify-center gap-4 px-[clamp(16px,5vw,72px)] pt-9 pb-11 lg:px-14 lg:py-12">
            <h2
              id="episode-title"
              className="font-display text-[clamp(2rem,3.4vw,3.125rem)] leading-[1.04] font-black tracking-[-0.03em] text-balance"
            >
              {episode.deck ?? episodeTopic(episode.headline, episode.artist)}
            </h2>
            <p className="font-serif text-[1.1875rem]">
              {["Bicara Melodi", episodeLabel(episode.caption)].filter(Boolean).join(", ")}
            </p>
            <WatchLink
              id={episode.videoId}
              title={`${episode.artist} di Bicara Melodi`}
              className="inline-flex min-h-12 items-center bg-ink px-6 font-bold transition-colors hover:bg-forest"
            >
              Simak obrolannya
            </WatchLink>
          </div>
        </section>
      ) : null}

      {more.length > 0 ? (
        <section aria-labelledby="more-title" className="page-shell py-14 lg:pt-[88px] lg:pb-[104px]">
          <SectionHeading id="more-title" title="Baca lagi" href="/stories" linkLabel="Semua cerita" />
          <div className="grid gap-8 lg:grid-cols-[5fr_4fr_3fr]">
            {more.map((a) => (
              <StoryCard
                key={a.slug}
                article={a}
                artists={artists}
                frame="aspect-[16/10] lg:aspect-auto lg:h-[300px]"
                sizes="(min-width: 1024px) 40vw, 90vw"
              />
            ))}
          </div>
        </section>
      ) : null}

      <VideoModal />
    </div>
  );
}

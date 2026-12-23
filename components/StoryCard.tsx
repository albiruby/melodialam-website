import Image from "next/image";
import Link from "next/link";
import { ArtistTitle } from "@/components/ArtistTitle";
import type { SiteArticle } from "@/lib/articles";
import { CATEGORY_LABELS } from "@/lib/content-fallback";

const HEADLINE =
  "font-display text-balance tracking-[-0.02em] decoration-2 underline-offset-4 group-hover:underline";

/** A story with its photograph: the top of the cover, above its lettering. */
export function StoryCard({
  article,
  artists,
  size = "medium",
  frame = "aspect-[3/2]",
  sizes,
  level: Heading = "h3",
  showRubric = false,
  showExcerpt = size === "large",
}: {
  article: SiteArticle;
  artists: string[];
  size?: "large" | "medium";
  frame?: string;
  sizes: string;
  /** The heading level that fits the section the card sits in. */
  level?: "h2" | "h3";
  showRubric?: boolean;
  showExcerpt?: boolean;
}) {
  const large = size === "large";

  return (
    <Link href={`/stories/${article.slug}`} className="group block">
      <div
        className={`relative overflow-hidden bg-neutral-200 ${frame} ${
          large ? "max-lg:-mx-[clamp(16px,5vw,72px)]" : ""
        }`}
      >
        <Image
          src={article.leadImage ?? article.image}
          alt=""
          fill
          sizes={sizes}
          className="object-cover object-top"
        />
      </div>
      <Heading
        className={`${HEADLINE} ${
          large
            ? "mt-5 text-[clamp(1.875rem,3.4vw,3rem)] leading-[1.1]"
            : "mt-4 text-[1.625rem] leading-[1.14]"
        }`}
      >
        <ArtistTitle title={article.title} artists={artists} />
      </Heading>
      {showExcerpt && article.excerpt ? (
        <p className="mt-3 max-w-[34em] font-serif text-[1.1875rem] leading-normal">
          {article.excerpt}
        </p>
      ) : null}
      <StoryMeta article={article} showRubric={showRubric} />
    </Link>
  );
}

/** A headline on its own, between two rules. */
export function StoryHeadline({
  article,
  artists,
}: {
  article: SiteArticle;
  artists: string[];
}) {
  return (
    <Link href={`/stories/${article.slug}`} className="group block border-t border-ink pt-4 pb-5">
      <h3 className={`${HEADLINE} text-[1.3125rem] leading-[1.22]`}>
        <ArtistTitle title={article.title} artists={artists} />
      </h3>
      <StoryMeta article={article} />
    </Link>
  );
}

export function StoryMeta({
  article,
  showRubric = false,
  tone = "dark",
}: {
  article: SiteArticle;
  showRubric?: boolean;
  /** `light` on a coloured band. */
  tone?: "dark" | "light";
}) {
  return (
    <p className={`mt-3 text-sm ${tone === "light" ? "text-white/80" : "text-neutral-600"}`}>
      {showRubric ? `${CATEGORY_LABELS[article.category]}, ` : null}
      <time dateTime={article.dateISO}>{article.dateLabel}</time>
    </p>
  );
}

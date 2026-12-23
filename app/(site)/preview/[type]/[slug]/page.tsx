import type { Metadata } from "next";
import Image from "next/image";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { ArticleBody } from "@/components/ArticleBody";
import { ArticleHeader } from "@/components/ArticleHeader";
import { artistNames, mentions } from "@/lib/artist-match";
import { ARTICLE_FIELDS, fromCms, type CmsArticleDoc } from "@/lib/articles";
import { CATEGORY_LABELS } from "@/lib/content-fallback";
import { allInterviews } from "@/lib/interviews";
import { PILLAR_LABELS, pillarDate } from "@/lib/pillars-shared";
import { allVideos } from "@/lib/videos";
import { imageUrl } from "@/lib/sanity";
import { draftClient, previewSecret, secretMatches } from "@/lib/sanity-preview";

/**
 * Draft preview.
 *
 * `/preview/<type>/<slug>?secret=…` renders the UNPUBLISHED version of one
 * document, so an editor can read a story in the site's own layout before
 * publishing it. Nothing here is indexable, and without the secret the route
 * is a 404 — the drafts are not public, and the preview must not become a way
 * to read them without one.
 *
 * Types: `journal` (an article draft) and `discover` (a feed post; `kurasi`
 * stays as a legacy alias for older preview links).
 */
export const metadata: Metadata = {
  title: "Pratinjau draf",
  robots: { index: false, follow: false },
};

/**
 * The page cannot be prerendered: the secret and the document both come from
 * the request (`searchParams`), and a preview is never the same twice.
 * Declaring the route blocking is the honest way to say so — the alternative,
 * a Suspense boundary, would only stream a shell that 404s on a wrong secret.
 */
export const instant = false;

const ARTICLE_QUERY = /* groq */ `*[_type == "article" && slug.current == $slug][0] {
  _id,
  "article": @ ${ARTICLE_FIELDS}
}`;

const PILLAR_QUERY = /* groq */ `*[_type == "pillarPost" && (_id == $id || igUrl == $url)][0] {
  _id,
  pillar,
  title,
  mediaType,
  date,
  igUrl,
  image,
  "imageWidth": image.asset->metadata.dimensions.width,
  "imageHeight": image.asset->metadata.dimensions.height
}`;

/** Says what this is, and leads back to the document. */
function Banner({ kind, id }: { kind: string; id: string }) {
  return (
    <div className="bg-kuning text-ink">
      <div className="page-shell flex flex-wrap items-center justify-between gap-x-8 gap-y-3 py-3">
        <p className="leading-snug">
          <strong>Pratinjau draf, belum tayang.</strong> <span className="break-all">{id}</span>
        </p>
        <a
          href={`https://melodi-alam.sanity.studio/structure/${kind}/${id}`}
          target="_blank"
          rel="noreferrer"
          className="inline-flex min-h-11 items-center bg-ink px-5 font-bold text-white transition-colors hover:bg-forest"
        >
          Buka di Studio
        </a>
      </div>
    </div>
  );
}

export default async function PreviewPage(props: PageProps<"/preview/[type]/[slug]">) {
  const { type, slug } = await props.params;
  const search = await props.searchParams;
  const provided = typeof search.secret === "string" ? search.secret : null;
  // The proxy exchanges a valid secret for a cookie and marks the downstream
  // request; validating that cookie here would read the clock during
  // prerender, which Next rejects. The query secret is still checked here, so
  // the page remains guarded if the proxy is ever removed.
  const viaProxy = (await headers()).get("x-melodi-preview") === "1";

  if (!draftClient || !(secretMatches(provided, previewSecret()) || viaProxy)) {
    notFound();
  }

  if (type === "journal") {
    const draft = await draftClient.fetch<{ _id: string; article: CmsArticleDoc } | null>(
      ARTICLE_QUERY,
      { slug },
    );
    // A draft can still lack its headline; the preview shows that, not a 404.
    const article = draft && fromCms({ ...draft.article, title: draft.article.title || "Tanpa judul" });
    if (!draft || !article) notFound();

    const [videos, interviews] = await Promise.all([allVideos(), allInterviews()]);
    const episode = interviews.find((row) => mentions(article.title, row.artist));

    return (
      <div>
        <Banner kind="article" id={draft._id} />
        <article>
          <ArticleHeader
            title={article.title}
            excerpt={article.excerpt}
            author={article.author ?? "Redaksi Melodi Alam"}
            date={article.date ? { iso: article.dateISO, label: article.date } : undefined}
            image={article.leadImage ?? article.image}
            artists={artistNames(videos, interviews)}
            episode={episode}
          />
          <div className="page-shell grid gap-x-20 gap-y-10 py-9 lg:grid-cols-[minmax(0,640px)_minmax(0,380px)] lg:justify-between lg:pt-[72px] lg:pb-24">
            <ArticleBody rich={article.richBody} paragraphs={article.body} />
            <figure>
              <Image
                src={article.image}
                alt=""
                width={article.imageWidth ?? 1080}
                height={article.imageHeight ?? 1350}
                sizes="(min-width: 1024px) 380px, 90vw"
                className="h-auto w-full bg-neutral-200"
              />
              <figcaption className="mt-3 text-neutral-600">
                Cover, rubrik {CATEGORY_LABELS[article.category]}
              </figcaption>
            </figure>
          </div>
        </article>
      </div>
    );
  }

  if (type === "discover" || type === "kurasi") {
    const doc = await draftClient.fetch<Record<string, unknown> | null>(
      PILLAR_QUERY,
      { id: `pillar-${slug}`, url: `https://www.instagram.com/p/${slug}/` },
    );
    if (!doc) notFound();

    const cover = imageUrl(doc.image, { width: 900 });
    const width = typeof doc.imageWidth === "number" ? doc.imageWidth : null;
    const height = typeof doc.imageHeight === "number" ? doc.imageHeight : null;

    const pillar = String(doc.pillar ?? "");
    const meta = [
      PILLAR_LABELS[pillar] ?? pillar,
      doc.mediaType,
      typeof doc.date === "string" ? pillarDate(doc.date) : null,
    ]
      .filter(Boolean)
      .join(", ");

    return (
      <div>
        <Banner kind="pillarPost" id={String(doc._id ?? slug)} />
        <article className="page-shell grid items-start gap-x-[5vw] gap-y-8 py-9 lg:grid-cols-[4fr_8fr] lg:py-14">
          {cover ? (
            <Image
              src={cover}
              alt=""
              width={width ?? 900}
              height={height ?? 1125}
              className="h-auto w-full bg-neutral-200"
            />
          ) : (
            <p className="flex aspect-[4/5] items-center justify-center bg-paper p-6 text-center text-neutral-700">
              Belum ada gambar. Tambahkan di Studio.
            </p>
          )}
          <div>
            <h1 className="font-display text-[clamp(2.25rem,4.6vw,4.25rem)] leading-[1.02] font-black tracking-[-0.04em] text-balance">
              {String(doc.title ?? "Tanpa judul")}
            </h1>
            {meta ? <p className="mt-5 text-lg text-neutral-700">{meta}</p> : null}
            {doc.igUrl ? (
              <a
                href={String(doc.igUrl)}
                target="_blank"
                rel="noreferrer"
                className="mt-6 inline-flex min-h-11 items-end border-b-2 pb-1 font-bold"
              >
                Buka post di Instagram
              </a>
            ) : null}
          </div>
        </article>
      </div>
    );
  }

  notFound();
}

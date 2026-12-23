import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { notFound } from "next/navigation";
import sharp from "sharp";
import { artistNames, titleParts, type TitlePart } from "@/lib/artist-match";
import { allArticles, articleBySlug } from "@/lib/articles";
import { allInterviews } from "@/lib/interviews";
import { allVideos } from "@/lib/videos";

/**
 * The social card for an article: the opening of the article page, at
 * 1200×630. The cover itself is a 4:5 Instagram post that every timeline would
 * crop through its lettering, so only its top half is used, beside the title.
 */
export const alt = "Melodi Alam";
export const size = { width: 1200, height: 630 };
export const contentType = "image/jpeg";

/** Known articles are drawn at build time. */
export async function generateStaticParams() {
  const articles = await allArticles();
  return articles.map((article) => ({ slug: article.slug }));
}

const file = (path: string) => readFile(join(process.cwd(), path));

/** The headline as words, because the renderer cannot wrap inside mixed weights. */
function toWords(parts: TitlePart[]): TitlePart[][] {
  const words: TitlePart[][] = [[]];
  for (const part of parts) {
    part.text.split(/\s+/).forEach((text, index) => {
      if (index > 0) words.push([]);
      if (text) words[words.length - 1].push({ ...part, text });
    });
  }
  return words.filter((word) => word.length > 0);
}

/** The cover as a data URI. A card without its picture beats a failed one. */
async function coverData(url: string | undefined): Promise<string | null> {
  if (!url?.startsWith("https://cdn.sanity.io/")) return null;
  try {
    const source = new URL(url);
    source.searchParams.set("w", "1020");
    source.searchParams.set("h", "1260");
    // The renderer reads JPEG and PNG, not WebP.
    source.searchParams.delete("auto");
    source.searchParams.set("fm", "jpg");
    const response = await fetch(source, { signal: AbortSignal.timeout(8000) });
    if (!response.ok) return null;
    return `data:image/jpeg;base64,${Buffer.from(await response.arrayBuffer()).toString("base64")}`;
  } catch {
    return null;
  }
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = await articleBySlug(slug);

  // A slug that is not an article gets a real 404, not a generic card: the
  // image route must not render (and cache) a card for an unlimited supply of
  // invented slugs.
  if (!article) notFound();

  const [videos, interviews, cover, medium, black, lockup] = await Promise.all([
    allVideos(),
    allInterviews(),
    coverData(article.leadImage),
    file("assets/fonts/RedHatDisplay-Medium.ttf"),
    file("assets/fonts/RedHatDisplay-Black.ttf"),
    file("public/brand/melodi-alam-lockup-white.png"),
  ]);

  const words = toWords(titleParts(article.title, artistNames(videos, interviews)));
  const length = article.title.length;
  const fontSize = length > 110 ? 46 : length > 80 ? 52 : length > 50 ? 60 : 72;

  const card = new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: "#1b3b2b",
          color: "#ffffff",
          fontFamily: "Red Hat Display",
        }}
      >
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: "56px 52px 56px 60px",
          }}
        >
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              fontSize,
              fontWeight: 500,
              lineHeight: 1.08,
              letterSpacing: "-0.03em",
            }}
          >
            {words.map((word, index) => (
              <div key={index} style={{ display: "flex", marginRight: "0.24em" }}>
                {word.map((part, i) => (
                  <span key={i} style={{ fontWeight: part.name ? 900 : 500 }}>
                    {part.text}
                  </span>
                ))}
              </div>
            ))}
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`data:image/png;base64,${lockup.toString("base64")}`}
            alt=""
            width={330}
            height={46}
          />
        </div>
        {cover ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={cover} alt="" width={510} height={630} style={{ objectFit: "cover" }} />
        ) : null}
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Red Hat Display", data: medium, weight: 500 },
        { name: "Red Hat Display", data: black, weight: 900 },
      ],
    },
  );

  // WhatsApp drops a preview picture above roughly 600 KB, which a PNG of a
  // photograph easily is.
  const jpeg = await sharp(Buffer.from(await card.arrayBuffer())).jpeg({ quality: 84 }).toBuffer();
  return new Response(new Uint8Array(jpeg), {
    headers: { "Content-Type": contentType, "Cache-Control": "public, max-age=3600, s-maxage=86400" },
  });
}

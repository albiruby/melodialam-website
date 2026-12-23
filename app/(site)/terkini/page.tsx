import Image from "next/image";
import Link from "next/link";
import { EpisodePhoto } from "@/components/EpisodePhoto";
import { SectionHeading } from "@/components/SectionHeading";
import { VideoModal } from "@/components/VideoModal";
import { WatchLink } from "@/components/WatchLink";
import { YoutubeThumb } from "@/components/YoutubeThumb";
import { allArticles } from "@/lib/articles";
import { allInterviews } from "@/lib/interviews";
import { pageMetadata } from "@/lib/page-metadata";
import { dateTexts, selectTerkini, terkiniPicks, type TerkiniItem } from "@/lib/terkini";
import { allVideos } from "@/lib/videos";

export const metadata = pageMetadata({
  title: "Terkini",
  description: "Yang baru dan pilihan redaksi Melodi Alam: cerita, sesi live, dan obrolan.",
  path: "/terkini",
  image: "/og-stories.png",
});

const KIND = { cerita: "Baca", sesi: "Tonton", episode: "Simak" } as const;

/** One link for the whole item: a story opens its page, the rest open the player. */
function ItemLink({
  item,
  className,
  children,
}: {
  item: TerkiniItem;
  className: string;
  children: React.ReactNode;
}) {
  return item.kind === "cerita" ? (
    <Link href={`/stories/${item.id}`} className={className}>
      {children}
    </Link>
  ) : (
    <WatchLink id={item.id} title={item.title} className={className}>
      {children}
    </WatchLink>
  );
}

function Picture({ item, lead = false }: { item: TerkiniItem; lead?: boolean }) {
  if (item.kind === "episode") {
    return (
      <EpisodePhoto
        id={item.id}
        alt=""
        priority={lead}
        className={lead ? "aspect-[2.2]" : "aspect-video"}
      />
    );
  }
  if (item.kind === "sesi") {
    return (
      <span className="block aspect-video overflow-hidden bg-neutral-200">
        <YoutubeThumb
          id={item.id}
          className="h-full w-full object-cover"
          sizes={lead ? "(min-width: 1024px) 50vw, 100vw" : "200px"}
        />
      </span>
    );
  }
  if (!item.image) return null;
  return (
    <span
      className={`relative block overflow-hidden bg-neutral-200 ${
        !lead ? "aspect-video" : item.image.portrait ? "aspect-[4/5]" : "aspect-[3/2]"
      }`}
    >
      <Image
        src={item.image.src}
        alt=""
        fill
        preload={lead}
        fetchPriority={lead ? "high" : "auto"}
        sizes={lead ? "(min-width: 1024px) 50vw, 100vw" : "200px"}
        className="object-cover object-[50%_12%]"
      />
    </span>
  );
}

/** Terkini: one story that pulls you in, five more to scan, then what is new. */
export default async function TerkiniPage() {
  const [picks, articles, videos, interviews] = await Promise.all([
    terkiniPicks(),
    allArticles(),
    allVideos(),
    allInterviews(),
  ]);
  const { lead, list, latest, picked } = selectTerkini({ picks, articles, videos, interviews });

  const labels = await dateTexts(
    [lead, ...list, ...latest].flatMap((item) => (item?.date ? [item.date] : [])),
  );
  const meta = (item: TerkiniItem) =>
    [KIND[item.kind], item.date ? labels[item.date] : null].filter(Boolean).join(", ");

  return (
    <div className="full-bleed">
      <section className="page-shell pt-[clamp(1.75rem,4.5svh,3rem)] pb-14 lg:pb-20">
        <h1 className="border-b-4 border-ink pb-3 font-display text-2xl font-black lg:text-3xl">
          Terkini
        </h1>
        {lead ? (
          <ItemLink
            item={lead}
            className="group grid items-start gap-x-[4vw] gap-y-5 pt-6 lg:grid-cols-2 lg:grid-rows-[auto_1fr] lg:pt-[min(2.5rem,4svh)]"
          >
            <h2 className="font-display text-[clamp(2.5rem,min(4.6vw,9svh),4.5rem)] leading-[1.02] font-black tracking-[-0.035em] text-balance decoration-4 underline-offset-8 group-hover:underline">
              {lead.title}
            </h2>
            <div
              className={`lg:col-start-2 lg:row-span-2 lg:row-start-1 ${
                lead.image?.portrait ? "max-w-md lg:max-w-[min(28rem,54svh)]" : ""
              }`}
            >
              <Picture item={lead} lead />
            </div>
            <div className="lg:col-start-1">
              <p className="max-w-[26em] font-serif text-[1.3125rem] leading-[1.4] lg:text-[clamp(1.25rem,3.2svh,1.625rem)]">
                {lead.hook}
              </p>
              <p className="mt-4 text-neutral-600">{meta(lead)}</p>
            </div>
          </ItemLink>
        ) : null}
      </section>

      {list.length > 0 ? (
        <section aria-labelledby="pilihan-title" className="bg-paper py-14 lg:py-20">
          <div className="page-shell">
            <SectionHeading
              id="pilihan-title"
              title={picked ? "Pilihan redaksi" : "Jangan sampai kelewat"}
            />
            <ol className="border-b border-ink">
              {list.map((item, index) => (
                <li key={item.key} className="border-t border-ink">
                  <ItemLink
                    item={item}
                    className="group grid grid-cols-[2.5rem_1fr] items-start gap-x-4 gap-y-3 py-5 sm:grid-cols-[4rem_1fr_200px] sm:gap-x-6 lg:py-7"
                  >
                    <span aria-hidden className="font-display text-4xl font-black lg:text-6xl">
                      {index + 1}
                    </span>
                    <span>
                      <span className="block font-display text-[1.375rem] leading-[1.14] font-extrabold tracking-[-0.02em] decoration-2 underline-offset-4 group-hover:underline lg:text-[2rem]">
                        {item.title}
                      </span>
                      <span className="mt-2 line-clamp-2 block max-w-[46em] text-lg leading-snug">
                        {item.hook}
                      </span>
                      <span className="mt-1.5 block text-sm text-neutral-600">{meta(item)}</span>
                    </span>
                    <span className="block max-sm:col-start-2 max-sm:max-w-[160px]">
                      <Picture item={item} />
                    </span>
                  </ItemLink>
                </li>
              ))}
            </ol>
          </div>
        </section>
      ) : null}

      {latest.length > 0 ? (
        <section aria-labelledby="baru-title" className="page-shell py-14 lg:py-20">
          <SectionHeading id="baru-title" title="Baru masuk" />
          <ul className="border-b border-rule">
            {latest.map((item) => (
              <li key={item.key} className="border-t border-rule">
                <ItemLink
                  item={item}
                  className="group grid gap-x-6 gap-y-1 py-4 lg:grid-cols-[16rem_1fr]"
                >
                  <span className="text-neutral-600">{meta(item)}</span>
                  <span className="font-display text-xl leading-tight font-bold decoration-2 underline-offset-4 group-hover:underline">
                    {item.title}
                  </span>
                </ItemLink>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <VideoModal />
    </div>
  );
}

import { SectionHeading } from "@/components/SectionHeading";
import { SHORTS } from "@/lib/shorts";

/** Vertical clips in their own shape, on a rail that scrolls sideways. */
export function ShortsRail() {
  return (
    <section aria-labelledby="shorts-title" className="bg-paper py-[52px] lg:py-20">
      <div className="page-shell">
        <SectionHeading
          id="shorts-title"
          title="Shorts"
          href="https://www.youtube.com/@melodialam/shorts"
          linkLabel="Buka di YouTube"
        />
      </div>
      <ul
        tabIndex={0}
        aria-label="Daftar Shorts, geser ke samping"
        className="grid snap-x scroll-px-[max(clamp(16px,5vw,72px),calc((100vw-1296px)/2))] auto-cols-[46vw] grid-flow-col gap-3 overflow-x-auto px-[max(clamp(16px,5vw,72px),calc((100vw-1296px)/2))] pb-4 [scrollbar-width:thin] sm:auto-cols-[clamp(190px,17.4vw,250px)] sm:gap-4"
      >
        {SHORTS.map((short) => (
          <li key={short.id} className="snap-start">
            <a
              href={`https://www.youtube.com/shorts/${short.id}`}
              target="_blank"
              rel="noreferrer"
              className="group block"
            >
              {/* A plain <img> for the same reason as YoutubeThumb: the poster
                  can change on YouTube and must not sit in the optimiser. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`https://i.ytimg.com/vi/${short.id}/oardefault.jpg`}
                alt=""
                width={1080}
                height={1920}
                loading="lazy"
                decoding="async"
                className="aspect-[9/16] w-full bg-neutral-800 object-cover"
              />
              <span className="mt-3 block font-display text-[17px] leading-[1.3] font-bold decoration-2 underline-offset-4 group-hover:underline">
                {short.title}
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

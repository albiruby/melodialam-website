import Image from "next/image";
import { SectionHeading } from "@/components/SectionHeading";
import type { PillarPost } from "@/lib/pillars-shared";

/**
 * Discover as a wall of covers.
 *
 * Every cover already has its headline set into the artwork, so the title is not
 * printed again. It is the image's alt text and the link's name.
 */
export function DiscoverWall({ posts }: { posts: PillarPost[] }) {
  return (
    <section aria-labelledby="discover-title" className="page-shell py-14 lg:py-24">
      <SectionHeading
        id="discover-title"
        title="Discover"
        href="/discover"
        linkLabel="Jelajahi semua"
      />
      <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-5">
        {posts.map((post, index) => (
          <li key={post.id} className={index >= 6 ? "max-lg:hidden" : ""}>
            <a
              href={post.igUrl}
              target="_blank"
              rel="noreferrer"
              className="relative block aspect-[4/5] bg-neutral-200 outline-offset-0 outline-forest hover:outline-4"
            >
              <Image
                src={post.image!}
                alt={post.title}
                fill
                sizes="(min-width: 1440px) 309px, (min-width: 1024px) 22vw, 45vw"
                className="object-cover"
              />
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

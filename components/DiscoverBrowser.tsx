"use client";

import Image from "next/image";
import { useMemo, useSyncExternalStore } from "react";
import {
  PILLAR_LABELS,
  type PillarPost,
} from "@/lib/pillars-shared";

/**
 * Discover: the Instagram feed, sorted by the shape it was made in.
 *
 * Seven Studio pillars are shown as four groups so a section with two or three
 * posts does not get a page-sized heading of its own. Feed covers hang as a 4:5
 * wall; reels run as a rail of full 9:16 frames, and open into a grid when the
 * reader asks for that group or searches. Search and the group index write to
 * the URL, so a filtered view can be shared and survives a reload.
 */

const URL_EVENT = "melodi:discover-url";

interface PillarGroup {
  key: string;
  label: string;
  pillars: string[];
  /** `clip` groups hold vertical reels, `cover` groups hold feed covers. */
  format: "cover" | "clip";
  tone: string;
}

/**
 * Display groups. The Studio keeps the seven pillars for editorial precision;
 * this is only how they are bundled on the page.
 */
const GROUPS: PillarGroup[] = [
  {
    key: "fakta-trivia",
    label: "Fakta & Trivia",
    pillars: ["fakta-musik", "trivia"],
    format: "cover",
    tone: "bg-white",
  },
  {
    key: "lirik-kutipan",
    label: "Lirik & Kutipan",
    pillars: ["lirik", "kutipan"],
    format: "cover",
    tone: "bg-paper",
  },
  {
    key: "rekomendasi-ulas",
    label: "Rekomendasi & Ulas",
    pillars: ["rekomendasi", "ulas-melodi"],
    format: "clip",
    tone: "bg-ink text-white",
  },
  {
    key: "clipper",
    label: "Clipper",
    pillars: ["clipper"],
    format: "clip",
    tone: "bg-white",
  },
];

const GROUP_KEYS = new Set(GROUPS.map((group) => group.key));
const GROUPED_PILLARS = new Set(GROUPS.flatMap((group) => group.pillars));

/** A shared `?pillar=lirik` link still lands on the group that owns it. */
function resolveGroup(value: string): string {
  if (value === "all") return "all";
  if (GROUP_KEYS.has(value)) return value;
  const owner = GROUPS.find((group) => group.pillars.includes(value));
  return owner?.key ?? "all";
}

function subscribe(callback: () => void) {
  window.addEventListener("popstate", callback);
  window.addEventListener(URL_EVENT, callback);
  return () => {
    window.removeEventListener("popstate", callback);
    window.removeEventListener(URL_EVENT, callback);
  };
}

const getSearch = () => window.location.search;
const getServerSearch = () => "";

export function DiscoverBrowser({ posts }: { posts: PillarPost[] }) {
  const search = useSyncExternalStore(subscribe, getSearch, getServerSearch);
  const params = useMemo(() => new URLSearchParams(search), [search]);

  const query = params.get("q") ?? "";
  const requested = params.get("pillar") ?? "all";
  const activeGroup = resolveGroup(requested);

  const setUrl = (nextQuery: string, nextGroup: string) => {
    const next = new URLSearchParams();
    const trimmed = nextQuery.trim();
    if (trimmed) next.set("q", trimmed);
    if (nextGroup !== "all") next.set("pillar", nextGroup);
    const qs = next.toString();
    window.history.replaceState(
      null,
      "",
      `${window.location.pathname}${qs ? `?${qs}` : ""}`,
    );
    window.dispatchEvent(new Event(URL_EVENT));
  };

  const q = query.trim().toLowerCase();

  const matched = useMemo(
    () =>
      posts
        .filter((post) => {
          const active = GROUPS.find((group) => group.key === activeGroup);
          if (active && !active.pillars.includes(post.pillar)) return false;
          if (!q) return true;
          const pillarLabel = PILLAR_LABELS[post.pillar] ?? post.pillar;
          const groupLabel =
            GROUPS.find((group) => group.pillars.includes(post.pillar))?.label ?? "";
          return (
            post.title.toLowerCase().includes(q) ||
            pillarLabel.toLowerCase().includes(q) ||
            groupLabel.toLowerCase().includes(q)
          );
        })
        .sort((a, b) => (b.date ?? "").localeCompare(a.date ?? "")),
    [posts, q, activeGroup],
  );

  /**
   * Sections keep the editorial group order. A post with a pillar the site
   * does not know yet still gets a home in a final "Lainnya" group rather than
   * disappearing from the page.
   */
  const groups = useMemo(() => {
    const known = GROUPS.map((group) => ({
      ...group,
      posts: matched.filter((post) => group.pillars.includes(post.pillar)),
    })).filter((group) => group.posts.length > 0);

    const other = matched.filter((post) => !GROUPED_PILLARS.has(post.pillar));
    if (other.length > 0) {
      known.push({
        key: "lainnya",
        label: "Lainnya",
        pillars: [],
        format: "cover",
        tone: "bg-paper",
        posts: other,
      });
    }

    return known;
  }, [matched]);

  const chips = [
    { key: "all", label: "Semua", count: posts.length },
    ...GROUPS.map((group) => ({
      key: group.key,
      label: group.label,
      count: posts.filter((post) => group.pillars.includes(post.pillar)).length,
    })),
  ].filter((chip) => chip.key === "all" || chip.count > 0);

  return (
    <>
      <header className="bg-kuning text-ink">
        <div className="page-shell pt-[clamp(1.75rem,4.5svh,3rem)] pb-3 lg:pb-4">
          <div className="grid items-end gap-x-[5vw] gap-y-7 lg:grid-cols-[7fr_5fr]">
            <h1 className="-ml-[0.04em] font-display text-[clamp(4.25rem,min(12vw,18svh),11rem)] leading-[0.84] font-black tracking-[-0.05em]">
              Discover
            </h1>
            <div>
              <label htmlFor="discover-search" className="font-bold">
                Cari di {posts.length} post dari feed @melodi.alam
              </label>
              <input
                id="discover-search"
                type="search"
                value={query}
                onChange={(event) => setUrl(event.target.value, activeGroup)}
                placeholder="Judul, artis, atau kategori"
                className="mt-2 min-h-12 w-full border-b-2 border-ink bg-transparent font-display text-2xl font-bold outline-none placeholder:font-medium placeholder:text-ink/70 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
              />
            </div>
          </div>

          <nav
            aria-label="Filter kategori"
            className="no-scrollbar mt-6 flex gap-x-6 overflow-x-auto max-sm:-mx-4 max-sm:px-4 sm:flex-wrap lg:mt-6"
          >
            {chips.map((chip) => (
              <button
                key={chip.key}
                type="button"
                onClick={() => setUrl(query, chip.key)}
                aria-pressed={activeGroup === chip.key}
                className={`min-h-11 shrink-0 cursor-pointer border-b-[3px] font-bold whitespace-nowrap focus-visible:outline-ink ${
                  activeGroup === chip.key
                    ? "border-ink"
                    : "border-transparent hover:border-ink/40"
                }`}
              >
                {chip.label} ({chip.count})
              </button>
            ))}
          </nav>
        </div>
      </header>

      {groups.length > 0 ? (
        groups.map((group, groupIndex) => {
          const isolated = activeGroup === group.key;
          const rail = group.format === "clip" && !isolated && !q;
          return (
            <section
              key={group.key}
              aria-labelledby={`pillar-${group.key}`}
              className={`py-14 lg:py-20 lg:first-of-type:pt-14 ${group.tone}`}
            >
              <div className="page-shell mb-6 flex items-end justify-between gap-6 lg:mb-8">
                <h2
                  id={`pillar-${group.key}`}
                  className="font-display text-[clamp(2.125rem,4.4vw,3.75rem)] leading-none font-black tracking-[-0.03em] text-balance"
                >
                  {group.label}
                </h2>
                <button
                  type="button"
                  onClick={() => setUrl(query, isolated ? "all" : group.key)}
                  aria-label={
                    isolated ? "Tampilkan semua grup" : `Tampilkan hanya ${group.label}`
                  }
                  className="flex min-h-11 shrink-0 cursor-pointer items-end border-b-2 pb-1 font-bold focus-visible:outline-current"
                >
                  {isolated ? "Semua grup" : "Lihat semua"}
                </button>
              </div>

              {rail ? (
                <ul
                  tabIndex={0}
                  aria-label={`${group.label}, geser ke samping`}
                  className="rail focus-visible:outline-current"
                >
                  {group.posts.map((post) => (
                    <li key={post.id} className="snap-start">
                      <ClipTile post={post} />
                    </li>
                  ))}
                </ul>
              ) : group.format === "clip" ? (
                <ul className="page-shell grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-4 lg:grid-cols-6 lg:gap-x-4">
                  {group.posts.map((post) => (
                    <li key={post.id}>
                      <ClipTile post={post} />
                    </li>
                  ))}
                </ul>
              ) : (
                <ul className="page-shell grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5 lg:gap-4">
                  {group.posts.map((post, index) => (
                    <li
                      key={post.id}
                      // The newest post hangs large, once the wall is wide enough
                      // and has enough posts to close around it.
                      className={
                        index === 0 && group.posts.length >= 7
                          ? "lg:col-span-2 lg:row-span-2"
                          : ""
                      }
                    >
                      <CoverTile
                        post={post}
                        eager={groupIndex === 0 && index < 4}
                        large={index === 0 && group.posts.length >= 7}
                      />
                    </li>
                  ))}
                </ul>
              )}
            </section>
          );
        })
      ) : (
        <p className="page-shell py-20 font-serif text-xl">
          Belum ada post yang cocok. Coba kata kunci lain atau pilih “Semua”.
        </p>
      )}
    </>
  );
}

/**
 * A feed cover. Its headline is already set into the artwork, so the title is
 * the image's alt text instead of a second line of the same words.
 */
function CoverTile({
  post,
  eager,
  large,
}: {
  post: PillarPost;
  eager: boolean;
  large: boolean;
}) {
  const { imageWidth: width, imageHeight: height } = post;
  // A square cover sets its headline from edge to edge; 4:5 would cut it.
  const square = Boolean(width && height && Math.abs(width / height - 1) < 0.08);

  return (
    <a
      href={post.igUrl}
      target="_blank"
      rel="noreferrer"
      className="relative block aspect-[4/5] bg-ink outline-offset-0 outline-forest hover:outline-4 focus-visible:outline-4"
    >
      {post.image ? (
        <Image
          src={post.image}
          alt={post.title}
          fill
          loading={eager ? "eager" : "lazy"}
          fetchPriority={eager ? "high" : "auto"}
          sizes={
            large
              ? "(min-width: 1440px) 510px, (min-width: 1024px) 36vw, (min-width: 640px) 30vw, 45vw"
              : "(min-width: 1440px) 247px, (min-width: 1024px) 17vw, (min-width: 640px) 30vw, 45vw"
          }
          className={square ? "object-contain" : "object-cover"}
        />
      ) : (
        <span className="absolute inset-0 flex items-end p-4 font-display text-lg font-bold text-white">
          {post.title}
        </span>
      )}
    </a>
  );
}

/** A reel, whole. The words on its cover are for a phone, so the title repeats. */
function ClipTile({ post }: { post: PillarPost }) {
  return (
    <a href={post.igUrl} target="_blank" rel="noreferrer" className="group block">
      <span className="relative block aspect-[9/16] overflow-hidden bg-neutral-800">
        {post.image ? (
          <Image
            src={post.image}
            alt=""
            fill
            sizes="(min-width: 1440px) 250px, (min-width: 640px) 24vw, 46vw"
            className="object-cover"
          />
        ) : null}
      </span>
      <span className="mt-3 block font-display text-[17px] leading-[1.3] font-bold decoration-2 underline-offset-4 group-hover:underline">
        {post.title}
      </span>
      {post.dateLabel ? <span className="mt-1 block text-sm opacity-75">{post.dateLabel}</span> : null}
    </a>
  );
}

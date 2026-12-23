import { describe, expect, it } from "vitest";
import type { SiteArticle } from "./articles";
import { selectHomeContent, type HomeInput } from "./home";
import type { SiteInterview } from "./interviews";
import type { PillarPost } from "./pillars-shared";
import type { SiteVideo } from "./videos";

function article(slug: string, dateISO = "2026-10-01"): SiteArticle {
  return {
    slug,
    title: `Judul ${slug}`,
    category: "Fakta Musik",
    date: "1 Oktober 2026",
    dateISO,
    excerpt: "Ringkasan.",
    dateLabel: "1 Oktober 2026",
    image: `/photos/${slug}.webp`,
    body: ["Isi."],
    source: "cms",
    mediaType: "foto",
  };
}

function video(
  id: string,
  source: "cms" | "catalogue" = "cms",
  featuring: string[] = [],
): SiteVideo {
  return {
    id,
    title: `Sesi ${id}`,
    duration: "10:00",
    seconds: 600,
    views: "1K",
    uploaded: "hari ini",
    featuring,
    venue: "Samsara Bogor",
    url: `https://www.youtube.com/watch?v=${id}`,
    source,
  };
}

function post(
  id: string,
  {
    image = "/photos/post.webp",
    mediaType = "foto",
    date = "2026-10-01",
  }: {
    image?: string | null;
    mediaType?: "foto" | "reel";
    date?: string;
  } = {},
): PillarPost {
  return {
    id,
    pillar: "fakta-musik",
    title: `Post ${id}`,
    mediaType,
    date,
    dateLabel: "1 Okt 2026",
    igUrl: `https://www.instagram.com/p/${id}/`,
    image,
    imageWidth: 1080,
    imageHeight: 1350,
  };
}

function interview(slug: string): SiteInterview {
  return {
    slug,
    artist: `Artis ${slug}`,
    headline: "Judul obrolan",
    videoId: `vid-${slug}`,
    caption: "Bicara Melodi",
    source: "static",
  };
}

const input = (part: Partial<HomeInput>): HomeInput => ({
  stories: [],
  videos: [],
  interviews: [],
  discover: [],
  ...part,
});

const titled = (slug: string, title: string): SiteArticle => ({ ...article(slug), title });

describe("selectHomeContent", () => {
  const trio = input({
    stories: [article("a"), titled("float", "Bedah EP Terbaru Float"), article("b")],
    videos: [video("v1", "cms", ["Artis a"]), { ...video("v2"), title: "Float - Surrender" }],
    interviews: [interview("a"), { ...interview("float"), artist: "Float" }],
  });

  it("gives the cover to an artist with a story, a session and an episode", () => {
    const { cover } = selectHomeContent(trio);
    expect(cover?.artist).toBe("Float");
    expect(cover?.story.slug).toBe("float");
    expect(cover?.session?.id).toBe("v2");
    expect(cover?.episode?.slug).toBe("float");
  });

  it("does not repeat the cover package further down", () => {
    const content = selectHomeContent(trio);
    expect(content.lead?.slug).toBe("a");
    expect(content.side?.slug).toBe("b");
    expect(content.sessions.map((item) => item.id)).toEqual(["v1"]);
    expect(content.episodes.map((item) => item.slug)).toEqual(["a"]);
  });

  it("follows the Studio order when two artists qualify", () => {
    const content = selectHomeContent({
      ...trio,
      stories: [titled("endah", "Dua Dekade Endah N Rhesa"), ...trio.stories],
      videos: [{ ...video("v3"), title: "Endah N Rhesa - Liburan Indie" }, ...trio.videos],
      interviews: [...trio.interviews, { ...interview("endah"), artist: "Endah N Rhesa" }],
    });
    expect(content.cover?.artist).toBe("Float");
  });

  it("falls back to the newest story when nobody has all three", () => {
    const content = selectHomeContent(input({ stories: [article("a"), article("b")] }));
    expect(content.cover).toMatchObject({ artist: null, session: null, episode: null });
    expect(content.cover?.story.slug).toBe("a");
    expect(content.lead?.slug).toBe("b");
  });

  it("caps every list", () => {
    const many = Array.from({ length: 12 }, (_, i) => `x${i}`);
    const content = selectHomeContent(
      input({
        stories: many.map((slug) => article(slug)),
        videos: many.map((id) => video(id)),
        interviews: many.map(interview),
        discover: many.map((id) => post(id)),
      }),
    );
    expect(content.headlines.map((item) => item.slug)).toEqual(["x3", "x4", "x5"]);
    expect(content.sessions).toHaveLength(5);
    expect(content.episodes).toHaveLength(4);
    expect(content.discover).toHaveLength(8);
  });

  it("uses the catalogue only when the CMS has no session", () => {
    const mixed = [video("archive", "catalogue"), video("cms")];
    expect(selectHomeContent(input({ videos: mixed })).sessions.map((v) => v.id)).toEqual(["cms"]);
    expect(
      selectHomeContent(input({ videos: [mixed[0]] })).sessions.map((v) => v.id),
    ).toEqual(["archive"]);
  });

  it("keeps whole feed covers in the editor's order", () => {
    const content = selectHomeContent(
      input({
        discover: [
          post("old", { date: "2026-09-01" }),
          post("reel", { mediaType: "reel" }),
          post("no-image", { image: null }),
          { ...post("wide"), imageWidth: 1920, imageHeight: 1080 },
          post("new", { date: "2026-10-05" }),
        ],
      }),
    );
    expect(content.discover.map((item) => item.id)).toEqual(["old", "new"]);
  });

  it("returns empty slots when the pool is empty", () => {
    expect(selectHomeContent(input({}))).toEqual({
      cover: null,
      lead: null,
      side: null,
      headlines: [],
      sessions: [],
      episodes: [],
      discover: [],
    });
  });
});

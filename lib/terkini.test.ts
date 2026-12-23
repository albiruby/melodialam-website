import { describe, expect, it } from "vitest";
import type { SiteArticle } from "./articles";
import type { SiteInterview } from "./interviews";
import { selectTerkini } from "./terkini";
import type { SiteVideo } from "./videos";

const article = (slug: string, date: string, mediaType: "foto" | "reel" = "foto") =>
  ({ slug, title: slug, excerpt: `ringkasan ${slug}`, dateISO: date, image: "/a.jpg", mediaType }) as SiteArticle;

const video = (id: string, date: string, source: "cms" | "catalogue" = "cms") =>
  ({ id, title: `${id} - Satu Live At Melodi Samsara`, venue: "Melodi Samsara", source, publishedAt: date }) as SiteVideo;

const episode = (videoId: string) =>
  ({ videoId, artist: videoId, headline: "TOPIK", caption: "bicara melodi ep.1" }) as SiteInterview;

const content = {
  articles: [article("reel-baru", "2026-10-14", "reel"), article("foto", "2026-10-12")],
  videos: [video("s1", "2026-11-28"), video("arsip", "2026-12-01", "catalogue")],
  interviews: [episode("e1")],
};

describe("selectTerkini", () => {
  it("opens on the newest photo story and takes turns between rubrics", () => {
    const { lead, list, picked } = selectTerkini({ picks: [], ...content });
    expect(picked).toBe(false);
    expect(lead?.id).toBe("foto");
    expect(list.map((item) => item.id)).toEqual(["reel-baru", "s1", "e1"]);
  });

  it("follows the editor's order and hook line", () => {
    const { lead, list, latest, picked } = selectTerkini({
      picks: [
        { type: "video", id: "s1", hook: "Dengar ini" },
        { type: "article", id: "reel-baru" },
        { type: "article", id: "sudah-dihapus" },
      ],
      ...content,
    });
    expect(picked).toBe(true);
    expect(lead).toMatchObject({ id: "s1", hook: "Dengar ini" });
    expect(list.map((item) => item.id)).toEqual(["reel-baru"]);
    // Dated items only, and nothing that is already above.
    expect(latest.map((item) => item.id)).toEqual(["foto"]);
  });
});

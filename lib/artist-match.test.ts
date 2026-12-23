import { describe, expect, it } from "vitest";
import {
  episodeLabel,
  episodeTopic,
  mentions,
  nameWidth,
  sessionArtist,
  sessionSongs,
  titleParts,
} from "./artist-match";

describe("mentions", () => {
  it("matches whole names only, in the artist's own spelling", () => {
    expect(mentions('Bedah EP Terbaru Float "Constant Changes"', "Float")).toBe(true);
    expect(mentions("Floating di udara", "Float")).toBe(false);
    expect(mentions("Lima film. Dan musiknya", "FILM.")).toBe(false);
    expect(mentions("Sesi FILM. di Samsara", "FILM.")).toBe(true);
    expect(mentions("Apa saja", "")).toBe(false);
  });
});

describe("sessions", () => {
  it("reads the artist and the setlist from the title", () => {
    const video = {
      title: "Float - Dimabuk Cahaya, 3 Hari Untuk Selamanya, Surrender Live At Melodi Samsara",
      featuring: ["FLOAT"],
    };
    expect(sessionArtist(video)).toBe("Float");
    expect(sessionSongs(video.title)).toEqual([
      "Dimabuk Cahaya",
      "3 Hari Untuk Selamanya",
      "Surrender",
    ]);
  });

  it("keeps a song whose title has commas in one piece", () => {
    expect(
      sessionSongs("Topi Jerami - Lihat, Dengar, Ulangi, Pagi Live At Melodi Samsara"),
    ).toEqual(["Lihat, Dengar, Ulangi", "Pagi"]);
  });

  it("falls back to featuring when the title has no dash", () => {
    expect(sessionArtist({ title: "Sesi malam", featuring: ["Nuh"] })).toBe("Nuh");
    expect(sessionSongs("Sesi malam")).toEqual([]);
  });
});

describe("episodes", () => {
  it("reads the number and drops a repeated artist name", () => {
    expect(episodeLabel("bicara melodi ep.37")).toBe("Ep. 37");
    expect(episodeLabel("profile and talk")).toBeNull();
    expect(episodeTopic("SHROOM EATER: BAND STONER BOGOR", "Shroom Eater")).toBe(
      "BAND STONER BOGOR",
    );
    expect(episodeTopic("DARI BAND ROCK", "Endah N Rhesa")).toBe("DARI BAND ROCK");
  });
});

describe("titleParts", () => {
  it("marks known names and keeps the headline intact", () => {
    const title = "Dua Dekade Endah N Rhesa: Merawat Konsistensi";
    const parts = titleParts(title, ["Endah N Rhesa"]);
    expect(parts.map((part) => part.text).join("")).toBe(title);
    expect(parts.filter((part) => part.name).map((part) => part.text)).toEqual(["Endah N Rhesa"]);
  });

  it("returns one plain part when no name is known", () => {
    expect(titleParts("Lima lagu hujan")).toEqual([{ text: "Lima lagu hujan", name: false }]);
  });
});

describe("nameWidth", () => {
  it("grows with the longest line, not with the whole name", () => {
    expect(nameWidth("Float")).toBeLessThan(nameWidth("Mighfar Suganda"));
    expect(nameWidth("Mighfar Suganda")).toBeLessThan(nameWidth("MighfarSuganda"));
  });
});

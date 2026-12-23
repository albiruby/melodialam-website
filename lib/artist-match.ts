/**
 * Joins a story, a live session and a podcast episode that are about the same
 * artist, using only what the CMS already stores.
 *
 * There is no artist field on an article, so the link is the name in its title.
 * The match is case-sensitive and whole-word on purpose: "Float" must not match
 * "floating", and "FILM." must not match every headline about a film.
 *
 * Pure functions, so the rules can be tested without Sanity or a browser.
 */

const escape = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const nameSource = (name: string) => `(?<![\\p{L}\\p{N}])${escape(name)}(?![\\p{L}\\p{N}])`;

export function mentions(title: string, artist: string): boolean {
  return Boolean(artist) && new RegExp(nameSource(artist), "u").test(title);
}

/** Case-insensitive identity: the CMS writes both "ENDAH N RHESA" and "Endah N Rhesa". */
export function sameArtist(a: string, b: string): boolean {
  return a.trim().toLowerCase() === b.trim().toLowerCase();
}

/** Songs whose own title has commas in it. */
const SONGS_WITH_COMMAS = ["Lihat, Dengar, Ulangi"];

/**
 * Session titles follow "Artist - Song, Song Live At Melodi Samsara". The part
 * before the dash is written the way the artist writes it, so it wins over
 * `featuring`, which is sometimes in capitals.
 */
export function sessionArtist(video: { title: string; featuring: string[] }): string {
  const [name, rest] = video.title.split(" - ", 2);
  return rest ? name.trim() : (video.featuring[0] ?? video.title);
}

export function sessionSongs(title: string): string[] {
  let rest = title.split(" - ").slice(1).join(" - ").replace(/\s*live at melodi samsara\s*$/i, "");
  // Shield the commas that belong to one song before splitting on the others.
  for (const song of SONGS_WITH_COMMAS) rest = rest.replace(song, song.replaceAll(",", "\u0000"));
  return rest
    .split(/,\s*/)
    .map((song) => song.replaceAll("\u0000", ",").trim())
    .filter(Boolean);
}

/** "bicara melodi ep.37" -> "Ep. 37"; null when the caption has no number. */
export function episodeLabel(caption: string): string | null {
  const match = caption.match(/\bep\.?\s*(\d+)/i);
  return match ? `Ep. ${match[1]}` : null;
}

/** Drops a leading "ARTIST: " when the artist's name is already set above it. */
export function episodeTopic(headline: string, artist: string): string {
  const prefix = `${artist}:`.toLowerCase();
  return headline.toLowerCase().startsWith(prefix)
    ? headline.slice(prefix.length).trim()
    : headline;
}

/**
 * Artists who appear in headlines but have no session or episode of their own.
 * Names from the sessions and the episodes are added at render time.
 */
const HEADLINE_NAMES = [
  "AMI Awards 2026",
  "Arctic Monkeys",
  "Avenged Sevenfold",
  "Baladagehel",
  "DeadSquad",
  "Dongker",
  "Iwan Fals",
  "Jason Ranti",
  "Morfem",
  "My Chemical Romance",
  "Sheila On 7",
  "Simple Plan",
  "Starrducc",
  "Tulus",
  "WSATCC",
];

export interface TitlePart {
  text: string;
  name: boolean;
}

/** Splits a headline so the artist names can carry the heavy weight. */
export function titleParts(title: string, artists: string[] = []): TitlePart[] {
  const names = [...new Set([...HEADLINE_NAMES, ...artists])]
    .filter(Boolean)
    .sort((a, b) => b.length - a.length);
  const pattern = new RegExp(`(${names.map(nameSource).join("|")})`, "gu");

  return title
    .split(pattern)
    .filter(Boolean)
    .map((text) => ({ text, name: names.includes(text) }));
}

/* Rough advance widths of Red Hat Display Black, in em. */
const NARROW = /[ijlIft.,:'! ]/;
const WIDE = /[mwMW]/;
const CAPITAL = /[A-Z0-9&]/;

function lineWidth(line: string): number {
  return [...line].reduce((sum, char) => {
    const advance = NARROW.test(char)
      ? 0.33
      : WIDE.test(char)
        ? 0.9
        : CAPITAL.test(char)
          ? 0.68
          : 0.59;
    return sum + advance - 0.045;
  }, 0);
}

/**
 * Width in em of an artist's name set on at most two lines, whichever break is
 * tighter. The cover divides the space it has by this number, so "Float" and
 * "Mighfar Suganda" both fill it and neither overflows.
 */
export function nameWidth(name: string): number {
  const words = name.trim().split(/\s+/);
  let best = lineWidth(words.join(" "));
  for (let i = 1; i < words.length; i++) {
    best = Math.min(
      best,
      Math.max(lineWidth(words.slice(0, i).join(" ")), lineWidth(words.slice(i).join(" "))),
    );
  }
  return Math.round(best * 100) / 100;
}

/** Every artist with a session or an episode, for `titleParts`. */
export function artistNames(
  videos: { title: string; featuring: string[]; source: string }[],
  interviews: { artist: string }[],
): string[] {
  return [
    ...new Set([
      ...videos.filter((video) => video.source === "cms").map(sessionArtist),
      ...interviews.map((row) => row.artist),
    ]),
  ];
}

/**
 * Season and episode number as the YouTube title writes them:
 * "... | Bicara Melodi S2 | EP59". The Studio caption only has the number, and
 * only for some episodes.
 */
export function episodeCode(title: string): { season: number | null; episode: number | null } {
  const season = title.match(/\bS(\d+)\b/);
  const episode = title.match(/\bEP\.?\s*(\d+)/i);
  return {
    season: season ? Number(season[1]) : null,
    episode: episode ? Number(episode[1]) : null,
  };
}

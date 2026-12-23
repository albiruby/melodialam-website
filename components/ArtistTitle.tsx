import { titleParts } from "@/lib/artist-match";

/**
 * A headline in which the artist carries the weight and the sentence does not.
 * Readers scan for names, so the names are what the eye lands on.
 */
export function ArtistTitle({ title, artists }: { title: string; artists: string[] }) {
  return titleParts(title, artists).map((part, index) =>
    part.name ? (
      <b key={index} className="font-black">
        {part.text}
      </b>
    ) : (
      part.text
    ),
  );
}

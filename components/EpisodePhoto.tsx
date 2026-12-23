import { YoutubeThumb } from "./YoutubeThumb";

/**
 * Episodes whose lettering starts higher than the template's. The crop zooms in
 * so it ends above the words.
 */
const HIGH_LETTERING = new Set(["iqfqKFS2sQc"]);

/**
 * The photograph inside a Bicara Melodi thumbnail, without its lettering.
 *
 * Every thumbnail in the series uses one template: logos across the top 13%,
 * the programme and guest wordmarks from about 63% down, and clean photograph in
 * between. The picture is drawn at twice the height of its frame and pulled up,
 * so only that middle band shows. Works for any frame up to 3.55:1, and a new
 * episode needs no hand-made crop.
 */
export function EpisodePhoto({
  id,
  alt,
  className = "",
  priority = false,
}: {
  id: string;
  alt: string;
  /** Must set the frame's size: an aspect ratio or a height. */
  className?: string;
  priority?: boolean;
}) {
  return (
    <div className={`relative overflow-hidden bg-neutral-800 ${className}`.trim()}>
      <YoutubeThumb
        id={id}
        alt={alt}
        fullFrame
        priority={priority}
        className={`absolute inset-x-0 w-full max-w-none object-cover ${
          HIGH_LETTERING.has(id)
            ? "-top-[45%] h-[290%] object-[60%_50%]"
            : "-top-[27%] h-[200%] object-[35%_50%]"
        }`}
      />
    </div>
  );
}

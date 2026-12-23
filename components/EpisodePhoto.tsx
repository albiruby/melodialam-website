import { YoutubeThumb } from "./YoutubeThumb";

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
        className="absolute inset-x-0 -top-[27%] h-[200%] w-full max-w-none object-cover object-[35%_50%]"
      />
    </div>
  );
}

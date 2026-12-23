"use client";

import { useEffect, useRef, useState } from "react";
import { YoutubeThumb } from "./YoutubeThumb";

export interface Session {
  id: string;
  artist: string;
  songs: string[];
  duration: string;
}

/**
 * One big screen, and the other sessions under it.
 *
 * The iframe is only created on a click, so the page loads no YouTube script
 * until somebody wants to watch. Choosing another session swaps it into the same
 * screen and returns the previous one to the row.
 */
export function SessionPlayer({
  sessions,
  showArtist = true,
  layout = "row",
}: {
  sessions: Session[];
  /** Off when the heading above already names the artist. */
  showArtist?: boolean;
  /** `row`: four names under the screen. `library`: larger cards with their songs. */
  layout?: "row" | "library";
}) {
  const library = layout === "library";
  const [activeId, setActiveId] = useState(sessions[0]?.id);
  const [playing, setPlaying] = useState(false);
  const screen = useRef<HTMLDivElement>(null);

  // Next hides a page you leave instead of unmounting it, and a hidden iframe
  // keeps playing. Effects are cleaned up on hide, so stop the video there.
  useEffect(() => () => setPlaying(false), []);

  const active = sessions.find((session) => session.id === activeId);
  if (!active) return null;
  // On its own page the player sits right under the h1.
  const Name = library ? "h2" : "h3";
  const others = sessions.filter((session) => session.id !== active.id);

  const play = (id: string) => {
    setActiveId(id);
    setPlaying(true);
    // The button that was pressed is about to disappear; keep focus nearby.
    screen.current?.focus({ preventScroll: true });
    screen.current?.scrollIntoView({ block: "center" });
  };

  return (
    <>
      <div
        ref={screen}
        tabIndex={-1}
        role="group"
        aria-label={`Sesi ${active.artist}`}
        className="relative aspect-video bg-black outline-none max-lg:-mx-[clamp(16px,5vw,72px)]"
      >
        {playing ? (
          <iframe
            key={active.id}
            className="absolute inset-0 h-full w-full"
            src={`https://www.youtube-nocookie.com/embed/${active.id}?autoplay=1`}
            title={`${active.artist}, live at Melodi Samsara`}
            allow="autoplay; encrypted-media; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <button
            type="button"
            onClick={() => play(active.id)}
            aria-label={`Putar sesi ${active.artist}, ${active.duration}`}
            className="group absolute inset-0 h-full w-full cursor-pointer focus-visible:outline-kuning"
          >
            <YoutubeThumb
              id={active.id}
              className="h-full w-full object-cover"
              sizes="(min-width: 1440px) 1296px, 100vw"
            />
            <span className="absolute right-0 bottom-0 flex h-14 items-center gap-3 bg-kuning px-5 font-display text-lg font-extrabold text-ink transition-colors group-hover:bg-white lg:h-[72px] lg:px-7 lg:text-xl">
              <svg viewBox="0 0 15 18" aria-hidden className="h-[18px] w-[15px] fill-current">
                <path d="M0 0v18l15-9z" />
              </svg>
              Putar {active.duration}
            </span>
          </button>
        )}
      </div>

      <div className="grid items-start gap-4 pt-6 lg:grid-cols-[7fr_5fr] lg:gap-8">
        <div>
          {showArtist ? (
            <Name className="mb-3 font-display text-[clamp(2.25rem,5vw,4.5rem)] font-black leading-[0.95] tracking-[-0.04em]">
              {active.artist}
            </Name>
          ) : null}
          <p className="text-white/75">Live at Melodi Samsara, {active.duration}</p>
        </div>
        {active.songs.length > 0 ? (
          <ol className="font-display text-xl leading-tight font-medium">
            {active.songs.map((song, index) => (
              <li key={song} className="flex gap-4 border-b border-white/25 py-2.5">
                <span aria-hidden className="w-[1.2em] text-kuning tabular-nums">
                  {index + 1}
                </span>
                {song}
              </li>
            ))}
          </ol>
        ) : null}
      </div>

      {others.length > 0 ? (
        <ul
          className={
            library
              ? "mt-12 grid grid-cols-2 gap-x-3.5 gap-y-8 border-t border-white/25 pt-8 lg:mt-16 lg:grid-cols-3 lg:gap-x-6 lg:gap-y-12 lg:pt-12"
              : "mt-8 grid grid-cols-2 gap-x-3.5 gap-y-6 lg:mt-12 lg:grid-cols-4 lg:gap-5"
          }
        >
          {others.map((session) => (
            <li key={session.id} id={library ? session.id : undefined}>
              <button
                type="button"
                onClick={() => play(session.id)}
                aria-label={`Putar sesi ${session.artist}, ${session.duration}`}
                className="group block w-full cursor-pointer text-left focus-visible:outline-kuning"
              >
                <YoutubeThumb
                  id={session.id}
                  className="aspect-video w-full object-cover"
                  sizes={library ? "(min-width: 1024px) 420px, 45vw" : "(min-width: 1024px) 310px, 45vw"}
                />
                <span
                  className={`mt-3 block font-display leading-tight font-extrabold decoration-2 underline-offset-4 group-hover:underline ${
                    library ? "text-xl tracking-[-0.02em] lg:text-[1.75rem]" : "text-lg lg:text-xl"
                  }`}
                >
                  {session.artist}
                </span>
                {library && session.songs.length > 0 ? (
                  <span className="mt-1.5 block leading-snug text-white/85">
                    {session.songs.join(", ")}
                  </span>
                ) : null}
                <span className="mt-1 block text-sm text-white/75">{session.duration}</span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </>
  );
}

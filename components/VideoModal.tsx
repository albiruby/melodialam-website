"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Stand-in for the original YouTube-iframe overlay. Rendered once and shared
 * by every page that needs a "watch" affordance.
 *
 * Mount it with <VideoModal /> and open it imperatively through
 * window.dispatchEvent(new CustomEvent("melodi:watch", { detail: { id, title } })).
 *
 * Accessibility contract, since this is a dialog: focus moves into the panel on
 * open and returns to whatever opened it on close, Tab cycles inside the panel
 * instead of escaping to the page behind, the page behind cannot scroll, and
 * Escape closes.
 */
export function VideoModal() {
  const [state, setState] = useState<{ id: string; title: string } | null>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const panel = useRef<HTMLDivElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const opener = useRef<HTMLElement | null>(null);

  const close = useCallback(() => {
    setState(null);
    // Give the exit transition time to finish before the iframe unmounts.
    closeTimer.current = setTimeout(() => setState(null), 350);
  }, []);

  const open = useCallback((event: Event) => {
    const detail = (event as CustomEvent<{ id: string; title: string }>).detail;
    if (!detail?.id) return;
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setState({ id: detail.id, title: detail.title ?? "Melodi Alam" });
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("melodi:watch", open);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("melodi:watch", open);
      window.removeEventListener("keydown", onKey);
      if (closeTimer.current) clearTimeout(closeTimer.current);
      // Next hides a page you leave instead of unmounting it; without this the
      // video would keep playing behind the next page.
      setState(null);
    };
  }, [open, close]);

  /**
   * Remember the opener, lock the page behind, move focus in; undo all three
   * when the dialog goes away. The horizontal padding compensates for the
   * scrollbar that locking removes, so the layout does not jump.
   */
  useEffect(() => {
    if (!state) return;

    opener.current = document.activeElement as HTMLElement | null;
    const { overflow, paddingRight } = document.body.style;
    const scrollbar = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = "hidden";
    if (scrollbar > 0) document.body.style.paddingRight = `${scrollbar}px`;

    closeButton.current?.focus();

    return () => {
      document.body.style.overflow = overflow;
      document.body.style.paddingRight = paddingRight;
      opener.current?.focus?.();
    };
  }, [state]);

  /** Keep Tab inside the panel. */
  const onPanelKeyDown = (event: React.KeyboardEvent) => {
    if (event.key !== "Tab") return;

    const root = panel.current;
    if (!root) return;

    const focusable = Array.from(
      root.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), iframe, [tabindex]:not([tabindex="-1"])',
      ),
    ).filter((el) => el.offsetParent !== null || el.tagName === "IFRAME");

    if (focusable.length === 0) return;

    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const active = document.activeElement;

    if (event.shiftKey && active === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  };

  if (!state) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="video-modal-title"
      className="modal-backdrop is-open fixed inset-0 z-50 m-0 flex items-center justify-center overscroll-contain bg-black/85 p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div
        ref={panel}
        onKeyDown={onPanelKeyDown}
        className="modal-panel flex max-h-[calc(100dvh-2rem)] w-full max-w-4xl flex-col bg-ink text-white"
      >
        <div className="flex shrink-0 items-center justify-between gap-4 px-4 py-2">
          <div className="flex min-w-0 items-center gap-2">
            <h2
              id="video-modal-title"
              className="truncate font-display text-lg font-extrabold"
            >
              {state.title}
            </h2>
          </div>
          <button
            ref={closeButton}
            type="button"
            onClick={close}
            className="min-h-11 shrink-0 cursor-pointer font-bold underline decoration-2 underline-offset-4 focus-visible:outline-kuning"
          >
            Tutup
          </button>
        </div>

        {/* A capped 16:9 stage: it takes its height from the panel width, but
            never taller than what the viewport leaves between header and
            footer — so the player always has height and the panel never
            spills past the screen. */}
        <div className="relative aspect-video max-h-[calc(100dvh-10rem)] w-full shrink-0 bg-black">
          <iframe
            key={state.id}
            className="absolute inset-0 h-full w-full"
            src={`https://www.youtube-nocookie.com/embed/${state.id}?autoplay=1`}
            title={state.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>

        <div className="flex shrink-0 flex-wrap items-center justify-between gap-x-6 px-4 py-2 text-sm">
          <span className="text-white/75">Kanal YouTube @melodialam</span>
          <a
            href={`https://www.youtube.com/watch?v=${state.id}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-11 items-center font-bold underline decoration-2 underline-offset-4 focus-visible:outline-kuning"
          >
            Buka di YouTube
          </a>
        </div>
      </div>
    </div>
  );
}

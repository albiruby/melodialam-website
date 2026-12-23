"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

/**
 * First-visit welcome card.
 *
 * A native <dialog> gives the focus trap, Escape handling and top-layer
 * stacking without a focus-trap library. It opens once per browser (the key is
 * versioned, so a future campaign can show it again), never on preview or
 * submit pages, and leaves the page behind it scroll-locked while open.
 */

const STORAGE_KEY = "melodi-welcome-2026-10";
const OPEN_DELAY_MS = 1200;

export function WelcomeModal() {
  const pathname = usePathname();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (pathname.startsWith("/preview") || pathname.startsWith("/submit")) return;

    let dismissed = false;
    try {
      dismissed = window.localStorage.getItem(STORAGE_KEY) === "1";
    } catch {
      // Storage can be unavailable in private modes; showing once is fine.
    }
    if (dismissed) return;

    const timer = window.setTimeout(() => setOpen(true), OPEN_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [pathname]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
      // Start on the card itself, so its name is read out and no button looks pressed.
      dialog.focus();
      document.body.style.overflow = "hidden";
    }
    if (!open && dialog.open) {
      dialog.close();
      document.body.style.overflow = "";
    }

    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const close = useCallback(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, "1");
    } catch {
      // If storage is blocked, the modal may return on the next page; the
      // close button still works for this visit.
    }
    setOpen(false);
  }, []);

  return (
    <>
      {open ? (
        <div
          aria-hidden="true"
          onClick={close}
          className="welcome-backdrop motion-reduce:animate-none fixed inset-0 z-[90] bg-ink/85"
        />
      ) : null}
      <dialog
        ref={dialogRef}
        tabIndex={-1}
        aria-labelledby="welcome-title"
        aria-describedby="welcome-copy"
        className="welcome-dialog outline-none open:welcome-card motion-reduce:animate-none m-auto max-h-[90vh] w-[calc(100%-2rem)] max-w-[1040px] overflow-y-auto border-0 bg-kuning p-0 text-ink"
        onCancel={(event) => {
          event.preventDefault();
          close();
        }}
        onClick={(event) => {
          if (event.target === dialogRef.current) close();
        }}
      >
        {open ? (
          <div className="grid md:grid-cols-[5fr_7fr]">
            <div className="relative aspect-[2] md:aspect-auto md:min-h-[540px]">
              <Image
                src="/welcome/ambience.webp"
                alt="Ruang dengar Samsara di Bogor"
                fill
                sizes="(min-width: 768px) 440px, 100vw"
                className="object-cover"
              />
            </div>
            <div className="flex flex-col items-start justify-between gap-7 px-5 pt-3 pb-6 sm:px-8 md:gap-10 md:pt-5 md:pb-9 lg:px-10">
              <button
                type="button"
                onClick={close}
                className="-mr-1 min-h-11 cursor-pointer self-end px-1 font-bold underline decoration-2 underline-offset-4 focus-visible:outline-ink"
              >
                Tutup
              </button>
              <div>
                <h2
                  id="welcome-title"
                  className="font-display text-[clamp(2.75rem,6vw,4.75rem)] leading-[0.92] font-black tracking-[-0.045em]"
                >
                  Musik, cerita, dan panggung.
                </h2>
                <p id="welcome-copy" className="mt-4 max-w-[26em] font-serif text-xl leading-[1.45]">
                  Jelajahi jurnalisme musik, sesi intim Samsara, dan suara baru dari Indonesia.
                </p>
                <Link
                  href="/discover"
                  onClick={close}
                  className="mt-6 inline-flex min-h-12 items-center bg-ink px-6 font-bold text-white transition-colors hover:bg-forest focus-visible:outline-ink"
                >
                  Jelajahi
                </Link>
              </div>
              <div className="flex flex-wrap items-center gap-x-7 gap-y-3">
                <Image
                  src="/welcome/melodi-alam.png"
                  alt="Melodi Alam"
                  width={2021}
                  height={285}
                  className="h-6 w-auto"
                />
                <Image
                  src="/welcome/samsara.webp"
                  alt="Samsara"
                  width={2954}
                  height={804}
                  className="h-8 w-auto"
                />
              </div>
            </div>
          </div>
        ) : null}
      </dialog>
    </>
  );
}

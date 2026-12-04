"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { PRIMARY_NAV, SUBMIT_NAV } from "@/lib/site";
import { MelodiAlamLockup } from "./MelodiAlamLockup";
import { SubmitLink } from "./SubmitLink";
import { InstagramIcon, TiktokIcon, YoutubeIcon } from "./BrandIcons";
import { ArrowUpRightIcon, CloseIcon, MenuIcon, SectionIcon } from "./NavIcons";

/**
 * The site chrome.
 *
 * Desktop is the full-width navbar: the lockup on the left, the five desks and
 * Submit on the right. It sits in the document flow, so it scrolls away with
 * the page and never covers the story. Below 1280px the same desks move to a
 * fixed bottom bar, and the full taxonomy lives in the drawer.
 */

/** Pages that do not deserve a primary slot, but belong in the drawer. */
const SECONDARY_NAV = [
  { href: "/tentang", label: "Tentang & Kontak" },
  { href: "/privasi", label: "Privasi" },
  { href: "/ketentuan", label: "Ketentuan" },
];

/** Shorter labels for the five 78px slots on a 390px phone. */
const BOTTOM_LABELS: Record<string, string> = {
  "/bicara-melodi": "Bicara",
  "/videos": "Samsara",
};

const CHANNELS = [
  {
    href: "https://www.instagram.com/melodi.alam/?hl=en",
    label: "Instagram Melodi Alam",
    Icon: InstagramIcon,
  },
  {
    href: "https://www.youtube.com/@melodialam/videos",
    label: "YouTube Melodi Alam",
    Icon: YoutubeIcon,
  },
  {
    href: "https://www.tiktok.com/@melodi.alam",
    label: "TikTok Melodi Alam",
    Icon: TiktokIcon,
  },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const previousPath = useRef(pathname);

  // A same-tab navigation from inside the drawer closes it without an effect
  // that fires on the first render. Browser back/forward is covered too.
  useEffect(() => {
    if (previousPath.current === pathname) return;
    previousPath.current = pathname;
    setDrawerOpen(false);
  }, [pathname]);

  // The drawer is a mobile pattern. Resizing to desktop leaves no trigger, so
  // close it rather than leave the body scroll-locked behind an invisible panel.
  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1280px)");
    const closeOnDesktop = () => {
      if (desktop.matches) setDrawerOpen(false);
    };
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, []);

  // While open: focus moves into the panel, Tab cycles inside it, Escape closes,
  // the page behind cannot scroll, and focus returns to the trigger on close.
  useEffect(() => {
    if (!drawerOpen) return;

    const panel = panelRef.current;
    const trigger = triggerRef.current;
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    const focusable = () =>
      panel
        ? Array.from(
            panel.querySelectorAll<HTMLElement>(
              'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
            ),
          ).filter((element) => element.getClientRects().length > 0)
        : [];

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setDrawerOpen(false);
        return;
      }
      if (event.key !== "Tab") return;

      const items = focusable();
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      (previousFocus ?? trigger)?.focus();
    };
  }, [drawerOpen]);

  const closeDrawer = () => setDrawerOpen(false);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <>
      {/* Desktop: a full-width navbar in the document flow, exactly like the
          first version. It scrolls away with the page, so it never covers the
          story. Below 1280px the same header becomes the sticky mobile bar. */}
      <header className="sticky top-0 z-40 border-b border-rule bg-paper/95 backdrop-blur-md xl:static xl:bg-white xl:backdrop-blur-none">
        {/* Mobile: the compact masthead plus the drawer trigger. */}
        <div className="mx-auto flex max-w-[1360px] items-center justify-between gap-4 px-4 py-3 sm:px-8 xl:hidden">
          <Link href="/" data-header-logo="mobile" className="group inline-flex items-center">
            <MelodiAlamLockup
              width={300}
              sizes="(min-width: 1024px) 300px, (min-width: 640px) 240px, 200px"
              className="h-auto w-[200px] transition-[width,scale] duration-300 ease-out motion-reduce:transition-none group-hover:scale-[1.02] sm:w-[240px] lg:w-[300px]"
              eager
            />
          </Link>

          <button
            ref={triggerRef}
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-expanded={drawerOpen}
            aria-controls="site-menu"
            aria-label="Buka menu"
            className="flex h-11 w-11 shrink-0 items-center justify-center border border-ink text-ink transition-colors duration-300 hover:bg-ink hover:text-white"
          >
            <MenuIcon className="h-5 w-5" />
          </button>
        </div>

        {/* Desktop: lockup left, desks and Submit right, one 80px row. */}
        <div className="mx-auto hidden h-20 max-w-[1360px] items-center justify-between px-4 sm:px-8 xl:flex">
          <Link href="/" data-header-logo="desktop" className="group inline-flex items-center">
            <MelodiAlamLockup
              width={300}
              sizes="300px"
              className="h-auto w-[300px] transition-[width,scale] duration-300 ease-out motion-reduce:transition-none group-hover:scale-[1.02]"
              eager
            />
          </Link>

          <div className="flex items-center gap-8">
            <nav
              aria-label="Navigasi utama"
              className="flex items-center gap-8 text-[13px] font-semibold uppercase tracking-wider"
            >
              {PRIMARY_NAV.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className={`nav-link-anim transition-colors hover:text-forest ${
                    isActive(item.href) ? "text-forest" : ""
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
            <SubmitLink />
          </div>
        </div>
      </header>

      {/* Drawer: opened from the mobile masthead. */}
      <div
        className={`fixed inset-0 z-[80] xl:hidden ${drawerOpen ? "" : "pointer-events-none"}`}
        aria-hidden={!drawerOpen}
      >
        <button
          type="button"
          tabIndex={-1}
          aria-label="Tutup menu"
          onClick={closeDrawer}
          className={`absolute inset-0 bg-ink/65 transition-opacity duration-300 ${
            drawerOpen ? "opacity-100" : "opacity-0"
          }`}
        />
        <div
          ref={panelRef}
          id="site-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Menu utama"
          aria-hidden={!drawerOpen}
          inert={!drawerOpen}
          className={`absolute inset-y-0 left-0 flex w-full flex-col bg-ink text-paper shadow-[24px_0_60px_rgba(0,0,0,0.35)] transition-transform duration-300 ease-out sm:w-[380px] ${
            drawerOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="flex items-center justify-between border-b border-white/20 px-5 py-4">
            <span className="font-sans text-[10px] font-bold uppercase tracking-[0.24em] text-white/50">
              Menu
            </span>
            <button
              ref={closeRef}
              type="button"
              onClick={closeDrawer}
              aria-label="Tutup menu"
              className="flex h-10 w-10 items-center justify-center border border-white/30 text-paper transition-colors hover:bg-paper hover:text-ink"
            >
              <CloseIcon className="h-4 w-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-6">
            <nav aria-label="Semua bagian">
              {PRIMARY_NAV.map((item, index) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={closeDrawer}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className="group flex items-center justify-between gap-3 border-b border-white/15 py-4"
                >
                  <span className="flex min-w-0 items-baseline gap-3">
                    <span className="font-sans text-[10px] tabular-nums text-white/40">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span
                      className={`font-display text-[clamp(1.6rem,6vw,2.1rem)] font-black uppercase leading-none tracking-[-0.02em] transition-colors ${
                        isActive(item.href) ? "text-white" : "text-white/85 group-hover:text-white"
                      }`}
                    >
                      {item.label}
                    </span>
                  </span>
                  <ArrowUpRightIcon className="h-4 w-4 shrink-0 text-white/30 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white" />
                </Link>
              ))}
            </nav>

            <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-3 font-sans text-[11px] font-bold uppercase tracking-wider text-white/60">
              {SECONDARY_NAV.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={closeDrawer}
                  className="transition-colors hover:text-white"
                >
                  {item.label}
                </Link>
              ))}
            </div>

            <Link
              href={SUBMIT_NAV.href}
              onClick={closeDrawer}
              className="mt-6 flex items-center justify-between bg-paper px-4 py-3 font-sans text-xs font-bold uppercase tracking-[0.16em] text-ink transition-colors hover:bg-white"
            >
              {SUBMIT_NAV.label}
              <ArrowUpRightIcon className="h-4 w-4" />
            </Link>

            <div className="mt-8 flex items-center gap-2">
              {CHANNELS.map(({ href, label, Icon }) => (
                <a
                  key={href}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={label}
                  className="flex h-10 w-10 items-center justify-center border border-white/25 text-paper transition-colors hover:bg-paper hover:text-ink"
                >
                  <Icon className="h-5 w-5" />
                </a>
              ))}
            </div>
          </div>

          <div className="border-t border-white/15 px-5 py-4 font-sans text-[10px] uppercase tracking-[0.18em] text-white/35">
            Melodi Alam — A living ecosystem of melody
          </div>
        </div>
      </div>

      {/* Mobile quick access: five desks, one tap, always reachable. */}
      <nav
        aria-label="Navigasi cepat"
        aria-hidden={drawerOpen}
        inert={drawerOpen}
        className={`fixed inset-x-0 bottom-0 z-40 border-t border-white/15 bg-ink pb-[env(safe-area-inset-bottom)] text-paper transition-opacity duration-300 xl:hidden ${
          drawerOpen ? "pointer-events-none opacity-0" : "opacity-100"
        }`}
      >
        <ul className="grid grid-cols-5">
          {PRIMARY_NAV.map((item) => {
            const active = isActive(item.href);
            return (
              <li key={item.href} className="min-w-0">
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`flex min-h-14 flex-col items-center justify-center gap-1 border-t-2 px-0.5 py-2 font-sans text-[9.5px] font-bold uppercase tracking-[0.06em] transition-colors ${
                    active
                      ? "border-paper text-white"
                      : "border-transparent text-white/50 hover:text-white"
                  }`}
                >
                  <SectionIcon href={item.href} className="h-5 w-5" />
                  <span className="w-full truncate text-center">
                    {BOTTOM_LABELS[item.href] ?? item.label}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}

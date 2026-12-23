"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { PRIMARY_NAV, SUBMIT_NAV } from "@/lib/site";
import { MelodiAlamLockup } from "./MelodiAlamLockup";

/**
 * The site chrome: one sticky bar, and five desks.
 *
 * From 1024px the desks sit in the bar. Below that they move to a fixed bar at
 * the bottom, within thumb reach, and the top keeps the lockup and Submit.
 * There is no drawer: everything else lives in the footer.
 */
export function SiteHeader() {
  const pathname = usePathname();
  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <>
      <header
        data-site-header
        className="sticky top-0 z-40 border-b border-rule bg-white"
      >
        <div className="page-shell flex h-[60px] items-center justify-between gap-4 lg:h-[72px]">
          <Link href="/" className="flex min-h-11 items-center" aria-label="Melodi Alam, beranda">
            <MelodiAlamLockup
              width={228}
              sizes="(min-width: 1024px) 228px, 180px"
              className="h-auto w-[180px] lg:w-[228px]"
              eager
              alt=""
            />
          </Link>

          <div className="flex items-center gap-9">
            <nav aria-label="Navigasi utama" className="hidden items-center gap-9 lg:flex">
              {PRIMARY_NAV.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className="border-b-[3px] border-transparent py-3 font-bold transition-colors hover:border-forest aria-[current]:border-forest"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
            <Link
              href={SUBMIT_NAV.href}
              className="flex min-h-11 items-center whitespace-nowrap bg-ink px-3.5 text-[15px] font-bold text-white transition-colors hover:bg-forest lg:min-h-12 lg:px-6 lg:text-base"
            >
              {SUBMIT_NAV.label}
            </Link>
          </div>
        </div>
      </header>

      <nav
        aria-label="Navigasi cepat"
        className="fixed inset-x-0 bottom-0 z-40 bg-ink pb-[env(safe-area-inset-bottom)] text-white lg:hidden"
      >
        <ul className="grid grid-cols-5">
          {PRIMARY_NAV.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={isActive(item.href) ? "page" : undefined}
                className="flex h-[60px] items-center justify-center border-t-4 border-transparent pb-1 text-sm font-bold min-[360px]:text-[15px] sm:text-base aria-[current]:border-kuning"
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}

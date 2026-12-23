import { Red_Hat_Display, Red_Hat_Text, Source_Serif_4 } from "next/font/google";
import type { Metadata } from "next";
import "./globals.css";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { getSiteSettings } from "@/lib/site-settings";
import NotFound from "./(site)/not-found";

/**
 * The 404 for a URL that matches no route at all.
 *
 * Next's `global-not-found` is a full document of its own — the root layout is
 * not applied — so the fonts, header and footer are rendered here.
 * `app/not-found.tsx` still handles `notFound()` thrown inside a matched route.
 */

const redHatText = Red_Hat_Text({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-red-hat-text",
  display: "swap",
});
const redHatDisplay = Red_Hat_Display({
  subsets: ["latin"],
  variable: "--font-red-hat",
  display: "swap",
});

const sourceSerif = Source_Serif_4({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-source-serif",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Halaman tidak ditemukan — Melodi Alam",
  description: "Halaman yang kamu cari sudah pindah atau tidak pernah ada di arsip Melodi Alam.",
  robots: { index: false, follow: false },
};

export default async function GlobalNotFound() {
  const settings = await getSiteSettings();

  return (
    <html
      lang="id"
      data-scroll-behavior="smooth"
      className={`${redHatText.variable} ${redHatDisplay.variable} ${sourceSerif.variable}`}
    >
      <body className="antialiased">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:border-2 focus:border-ink focus:bg-white focus:px-4 focus:py-2 focus:font-sans focus:text-xs focus:font-bold focus:uppercase focus:tracking-wider focus:text-ink"
        >
          Lompat ke konten utama
        </a>
        <SiteHeader />
        <main
          id="main"
          tabIndex={-1}
          className="page-shell space-y-20 pt-10 pb-24"
        >
          <NotFound />
        </main>
        <SiteFooter settings={settings} />
        <div
          aria-hidden
          className="h-[calc(3.75rem+env(safe-area-inset-bottom))] bg-ink lg:hidden"
        />
      </body>
    </html>
  );
}

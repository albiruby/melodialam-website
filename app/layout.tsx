import { Red_Hat_Display, Red_Hat_Text, Source_Serif_4 } from "next/font/google";
import type { Metadata, Viewport } from "next";
import "./globals.css";
import { ScrollProgress } from "@/components/ScrollProgress";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { MotionRoot } from "@/components/motion/MotionRoot";
import { WelcomeModal } from "@/components/WelcomeModal";
import { SiteAnalytics } from "@/components/SiteAnalytics";
import { EXTERNAL_LINKS, SITE } from "@/lib/site";
import { jsonLdScript } from "@/lib/json-ld";
import { getSiteSettings } from "@/lib/site-settings";

/**
 * Three faces, one job each: Red Hat Text for UI, labels and metadata; Red Hat
 * Display for headlines and artist names; Source Serif 4 for anything read as
 * running text. All variable, so every element picks its weight from one file.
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
  metadataBase: new URL(SITE.url),
  title: {
    default: `${SITE.name} — ${SITE.tagline}`,
    template: `%s — ${SITE.name}`,
  },
  description: SITE.description,
  openGraph: {
    type: "website",
    locale: SITE.locale,
    siteName: SITE.name,
    title: `${SITE.name} — ${SITE.tagline}`,
    description: SITE.description,
    // The social card, for the pages that have no photo of their own. A page
    // that does have one (an article cover) overrides this with its own.
    images: [
      {
        url: "/og.png",
        width: 1200,
        height: 630,
        alt: `${SITE.name} — ${SITE.tagline}`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE.name} — ${SITE.tagline}`,
    description: SITE.description,
    images: ["/og.png"],
  },
};

/**
 * Site-level structured data: what this site is and who publishes it. Rendered
 * once in the body; a page may add its own graph next to it (an article adds
 * Article + BreadcrumbList).
 */
const siteJsonLd = jsonLdScript({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${SITE.url}/#website`,
      url: SITE.url,
      name: SITE.name,
      description: SITE.description,
      inLanguage: "id-ID",
      publisher: { "@id": `${SITE.url}/#organization` },
    },
    {
      "@type": "Organization",
      "@id": `${SITE.url}/#organization`,
      name: SITE.name,
      url: SITE.url,
      logo: { "@type": "ImageObject", url: `${SITE.url}/icon.png` },
      // The venue has its own address block in the footer; these are the
      // channels that speak for the publication itself.
      sameAs: EXTERNAL_LINKS.filter((link) => link.label !== "Samsara Bogor").map(
        (link) => link.href,
      ),
    },
  ],
});

/**
 * The site is light-only, so `colorScheme` is pinned rather than left to the OS.
 * That is what keeps form controls and scrollbars from rendering dark on a
 * machine set to dark mode. `themeColor` matches the header.
 */
export const viewport: Viewport = {
  colorScheme: "light",
  themeColor: "#ffffff",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // Brand copy lives in the `siteSettings` singleton; the header is a client
  // component, so it takes what it needs as a prop.
  const settings = await getSiteSettings();

  return (
    // Next 16 no longer force-overrides scroll-behavior during navigation.
    // The attribute opts back into an instant scroll-to-top on route change,
    // which matters here because globals.css sets scroll-behavior: smooth.
    <html
      lang="id"
      data-scroll-behavior="smooth"
      className={`${redHatText.variable} ${redHatDisplay.variable} ${sourceSerif.variable}`}
    >
      <body className="antialiased">
        <MotionRoot>
          {/* The site's own identity, once per page: a WebSite and the
              Organization that publishes it. Article pages add their own
              Article/Breadcrumb graph on top. */}
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: siteJsonLd }}
          />
          {/* RSS auto-discovery, for readers that look for it. */}
          <link rel="alternate" type="application/rss+xml" title="Melodi Alam" href="/rss.xml" />
          {/* First tab stop on every page, so a keyboard user can skip the
              masthead and nav instead of walking through them. */}
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:border-2 focus:border-ink focus:bg-white focus:px-4 focus:py-2 focus:font-sans focus:text-xs focus:font-bold focus:uppercase focus:tracking-wider focus:text-ink"
          >
            Lompat ke konten utama
          </a>
          <ScrollProgress />
          <SiteHeader />
          <main
            id="main"
            tabIndex={-1}
            className="page-shell scroll-mt-20 space-y-20 pt-10 pb-24"
          >
            {children}
          </main>
          <SiteFooter settings={settings} />
          {/* The mobile bottom bar is fixed, so the last of the footer needs a
              matching spacer to stay reachable above it. */}
          <div
            aria-hidden
            className="h-[calc(3.75rem+env(safe-area-inset-bottom))] bg-ink lg:hidden"
          />
          <WelcomeModal />
        </MotionRoot>
        {/* Cookieless page views, from Vercel. Nothing is shown until Web
            Analytics is switched on for the project in the dashboard. Preview
            pages are filtered out. */}
        <SiteAnalytics />
      </body>
    </html>
  );
}

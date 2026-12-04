import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";

/**
 * Where CSP violation reports are posted.
 *
 * `report-uri` accepts a relative path, so it works on any host. The modern
 * `Reporting-Endpoints` header requires an absolute URL, which is why the
 * origin is resolved here at build time. Vercel supplies
 * `NEXT_PUBLIC_SITE_URL`; the literal is the deployed origin until the domain
 * is attached.
 */
const SITE_ORIGIN = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://melodialam-website.vercel.app"
).replace(/\/+$/, "");
const CSP_REPORT_PATH = "/api/csp-report";
const CSP_REPORT_URL = `${SITE_ORIGIN}${CSP_REPORT_PATH}`;

/**
 * Content Security Policy, enforced.
 *
 * What it buys: a page that somehow gets an injected `<img>` or `fetch()` cannot
 * load or talk to a host of the attacker's choosing, and no frame from another
 * origin can be embedded. Escaping stops a script from running; this stops what
 * a script would be able to send.
 *
 * Why `'unsafe-inline'` stays in script-src: Next.js injects an inline bootstrap
 * script, and the only way around it is a per-request nonce. A nonce makes every
 * page dynamic, and this site is almost entirely prerendered — the trade would
 * cost far more than it buys. Hashes would have to be regenerated on every build
 * and break whenever a dependency changes its inline output.
 *
 * Every host below is one the site actually loads from. A new one has to be added
 * here or it will be blocked:
 *  - i.ytimg.com                 video thumbnails (plain <img>, not the optimizer)
 *  - cdn.sanity.io               article and pillar art
 *  - youtube.com / youtube-nocookie.com   the watch modal
 *  - vercel.com                  the Blob client-upload endpoint (SDK POSTs here)
 *  - *.blob.vercel-storage.com   the demo audio upload (browser → Blob)
 *  - *.vercel-insights.com       Web Analytics beacons
 *
 * `upgrade-insecure-requests` is deliberately absent: the production build also
 * runs on http://localhost, and upgrading there would break the local site.
 */
const CSP = [
  "default-src 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "frame-ancestors 'self'",
  "form-action 'self'",
  "img-src 'self' data: blob: https://i.ytimg.com https://cdn.sanity.io",
  "media-src 'self' blob:",
  "font-src 'self' data:",
  "style-src 'self' 'unsafe-inline'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "connect-src 'self' https://*.api.sanity.io https://*.apicdn.sanity.io wss://*.api.sanity.io https://vercel.com https://*.public.blob.vercel-storage.com https://*.blob.vercel-storage.com https://*.vercel-insights.com",
  "worker-src 'self' blob:",
  "frame-src https://www.youtube-nocookie.com https://www.youtube.com",
  // Modern browsers use the Reporting API group; the rest fall back to
  // report-uri. Both land in the same bounded handler.
  "report-to csp-endpoint",
  `report-uri ${CSP_REPORT_PATH}`,
].join("; ");

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,

  /**
   * A branded 404 for a URL that matches no route. Without this flag Next
   * serves its bare error shell for unmatched paths; `app/global-not-found.tsx`
   * supplies the site chrome instead.
   */
  experimental: {
    globalNotFound: true,
  },

  /** The framework version is not useful to attackers and is free to omit. */
  poweredByHeader: false,

  /**
   * `next dev` writes an `AGENTS.md` into the repo root by default. This
   * project deliberately keeps no agent-instruction files, so stop the
   * generator rather than leave an untracked file behind on every dev start.
   */
  agentRules: false,

  async redirects() {
    return [
      /** The section shipped as `/kurasi`; old links keep working. */
      { source: "/kurasi", destination: "/discover", permanent: true },
      /** RFC 9116 puts the file under /.well-known; the root path is a courtesy. */
      { source: "/security.txt", destination: "/.well-known/security.txt", permanent: true },
    ];
  },

  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(), payment=()",
          },
          // Vercel terminates TLS, so this is safe to send unconditionally.
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
          { key: "Content-Security-Policy", value: CSP },
          { key: "Reporting-Endpoints", value: `csp-endpoint="${CSP_REPORT_URL}"` },
        ],
      },
      {
        /** Draft previews are per-editor responses and must never be cached. */
        source: "/preview/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "private, no-store, max-age=0, must-revalidate",
          },
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
        ],
      },
    ];
  },

  images: {
    /**
     * Article art can now come from Sanity's CDN; the placeholder set in
     * public/photos is the fallback. YouTube's thumbnail host serves the video
     * rows.
     */
    remotePatterns: [
      {
        protocol: "https",
        hostname: "i.ytimg.com",
        pathname: "/vi/**",
      },
      {
        protocol: "https",
        hostname: "cdn.sanity.io",
        pathname: "/images/**",
      },
    ],
  },

  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;

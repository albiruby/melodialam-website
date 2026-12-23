/**
 * Smoke test against a running server.
 *
 * Not an end-to-end test — no browser, no clicks. It asks the questions a
 * deploy can break silently and a unit test cannot see: does every route still
 * answer, is the redirect still a redirect, does the sitemap still list what it
 * should, and is page 2 of Stories still reachable.
 *
 * Run it against a local build (`npm run start`) or production:
 *
 *   node scripts/smoke.mjs                      # http://localhost:3100
 *   node scripts/smoke.mjs https://melodialam-website.vercel.app
 *
 * CI runs it between the build and the end of the job.
 */
const base = (process.argv[2] ?? "http://localhost:3100").replace(/\/+$/, "");

let failed = 0;

function check(label, ok, detail = "") {
  console.log(`  ${ok ? "✓" : "✗"} ${label}${detail ? ` — ${detail}` : ""}`);
  if (!ok) failed++;
}

async function get(path, init = {}) {
  return fetch(base + path, { redirect: "manual", ...init });
}

console.log(`Smoke test: ${base}\n`);

// 1. Setiap rute menjawab.
const routes = [
  "/",
  "/terkini",
  "/stories",
  "/stories/page/2",
  "/discover",
  "/videos",
  "/bicara-melodi",
  "/tentang",
  "/submit",
  "/privasi",
  "/ketentuan",
  "/sitemap.xml",
  "/rss.xml",
  "/robots.txt",
  "/api/demos",
  "/api/health",
];

for (const route of routes) {
  const res = await get(route);
  check(`${route} → 200`, res.status === 200, `status ${res.status}`);
}

// 2. Redirect lama tetap redirect — ke path relatif, bukan origin dari request.
const journal = await get("/journal");
check("/journal → 308", journal.status === 308, `status ${journal.status}`);
check(
  "/journal mengarah ke /stories (relatif)",
  (journal.headers.get("location") ?? "") === "/stories",
  journal.headers.get("location") ?? "tanpa location",
);

const discover = await get("/kurasi");
check("/kurasi → 308", discover.status === 308, `status ${discover.status}`);
check(
  "/kurasi mengarah ke /discover (relatif)",
  (discover.headers.get("location") ?? "") === "/discover",
  discover.headers.get("location") ?? "tanpa location",
);

// 3. Halaman 2 memuat sisa artikel yang tidak ada di halaman 1.
const page1 = await (await get("/stories")).text();
const page2 = await (await get("/stories/page/2")).text();
const slugs = (html) => new Set([...html.matchAll(/href="\/stories\/([^"/]+)"/g)].map((m) => m[1]));

const first = [...slugs(page1)].filter((s) => s !== "page");
const second = [...slugs(page2)].filter((s) => s !== "page");
check("halaman 1 memuat 8 artikel", first.length === 8, `${first.length} artikel`);
check("halaman 2 memuat 1-8 artikel", second.length >= 1 && second.length <= 8, `${second.length} artikel`);
check(
  "halaman 2 punya artikel yang tidak ada di halaman 1",
  second.some((s) => !first.includes(s)),
);

// 4. Sitemap memuat semua artikel yang tampil di halaman 1 dan 2.
const sitemap = await (await get("/sitemap.xml")).text();
const sitemapSlugs = new Set(
  [...sitemap.matchAll(/<loc>[^<]*\/stories\/([a-z0-9-]+)<\/loc>/g)].map((m) => m[1]),
);
const visible = [...first, ...second];
check(
  "sitemap memuat artikel halaman 1 dan 2",
  visible.every((slug) => sitemapSlugs.has(slug)),
  `${visible.length} artikel terlihat, ${sitemapSlugs.size} di sitemap`,
);
check(
  "sitemap memuat minimal semua artikel yang terlihat",
  sitemapSlugs.size >= visible.length,
  `${sitemapSlugs.size} artikel`,
);
check("sitemap memuat halaman 2", sitemap.includes("/stories/page/2"));
check("sitemap memuat halaman legal", sitemap.includes("/privasi") && sitemap.includes("/ketentuan"));

// 5. Antrean publik menyaring status.
const queue = await (await get("/api/demos")).json();
check(
  "antrean publik hanya berisi status disetujui",
  (queue.queue ?? []).every((row) => ["SHORTLISTED (SAMSARA)", "APPROVED (ARTICLE)"].includes(row.status)),
  `${queue.count} baris`,
);

// 6. Kesehatan.
const health = await (await get("/api/health")).json();
check("Sanity terjangkau", health.ok === true, JSON.stringify(health));

// 7. Kontak keamanan dan pelaporan CSP.
const security = await get("/.well-known/security.txt");
const securityBody = await security.text();
check("/.well-known/security.txt → 200", security.status === 200, `status ${security.status}`);
check(
  "security.txt bertipe teks biasa",
  (security.headers.get("content-type") ?? "").startsWith("text/plain"),
  security.headers.get("content-type") ?? "tanpa content-type",
);
check("security.txt punya Contact: mailto", /^Contact:\s*mailto:/m.test(securityBody));
check("security.txt punya Canonical", /^Canonical:\s*https:\/\//m.test(securityBody));
const expires = securityBody.match(/^Expires:\s*(.+)$/m)?.[1]?.trim();
check(
  "security.txt belum kedaluwarsa",
  Boolean(expires) && Date.parse(expires) > Date.now(),
  expires ?? "tanpa Expires",
);

const securityRoot = await get("/security.txt");
check("/security.txt → 308", securityRoot.status === 308, `status ${securityRoot.status}`);
check(
  "/security.txt mengarah ke /.well-known/security.txt",
  (securityRoot.headers.get("location") ?? "") === "/.well-known/security.txt",
  securityRoot.headers.get("location") ?? "tanpa location",
);

const home = await get("/");
const csp = home.headers.get("content-security-policy") ?? "";
check("CSP punya report-uri", csp.includes("report-uri /api/csp-report"));
check("CSP punya report-to csp-endpoint", csp.includes("report-to csp-endpoint"));
check(
  "Reporting-Endpoints menunjuk /api/csp-report",
  (home.headers.get("reporting-endpoints") ?? "").includes("/api/csp-report"),
  home.headers.get("reporting-endpoints") ?? "tanpa header",
);

const accepted = await fetch(base + "/api/csp-report", {
  method: "POST",
  headers: { "content-type": "application/csp-report" },
  body: JSON.stringify({
    "csp-report": {
      "violated-directive": "img-src",
      "blocked-uri": "https://example.com/gambar.png?token=uji",
    },
  }),
});
check("/api/csp-report menerima laporan → 204", accepted.status === 204, `status ${accepted.status}`);

const rejected = await fetch(base + "/api/csp-report", {
  method: "POST",
  headers: { "content-type": "application/csp-report" },
  body: "bukan json",
});
check("/api/csp-report menolak body rusak → 400", rejected.status === 400, `status ${rejected.status}`);

console.log(failed ? `\n${failed} pemeriksaan gagal.` : "\nSemua pemeriksaan lulus.");
process.exit(failed ? 1 : 0);

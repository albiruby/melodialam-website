# Changelog

Semua perubahan penting pada proyek ini didokumentasikan di berkas ini.

Format mengikuti [Keep a Changelog](https://keepachangelog.com/id/1.1.0/), dan versi
mengikuti [Semantic Versioning](https://semver.org/lang/id/).

> **Catatan kejujuran riwayat.** Entri `0.1.0` (14 Oktober 2026) menandai keadaan
> saat rilis pertama — saat itu repositori baru berisi satu commit dan seluruh
> pekerjaan ada di working tree. Repositori kini memiliki 61 commit, dan semua
> entri di bawah `0.1.0` bisa diverifikasi ke kode serta ke riwayat Git. Daftar
> status yang masih menunggu tindakan pemilik ada di bagian *Known Issues*.

---

## [Unreleased]

**Sisa halaman ikut desain baru (23 Des 2026)**

- Tentang, Kebijakan Privasi, Ketentuan, 404, popup sambutan, dan pratinjau draf memakai
  desain yang sama dengan halaman lain. Isi Privasi dan Ketentuan tidak berubah; di
  layar lebar ada daftar isi yang ikut saat digulir.
- Pratinjau draf memakai pembuka artikel yang sama dengan halaman terbitnya.
- Gambar share dibuat ulang: foto dan warna halaman, atau judul dan cover untuk artikel.
  Formatnya kini JPEG supaya tidak ditolak WhatsApp.
- Semua reel dan Shorts punya sudut membulat yang sama.

**Judul ikut tinggi layar dan Submit Karya baru (23 Des 2026)**

- Judul besar dibatasi juga oleh tinggi layar, jadi isi halaman sudah kelihatan tanpa
  scroll di laptop. Di monitor tinggi dan HP ukurannya tetap.
- Di Terkini, judul berita utama berdampingan dengan fotonya.
- Submit Karya mengikuti desain halaman lain; isi dan cara kirim formulir tetap.
- Jarak di atas dan bawah judul halaman disamakan, thumbnail daftar Terkini seragam,
  dan nama artis di Simak menempel ke keterangannya.

**Field yang tidak dipakai dihapus (23 Des 2026)**

- Panel hover kartu, label tautan kanan halaman Tonton, catatan panel hover artikel,
  likes, dan jumlah tayangan dihapus dari Studio dan dari kueri situs.

**Desain Sampul dan Rubrik (23 Des 2026)**

- Beranda dibuka oleh sampul satu artis dengan tiga pintu: Baca, Tonton, Simak.
  Artisnya dipilih dari urutan episode Bicara Melodi di Studio.
- Sesi Melodi Samsara diputar langsung di beranda dan di halaman artikel.
- Halaman artikel menyambung ke sesi dan episode milik artis yang sama.
- Menu menjadi Baca, Tonton, Simak, dan Discover. Menu hamburger dihapus; tautan lain
  ada di footer.
- Warna `terakota` dan `kuning` ditambahkan. Inter diganti Red Hat Text, dan teks bacaan
  memakai Source Serif 4. Rinciannya di `docs/adr/0009-sampul-dan-rubrik.md`.
- Baca, Tonton, Simak, dan Discover mendapat susunan masing-masing dengan warna
  rubriknya. Sesi di Tonton diputar langsung di halaman; Simak memisahkan Season 3 dari
  season sebelumnya dan menautkan sesi live artis yang sama.
- Halaman baru `/terkini` (menu Terkini): satu berita pembuka, lima pilihan, dan daftar
  terbaru. Redaksi memilih isinya lewat dokumen "Halaman Terkini" di Studio; selama kosong,
  halaman mengisi sendiri dari cerita, sesi, dan episode terbaru.
- Perbaikan: bingkai halaman Tentang dan Submit hilang bila dibuka lewat menu dari
  beranda atau artikel.
- Perbaikan: video terus berputar setelah pembaca pindah halaman.

**Keamanan (14 Nov 2026)**

- **F04/F05 — grant unggah audio sekali-pakai.** `POST /api/demos` kini
  mengklaim satu pathname (`demo-audio/<uuid>.<ext>`, key dari server) untuk
  kiriman yang menyertakan audio, dan `POST /api/demo-audio` memverifikasi
  klaim itu di dataset privat sebelum mencetak token — pathname yang tidak
  diklaim ditolak gagal-tertutup. Sisa temuan terdokumentasi di
  `docs/SECURITY-PRIVACY.md`: Turnstile (F02), bucket privat + signed URL
  (F04), retensi/pembersihan objek (F05), aksi hapus berantai (F07).

**Discover bergaya halaman koran (12 Nov 2026)**

- `/discover` kini dikelompokkan per pillar: judul section terpusat, satu garis
  di bawah judul, dan grid 4 kolom. Masthead "Discover", pencarian, indeks
  pillar, serta seluruh 55 post tetap ada.
- Tombol "Lihat semua" di tiap section menyaring halaman ke pillar itu;
  "Semua pillar" mengembalikannya. URL tetap menjadi sumber kebenaran filter.
- Metatext angka di masthead, baris pencarian, dan kepala section dihapus; kaki
  kartu kini hanya menampilkan tanggal.
- Tujuh pillar Studio ditampilkan sebagai empat grup: Fakta & Trivia,
  Lirik & Kutipan, Rekomendasi & Ulas, Clipper. URL `?pillar=` lama tetap
  diarahkan ke grup yang memuatnya.
- Label umur hybrid: kartu konten < 30 hari membaca `Hari ini`, `Kemarin`,
  `3 hari lalu`, `2 minggu lalu` — sisanya tetap tanggal absolut (`16 Jun 2026`).
  Label dihitung di dalam scope cache (`lib/relative-time.ts`), halaman detail
  artikel tetap memakai tanggal terbit.
- `Reveal` memakai `threshold: 0`, jadi section yang lebih tinggi dari viewport
  tidak lagi tertahan pada opacity 0.

## [0.2.1] - 2026-11-12

**Presentasi repositori.** Tidak ada perubahan kode aplikasi pada rilis ini.
Yang ditambahkan: `SECURITY.md`, `CODE_OF_CONDUCT.md`, `.editorconfig`, template
issue dan pull request, badge CI/produksi di README, serta penyegaran fakta
README dan `docs/README.md` (versi stack, jumlah tes, status CI/E2E/domain).
Repositori juga mendapat deskripsi, topics, dan perlindungan branch `main`.

**Audit P0 (10 Nov 2026)**

- **`GET /api/demos` tidak lagi memuat `link` dan `story`.** Kedua field itu
  dilarang ADR-0005: `story` adalah teks bebas tanpa filter PII dan `link`
  menerima host apa pun. Proyeksi dipindah ke `lib/demo-queue.ts`
  (`toPublicDemoRow()`) dan dipakai kedua jalur — Sanity maupun fallback
  in-memory. `title` ikut dihapus dari respons publik; `id` dan `submittedAt`
  dipertahankan sebagai metadata struktural. Respons `POST /api/demos`
  memakai proyeksi yang sama, jadi kiriman tidak lagi dipantulkan kembali.
- **Halaman Privasi dikoreksi**: sebelumnya menjanjikan tautan EPK "dapat
  tampil di halaman publik"; sekarang menyatakan kontak, audio, tautan EPK, dan
  cerita lagu tidak pernah tampil, dan hanya nama band, kota, genre, serta
  tujuan kurasi yang tampil setelah disetujui.
- **`isDemoAudioUrl()` gagal-tertutup tanpa `BLOB_STORE_ID`.** Sebelumnya host
  apa pun berakhiran `.blob.vercel-storage.com` diterima bila store ID kosong;
  sekarang tanpa store ID tidak ada URL audio yang lolos. `.env.example`
  menandai `BLOB_STORE_ID` wajib saat upload audio aktif.
- **Secret pratinjau tidak lagi menetap di URL.** `proxy.ts` memverifikasi
  `?secret=`, menukarnya dengan cookie HttpOnly `melodi_preview` yang
  ditandatangani HMAC dan berlaku 1 jam, lalu me-redirect ke URL tanpa secret.
  Cookie hanya berlaku di `/preview`; halaman memeriksa secret query sendiri
  dan menerima penanda `x-melodi-preview` yang dipasang proxy (nilai kiriman
  klien dihapus lebih dulu).
- **Pratinjau tidak di-cache dan tidak masuk analytics.** Respons `/preview`
  memakai `Cache-Control: private, no-store, max-age=0, must-revalidate` dan
  `X-Robots-Tag: noindex, nofollow`; `components/SiteAnalytics.tsx`
  meng-exclude setiap event dengan path `/preview`.
- **Rate limit gagal-tertutup saat Redis error.** Kalau `KV_REST_API_*` /
  `UPSTASH_REDIS_REST_*` terpasang tetapi panggilan Redis gagal, `rateLimit()`
  menolak permintaan (`429`, `Retry-After: 60`) alih-alih diam-diam pindah ke
  penghitung per-instance. Tanpa Redis sama sekali (dev), fallback memori tetap
  dipakai.
- **CI dipatok**: `actions/checkout` dan `actions/setup-node` memakai commit
  SHA, bukan tag yang bisa dipindahkan; workflow hanya meminta
  `permissions: contents: read`.
- `docs/API-CONTRACTS.md` diperbarui ke `PublicDemoRow`; schema OpenAPI,
  contoh JSON, dan catatan field ikut berubah.

**Tipografi dua wajah + welcome modal (30 Okt 2026)**

- **Hanya Inter + Red Hat Display**: JetBrains Mono dan Instrument Serif dihapus
  dari `app/layout.tsx`, `app/global-not-found.tsx`, dan token `@theme`. Seluruh
  `font-mono`/`font-serif` di komponen diganti `font-sans`; drop cap memakai Red
  Hat Display, body artikel memakai Inter.
- **Welcome modal**: dialog native, tampil sekali per browser (key berversi), dua
  logo ditumpuk di kiri + foto ambience di kanan; CTA ke `/discover`. Tidak tampil
  di `/preview` dan `/submit`. Kartu dipadatkan ke `max-w-4xl`; padding atas 64px
  menjaga tombol tutup tidak menimpa logo di semua breakpoint.

**QA interaksi (30 Okt 2026)**

- **Tautan eksternal**: playlist Melodi Taman di footer dan tautan kanal YouTube
  di kepala halaman Videos kini membuka tab baru dengan `rel="noreferrer"`,
  konsisten dengan tautan eksternal lain.
- **Drawer ponsel**: lima tautan utama ditumpuk vertikal (01–05); tautan Instagram
  dihapus dari drawer karena kanal sosial sudah ada di footer.
- Seluruh tombol, filter Discover, paginasi Stories, dialog video, drawer ponsel,
  dan formulir Submit diuji lewat Playwright; axe 0 violation di 12 halaman ×
  desktop/ponsel.

**Audit lanjutan (30 Okt 2026)**

- **Rate limit bersama**: `rateLimit()` menjadi async dan memakai Redis REST
  (`KV_REST_API_*` atau `UPSTASH_REDIS_REST_*`) bila tersedia; tanpa itu
  fallback ke memori per instance. `/api/demos` dan `/api/demo-audio` menunggu
  hasilnya.
- **Cover non-4:5 tidak lagi ter-crop**: `coverFit()` memilih `object-cover`
  untuk cover dekat 4:5 dan `object-contain` untuk yang jauh.
- **E2E Discover**: Playwright (`e2e/discover.spec.ts`) menguji filter pillar,
  pencarian, empty state, redirect `/kurasi`, dan dua kolom di ponsel; CI
  menginstal Chromium sebelum menjalankannya.
- **OG per section**: `og-stories`, `og-bicara`, `og-videos`, `og-tentang`,
  `og-submit`; metadata tiap halaman memakai kartunya.
- **JSON-LD Discover**: `CollectionPage` + `ItemList` 55 post.
- **Skema bersih**: `pahlawanRow` dihapus dari Studio; pillar `similar-song` dan
  `meme-humor` dihapus dari skema, label, dan set; field urutan dinamai
  "Urutan Discover".
- **Halaman legal**: rule 1 px + tanggal mono; axe 0 di `/submit`, `/privasi`,
  `/ketentuan` (390/1440).
- **Audio**: endpoint token produksi diverifikasi (200 + `clientToken`).
- **Waktu baca dihapus**: label "N menit" / "N menit baca" hilang dari kartu
  Stories dan header artikel; `readingTimeMinutes`/`articleReadingTime` beserta
  test-nya dihapus. Tidak ada field CMS — nilainya dihitung dari judul,
  ringkasan, dan isi.
- **Halaman artikel bergaya majalah**: header di tengah (kategori · tanggal ·
  penulis), judul uppercase besar, deck di antara dua garis tebal, cover 4:5
  lebih besar, dan body serif rata kanan-kiri di desktop. Link artikel dari
  Top News/Stories/More tetap bernavigasi di tab yang sama.

**Kanal feed menjadi Discover (29 Okt 2026)**

- **`Curated` → `Discover`** di navbar, section beranda, h1 `/discover`, metadata,
  tautan `/stories` + `/videos`, dan kartu `/tentang`. Section beranda memakai
  label **Discover** dengan tautan **Jelajahi semua**.
- Alasan: `Curated` menamai kanal berdasarkan kualitas editorial sehingga empat
  kanal lain terbaca "tidak dikurasi". `Discover` menamai aktivitas menjelajah,
  tidak menilai kualitas maupun usia konten, dan tetap valid bila nanti ada
  format di luar Instagram.
- **Halaman `/discover` menjadi grid Discover**: satu grid datar urut tanggal,
  2/3/4/5 kolom, tanggal ringkas di atas cover 4:5, judul mono uppercase, label
  pillar di bawah. Blok BACA/TONTON dan `PillarHead` dihapus; pencarian dan chip
  pillar tetap, chip digulir horizontal di ponsel.
- **Route `/kurasi` → `/discover`**: halaman, komponen (`DiscoverBrowser`),
  canonical, sitemap, tautan nav, dan copy Studio diseragamkan. `/kurasi`
  dipertahankan sebagai redirect 308.
- **Teks kecil dihapus**: standfirst `(fakta musik…)` di `/discover`, `(kurasi
  redaksi)` di `/stories`, `(wawancara & sesi)` di `/bicara-melodi`, hitungan
  `55 POST`, dan baris "Post pendek dari feed @melodi.alam" di `/stories` +
  `/videos`. Field `curationNote` ikut dihapus dari schema dan query.
- **Footer kartu Stories**: kategori + badge `Reel` di baris pertama, tanggal di
  baris kedua, sehingga semua kartu punya tinggi dan perataan yang sama.

**News-first homepage + penamaan (28 Okt 2026)**

- **Homepage menjadi news-first**: H1 adalah **judul lead article**; hero brand
  dihapus. Modul: **Top News** (1 lead + 3 sidebar `Latest`), **More Top News**
  (3 kartu), **Originals** (Samsara + Bicara Melodi), **Discover** (1 feature + 4
  pendamping, grid 6:6 2×2), dan **Submit** (satu CTA).
- **Penamaan UI**: `Front Page` / `Latest News` → **Top News**;
  `Curated News` → **Curated**, lalu **Discover** (lihat entri di atas). Label
  nav, h1 `/kurasi`, metadata, tautan `/stories` + `/videos`, kartu `/tentang`,
  dan breadcrumb JSON-LD disinkronkan.
- **Discover diperkecil** dari 8:4 (feature 800×1000 di 1280) menjadi 6:6
  (feature 600×750, grid 2×2 dengan gambar 300×375), semua **4:5** agar cover IG
  tidak terpotong; kartu hanya judul + pillar/tanggal.
- **Shell dirapikan**: ticker dihapus dari layout dan 404; header menjadi satu
  baris (lockup kiri, nav kanan, menu di bawah `xl`); footer memakai garis 1 px
  dan teks 13/11 px. Komponen `Ticker`, `MarqueeTape`, dan `SectionMarker`
  dihapus; field ticker dihapus dari Studio dan website, `TICKER_ITEMS` dihapus.
- **Sanity Studio diselaraskan**: `siteSettings` sekarang hanya memuat
  `name`, `cardCurtain`, `contactEmail`, `partnerEmail`;
  field ticker/tagline/strapline/owner/est/description dihapus dari schema,
  dan field kontak ditambahkan. Copy `article`/`pillarPost` diperbarui;
  Discover beranda mengikuti `order` dari Studio. Studio dideploy (2/2 skema).
- **Kartu text-light**: excerpt di kartu pendamping dan CTA per kartu dihapus;
  judul sentence case; metadata satu baris; border gambar dihapus. Semua cover
  IG di sidebar, More Top News, dan Discover memakai **4:5** agar tidak
  terpotong; lead tetap 3:2 karena fotonya landscape editorial.
- **Komponen**: `HomeHero`, `StoriesSpread`, dan `FrontCard` dihapus; pengganti
  `components/home/TopNews.tsx`. `selectHomeContent` mengembalikan `sidebar` (3)
  dan `more` (3).
- **Audit gambar Discover**: tiga gambar Sanity semuanya termuat
  (`naturalWidth > 0`); kotak abu-abu sebelumnya adalah lazy-loading, bukan aset
  hilang. Ketiganya sekarang `eager` + `fetchPriority="low"`, container
  `bg-neutral-100`, dan label `Memuat` sampai gambar menutupinya.
  `MelodiAlamLockup` diberi `aspect-ratio` eksplisit; issue CLS di console hilang.
- **Token garis**: `--color-rule: #d9d5cc` dipakai untuk header, footer, dan
  section bar; garis lain yang berlebih dihapus.
- **QA**: `tsc` bersih, lint bersih, 42 test lulus, build 62 halaman; screenshot
  1440/1280/768/390/360 tanpa overflow/gambar rusak; axe 0 pada 390/1280.
  Console lokal hanya 404 `/_vercel/insights/script.js` (analytics tidak aktif di
  localhost).
- Dokumen baru: `docs/landing-page-2026-10-28.md`. Nama lama di dokumen historis
  (CHANGELOG, PRD, FRONTEND-PLAN) dipertahankan sebagai sejarah; dokumen current
  memakai nama baru.

**Perapian UI (27 Okt 2026)**

- **Footer kartu artikel dirapikan.** Badge `REEL` kini menempel pada kategori
  (satu grup, `shrink-0`), meta `menit • tanggal` menjadi satu blok yang wrap
  ke kanan bawah pada kartu sempit; tidak ada lagi badge yang melayang di
  antara kategori dan tanggal.
- **Aksesibilitas & UX (batch 27 Okt 2026).** Ticker: salinan duplikat
  `inert`, tombol jeda/putar (WCAG 2.2.2), fokus keyboard menjeda, dan
  landmark `region`; tautan Instagram header punya `aria-label` + area 44×44,
  menu 62×50. Kontras: `neutral-400/500` → `neutral-600` (38 tempat) dan
  stroke nomor video `#737373`. Heading order: `h3` sr-only di Curated News,
  `h2` sr-only "Sesi panggung". Modal YouTube memakai
  `youtube-nocookie.com`. Filter/search Kurasi tercermin di URL
  (`?q=&pillar=`) lewat `useSyncExternalStore`, dan input punya
  `focus-visible`. Tap target: search 33px, chip 36px, pager 36px; label 9px →
  10px; `transition-all` diganti properti eksplisit.

**Remediasi audit keamanan (26 Okt 2026)**

- **JSON-LD `/videos` di-escape.** Ketiga sink JSON-LD kini memakai
  `jsonLdScript()` (`lib/json-ld.ts`): `<` → `\u003c`. Sebelumnya `/videos`
  memakai `JSON.stringify` mentah, sehingga nilai CMS berisi `</script>` bisa
  menutup elemen dan menjalankan HTML/script. Regression test
  `lib/json-ld.test.ts` (3 kasus) menjaga round-trip `JSON.parse` dan
  memastikan tidak ada `<` literal di output.
- **`purge-demos` fail-closed + kontak yatim.** Status `SHORTLISTED (SAMSARA)`
  dan `APPROVED (ARTICLE)` dipertahankan (kecuali `--include-approved`);
  `demoContact` yang submission-nya sudah tidak ada dipindai dan dihapus;
  urutan hapus audio → kontak → submission, dan submission **tidak** dihapus
  bila salah satu langkah gagal, sehingga run bisa diulang tanpa kehilangan
  URL audio.
- **Token Blob diikat ke namespace + store.** Key audio kini
  `demo-audio/<uuid>.<ext>` — nama file asli tidak lagi masuk URL publik;
  `onBeforeGenerateToken` menolak pathname di luar pola itu; `/api/demos`
  memakai `isDemoAudioUrl()` yang mematok host store dari `BLOB_STORE_ID` dan
  pathname UUID. JSON rusak di route token kini `400`, bukan `500`.
  `access: "public"` dan grant sekali-pakai masih terbuka (butuh store privat
  atau shared state).
- **Identitas rate limit tidak lagi dari header sembarang.** `clientIp()` hanya
  membaca `X-Forwarded-For`/`X-Real-IP` di Vercel (`VERCEL=1`) atau bila
  `TRUST_PROXY=1`; selain itu semua pemanggil berbagi satu bucket. Port IPv4
  dibuang, IPv6 diringkas ke /64, IPv4-mapped IPv6 dibuka. Batas tetap
  per-instance — batas global menunggu Vercel Firewall atau Redis.
- **Redirect `/journal` memakai `Location` relatif.** Kedua route tidak lagi
  membangun URL dari `request.url`; host header tidak bisa mengarahkan ke
  domain lain dan build lokal tidak menulis localhost. Slug di-encode, dan
  smoke test memeriksa path relatif persis.
- **404 bermerek untuk URL asing.** Layout dipindah ke `app/layout.tsx` (root)
  dan `app/global-not-found.tsx` (flag `experimental.globalNotFound`) merender
  ticker, header, isi 404, dan footer; status tetap 404.
- **Health check di-cache di edge 30 detik** dan tidak lagi membocorkan `ms`;
  kegagalan tetap `no-store` agar pemulihan langsung terlihat.
- **Kartu sosial artikel dipra-render** (`generateStaticParams`, 12 artikel);
  slug yang tidak ada menjawab 404, bukan kartu generik. Route Twitter
  mewarisi keduanya.
- **Body webhook dibatasi 16 KB** dengan pembacaan streaming; body lebih besar
  dijawab `413` sebelum verifikasi secret.
- **Upload audio demo berfungsi.** CSP `connect-src` mengizinkan
  `https://vercel.com/api/blob/`; store Blob diganti ke `melodi-alam-public`
  (access public) dan `BLOB_STORE_ID` dipasang untuk production + preview.
  Terverifikasi end-to-end: token `200` → PUT `200` → `POST /api/demos` `201`;
  data uji + blob dibersihkan.

---

## [0.2.0] — 2026-10-21

Rilis kedua: situs dipindah dari berkas statis ke Sanity, diberi Curator News
berupa pillar dari feed Instagram, dan seluruh komponen editorial disatukan
pada satu daftar cerita. Rilis ini sudah dideploy ke produksi dari `main`.

### Added

**CMS (Sanity)**

- Studio Sanity pindah ke repo sendiri (`melodialam-sanity`) dan di-deploy ke
  `sanity.studio` — bukan lagi Studio tertanam di aplikasi web.
- Tipe konten: `siteSettings`, `article`, `interview`, `video`, `playlist`,
  `pillarPost`, `videosPage` pada dataset `production` (publik), serta
  `demoSubmission` dan `demoContact` pada dataset `submissions` (privat).
- Isi statis di `lib/content-fallback.ts` bertahan sebagai fallback bila Sanity tak
  terjangkau, sehingga halaman tetap tampil.
- Webhook Sanity memanggil `POST /api/revalidate` dengan enam tag, sehingga
  satu kali Publish membersihkan cache konten yang relevan.

**Kurasi**

- `pillarPost` dengan 55 post aktif: fakta-musik 16, lirik 3, trivia 2,
  kutipan 6, rekomendasi 8, ulas-melodi 3, clipper 17. Pilar `similar-song`
  dan `meme-humor` ada di skema tetapi belum berisi post.
- Halaman `/kurasi` (Curated News): kotak cari, chip per pilar, blok BACA dan
  TONTON, enam post per pilar, dan anchor per pilar.

**Pengiriman demo**

- Audio demo diunggah langsung ke Vercel Blob lewat token unggah, sehingga
  berkas 25 MB tidak pernah melewati fungsi serverless.
- Kontak PIC disimpan terpisah di `demoContact`, bukan dikubur di dalam catatan.
- Notifikasi email lewat Resend — fitur ini diam selama `RESEND_API_KEY` belum
  diset.

**Editor & SEO**

- `/preview/<type>/<slug>?secret=…` untuk pratinjau draf (tanpa indeks).
- Halaman `/tentang`.
- Canonical di seluruh halaman, `sitemap.xml` dan `rss.xml` yang dibangun dari
  CMS, serta `robots.txt`.
- `opengraph-image` dan `twitter-image` per artikel (1200×630).
- JSON-LD `WebSite`, `Organization`, dan `BreadcrumbList`.
- Tombol berbagi pada halaman artikel.

**Alat bantu**

- Vitest terpasang; `npm test` menjalankan dua puluh kasus di tiga berkas
  (`lib/content-fallback.test.ts`, `lib/rate-limit.test.ts`,
  `lib/idempotency.test.ts`).
- `@vercel/analytics` terpasang di layout.
- `lib/README.md` — peta per berkas: pertanyaan → berkas, batas server/klien, dan
  nama tag cache.

**CI**

- `.github/workflows/ci.yml` — lint, typecheck, test, dan build pada setiap push
  ke `main` dan setiap pull request. Tidak butuh secret: dataset `production`
  bisa dibaca tanpa token, dan halaman yang butuh satu jatuh ke konten statis.

**Gaya CTA & kartu (25 Okt 2026)**

- **Panah `↗` dilepas dari seluruh CTA situs** (30 tempat): tombol, tautan
  seksi, footer, modal. Label dari CMS (`videosPage.samsaraLinkLabel`,
  `samsaraNote`, dst.) memang tidak pernah memuat panah — panahnya hiasan kode.
  Panah `←`/`→` pada pager Stories tetap (penunjuk arah, bukan dekorasi).
- Reel kurasi kini **kartu yang sama** dengan pilar foto — `PillarRow`
  dihapus; kaki kartu (`tanggal • Buka di IG`) `mt-auto` supaya sejajar
  bawah walau panjang judul berbeda.
- Modal video tidak lagi memotong layar: panel `max-h-[calc(100dvh-2rem)]`
  dan pemutar mengisi ruang tersisa di antara header dan footer.
- Tombol `M | WATCH` pada baris sesi: badge logo `M` hilang, seluruh
  "Melodi Alam / WATCH" kini jadi tautan **langsung** ke video di YouTube
  (`video.url` — dari dokumen `video` CMS / katalog).
- `dev.cmd` tidak lagi gagal parse: pesan Node 24.22.1 sebelumnya memuat
  tanda kurung di dalam blok `if` batch.
- **Project Supabase `melodi-alam` dihapus (25 Okt 2026)** — sisa era
  Payload/Supabase yang sudah digantikan ADR-0008 (Sanity + Vercel Blob);
  `DATABASE_URL`-nya sudah dibuang dari `.env` pada 22 Okt dan tidak ada kode
  situs yang membacanya. Penghapusan ini menutup item rotasi kredensial
  Supabase pada daftar tindakan pemilik.
- **Webhook revalidate pindah ke tanda tangan HMAC (25 Okt 2026).** Webhook
  Sanity kini memakai kolom **Secret** → header `sanity-webhook-signature`
  (HMAC-SHA256 atas `<timestamp>.<body>`, jendela ±5 menit); header
  `x-webhook-secret` lama dihapus dan secret dirotasi. Dibuktikan end-to-end:
  publish → kartu muncul di `/kurasi` produksi dalam 4,8 detik.
  `SANITY_REVALIDATE_SECRET_PREVIOUS` dihapus dari Vercel.

**Audit responsif & perbaikan (26 Okt 2026)**

- **Modal video kembali punya pemutar.** Stage `flex-1` di panel
  auto-height runtuh ke 0px di semua viewport; kini stage 16:9
  (`aspect-video`) dengan `max-h-[calc(100dvh-10rem)]` — video 199px di
  390×844, 502px di 1280×800, 182px di 360×500, panel tidak meluber.
- **`/tentang` tidak lagi meluber 28px di tablet (768px).** Dua alamat
  email tidak punya titik putus baris; kini flex-wrap sehingga membungkus
  (di 360px sebelumnya juga terpotong oleh `overflow-x: hidden`).
- **Gugus `[ ▶ ] — [ WATCH ]` di `/videos` selalu tampil di bawah `md`** —
  layar sentuh tidak punya hover, jadi tautan YouTube langsung sebelumnya
  tidak terjangkau di ponsel.
- Audit: 9 halaman × 6 viewport (360–1920), 0 error konsol, 0 overflow
  horizontal setelah perbaikan. Temuan terbuka (tap target <44px, font
  10–11px, ticker duplikat) dicatat di
  `docs/audit-responsif-2026-10-26.md`.

**Privasi, pembersihan data, dan pilar (24 Okt 2026)**

- **`/privasi` + `/ketentuan`** — dua halaman yang menjelaskan persis apa yang
  dikumpulkan formulir demo, di mana disimpan, siapa yang bisa melihatnya, dan
  cara meminta penghapusan. Ditautkan dari form submit dan kaki situs, masuk
  sitemap. Ditulis dari kode, bukan template; bukan nasihat hukum.
- **`npm run purge-demos`** — menghapus kiriman demo lama **beserta** kontak
  manajer dan berkas audionya (dry run secara default, `--apply` untuk
  menjalankan). Sebelumnya menghapus kiriman meninggalkan keduanya.
- **`/api/health`** — menjawab 200 bila Sanity terjangkau, 503 bila tidak; titik
  yang bisa dipantau uptime monitor.
- **`npm run smoke`** + langkah CI: memeriksa 15 rute, redirect `/journal`, isi
  halaman 2 Stories, jumlah artikel di sitemap, antrean publik, dan `/api/health`
  terhadap server yang benar-benar berjalan.
- `meme-humor` masuk `PHOTO_PILLARS`: sebelumnya pilar itu ada di skema dan label
  tetapi tidak di daftar mana pun, sehingga post dengannya tidak akan pernah
  tampil.
**Pagination, backup, dan pipeline (24 Okt 2026)**

- `/stories/page/2` — halaman lanjutan berisi 4 artikel yang sebelumnya hanya
  bisa dibuka lewat URL-nya sendiri. Halaman 1 tetap 8 kartu yang sama;
  sitemap kini memuat **semua 12 artikel** + halaman lanjutan.
- `npm run backup` — ekspor kedua dataset Sanity ke `backups/<tanggal>/`
  (gitignored: ekspor `submissions` memuat kontak).
- CI untuk repo Studio (`typecheck` + `sanity build`) dan Dependabot mingguan
  untuk npm + GitHub Actions.
- Vitest 3 → 5 (advisory dev-only tertutup); 20/20 tes tetap lulus.
- Tautan Instagram di header tetap tampil di ponsel (ikon saja).
**CSP ditegakkan, ikon kanal, dan pembersihan data (24 Okt 2026)**

- **CSP penuh kini ditegakkan**, bukan report-only: `default-src 'self'`,
  `img-src` terbatas ke `i.ytimg.com` + `cdn.sanity.io` + `data:`/`blob:`,
  `frame-src` hanya YouTube, `connect-src` hanya origin sendiri + Blob +
  Vercel Insights. `script-src` tetap `'unsafe-inline'` karena nonce akan
  memaksa seluruh halaman dinamis — situs ini hampir seluruhnya prerendered.
- Nav `Melodi Samsara` tidak lagi membawa badge `YT`.
- Logo asli (inline SVG, monochrome) untuk Instagram, YouTube, dan TikTok di
  header, footer, dan daftar kanal `/tentang` — menggantikan teks `IG ↗` dsb.
  Di header, ikon Instagram tetap disertai kata `INSTAGRAM` supaya pembaca yang
  tidak mengenali lambangnya tetap tahu tautan itu ke mana.
- Footer membaca `contactEmail`/`partnerEmail` dari `siteSettings`, sama
  seperti `/tentang`.
- Label beranda dan halaman artikel masih menulis "artikel di journal" — kini
  "artikel di Stories"; komponen halaman `JournalPage` menjadi `StoriesPage`;
  prop `badge` yang tidak lagi dipakai dibuang dari nav.
- 18 field `duration` yatim (nama field yang salah; skema memakai
  `durationSeconds`) dibuang dari dokumen `video` dan `interview`.
**Perlindungan & kelengkapan (24 Okt 2026)**

- GET /api/demos menyaring status disetujui di **kedua** jalur (Sanity dan cadangan memori) — sebelumnya jalur cadangan mengembalikan seluruh antrean termasuk IN REVIEW (F06).
- isionTool dihapus dari workspace submissions; Studio di-deploy ulang (F08).
- Log kegagalan tulis Sanity hanya mencatat nama error + status, bukan pesan mentah (F10).
- /videos kini membawa JSON-LD ItemList berisi 9 VideoObject (durasi ISO 8601) — video bisa tampil kaya di hasil pencarian.
- siteSettings punya contactEmail dan partnerEmail; halaman /tentang membacanya dari CMS, bukan hardcode.
- Dependensi: next 16.4.3, eslint-config-next 16.4.3, @sanity/client 8.11, motion 14.6, react/react-dom 19.3.1, @types/node 24.

**Perlindungan endpoint demo**

- Rate limit per IP: 5 kiriman per jam di `POST /api/demos`, 20 token unggah
  per jam di `POST /api/demo-audio`. Batasannya per instance fungsi (serverless
  tidak berbagi memori), jadi cukup menahan skrip, bukan pengganti quota
  global — begitu paket Vercel memungkinkan, aturan ini pindah ke edge.
- `Idempotency-Key` di `POST /api/demos`: percobaan ulang atau klik ganda
  mendapat jawaban yang sama, bukan baris kedua di antrean.
- Honeypot di formulir demo: field yang tak pernah dilihat orang, dan kiriman
  yang mengisinya dibuang tanpa jawaban yang berbeda.

### Changed

- **Node.js 24.22.1** dipin di `.nvmrc` dan `package.json`
  (`engines.node: ">=24.22.1 <25"`); CI membaca `.nvmrc`, dan project Vercel
  memakai `24.x` — sama dengan project Samsara Group.
- **Next.js 16.4.0 → 16.4.2.** Versi lama masuk tiga advisory, satu
  **critical**: RCE tanpa autentikasi di Image Optimization saat SVG dipakai.
  Dua lainnya: DoS di Server Actions dan RCE di fungsi `use cache` — yang
  terakhir relevan langsung, karena `lib/articles.ts` dan modul pembaca lain
  memakai `use cache`. Build sekarang menolak jalan di versi rentan
  (`SecurityFatalError`), jadi upgrade ini juga yang membuat deploy bisa jalan.
- `/api/revalidate` sekarang memverifikasi **tanda tangan Sanity**
  (`sanity-webhook-signature`, HMAC-SHA256 atas `<timestamp>.<raw body>`)
  selain header `x-webhook-secret`, dan **penerimaan `?secret=` di query**
  dihapus — secret tidak lagi pernah masuk URL dan access log.
- Halaman `/submit` di-*prerender* lagi: `crypto.randomUUID()` tidak boleh
  dipanggil saat render server, jadi kunci idempotensi dibuat saat formulir
  dikirim, bukan saat komponen dibuat.

- **Beranda** membuka diri pada grid 2×2 berisi empat kartu Latest News,
  diikuti strip Curated News berisi empat post kurasi terbaru.
- **`/journal` menjadi `/stories`.** Halaman memang bernama Stories, jadi
  alamatnya ikut. URL lama `/journal` dan `/journal/<slug>` menjawab **308**
  permanen ke alamat baru lewat route handler, sehingga tautan yang sudah
  dibagikan dan halaman yang sudah terindeks mendarat ke artikelnya.
- **`/videos` menjadi Melodi Samsara**: sembilan sesi panggung dan lima
  playlist. Bagian Bicara Melodi dihapus dari sana karena episodenya sudah punya
  halaman sendiri di `/bicara-melodi`.
- Satu daftar cerita bersama, `latestStories(8)` di `lib/articles.ts`, dipakai
  beranda, `/stories`, sitemap, dan feed — angka di semua halaman tidak mungkin
  berbeda.
- Aturan isi: Latest News dan Stories hanya memuat cerita dari **foto feed**
  Instagram. Cerita reel ditandai lewat `article.mediaType` dan ditahan dari
  daftar utama.
- Cover artikel dan pilar tampil pada rasio 4:5 native, memakai `object-cover`.
- Satu komponen `YoutubeThumb` untuk semua thumbnail: `srcset` 320w/480w/1280w
  dan fallback maxres → sd → hq. Sengaja bukan `next/image`, karena cache
  optimizer Vercel menahan gambar remote hampir setahun.
- Kartu artikel, pilar, dan video kini satu `<Link>` tunggal, sehingga seluruh
  area kartu bisa diklik.
- `/kurasi` dipanggil Curated News, dan bagian footer "#FaktaMusik & Esai
  Skena" mengarah ke `/stories`.
- **Nama berkas dirapikan** (22 Okt 2026), tanpa mengubah satu pun URL publik:
  `lib/content.ts` → `lib/content-fallback.ts` (dan tesnya ikut), `Reveal.tsx` →
  `motion/Reveal.tsx`, `app/(site)/sitemap.ts` → `app/sitemap.ts` (ikut
  konvensi Next, seperti `robots.ts`), `AUDIT-2026-10-21.md` →
  `audit-2026-10-21.md`, `scripts/seed-*.js` → `scripts/seed-*.cjs` (CommonJS
  dinyatakan eksplisit), `FrontCard` → `components/FrontCard.tsx`,
  `PillarHead` → `components/PillarHead.tsx`, `SubmitLink` →
  `components/SubmitLink.tsx`.

### Removed

- `/pahlawan-kota` beserta `lib/pahlawan.ts` — isinya pindah ke Sanity sebagai
  arsip dan tidak lagi tampil di situs.
- `/spaces` beserta `SPACE_ITEMS`.
- `VideosBrowser` dan arsip `/videos/arsip`.
- `JournalBrowser` — filter kategori dan pencarian yang pernah ada di Stories.
- `HeroArticle`, `FeatureCard`, `GENRE_ROWS`/`GenreRow`.
- `asOptions` di `lib/taxonomy.ts`, `videosByIds`, `videosByVenue`,
  `demoStoreConfigured`, `draftPreviewConfigured`, `thumbnailFor`, dan
  `interview.image`.
- Field `cardCurtain.featureLabel` dan `cardCurtain.featureCta` (juga di
  Studio), serta field Bicara Melodi di `videosPage`.
- `components/motion/ParallaxImage.tsx` — komponen gerak yang tidak pernah
  dipakai siapa pun.
- Export mati `feedArticles()` di `lib/articles.ts` — embodying aturan lama
  "hanya foto feed" yang sudah digantikan `latestStories(8)` — serta
  `latestVideos()` dan `topVideos()` di `lib/videos.ts`, yang namanya bentrok
  dengan namesake-nya di `lib/catalogue.ts`.

### Fixed

- Berkas audio 25 MB kini ditegakkan, lewat token unggah Blob dan batas
  `DEMO_AUDIO_MAX_BYTES`.
- Kontak PIC tersimpan dan dapat dibaca kurator.
- Selektor `:focus` tersedia di `globals.css`, sehingga seluruh interaksi
  reveal dapat dipakai dengan keyboard.
- Waktu baca artikel dihitung dan ditampilkan di kartu.
- `editorial-paper` akhirnya didefinisikan sebagai utility di `globals.css`.
- Antrean demo tidak lagi hilang saat server restart — sekarang tinggal di
  Sanity.
- Nama merek konsisten: masthead Melodi Alam, dan halaman memakai "Melodi
  Samsara" hanya untuk lini panggung.

### Security

- Audit keamanan 21 Oktober 2026 menghasilkan sepuluh temuan
  (F01–F10). Audit berjalan tanpa sandbox sistem operasi, sehingga **tidak
  satu pun temuan terkonfirmasi**; semuanya berstatus `needs_validation` dan
  belum diperbaiki. Ringkasan ada di `docs/audit-2026-10-21.md`, artefak
  lengkapnya disalin ke folder audit tim.
- **F03 ditutup.** `SANITY_PREVIEW_SECRET` sekarang menjadi secret sendiri
  untuk pratinjau draf, dan fallback ke `SANITY_REVALIDATE_SECRET` dihapus
  dari `lib/sanity-preview.ts`. Secret revalidasi yang pernah terekspos di log
  percakapan **sudah dirotasi**; nilai lama ditahan sebentar lewat
  `SANITY_REVALIDATE_SECRET_PREVIOUS` supaya webhook Sanity tetap jalan
  sampai dasbornya diarahkan ke secret baru.
- Pratinjau draf menjawab **404** untuk secret yang salah. Pemeriksaan secret
  dipindah ke `proxy.ts` (root), yang berjalan sebelum halaman dirender —
  sebelumnya `notFound()` muncul setelah respons mulai mengalir, jadi
  pembacanya mendapat halaman 404 dengan status **200**.
- `DATABASE_URL` — sisa era Supabase yang tidak dibaca kode mana pun —
  dihapus dari `.env` lokal.

### Known Issues

- `melodialam.id` belum resolve, jadi canonical, sitemap, dan kartu OG masih
  menunjuk `https://melodialam-website.vercel.app`.
- Blob store di Vercel belum dibuat, sehingga unggah audio demo membalas 400.
- `RESEND_API_KEY` belum diset; notifikasi email diam.
- Web Analytics terpasang tetapi belum dinyalakan di dasbor Vercel.
- Webhook Sanity: "Trigger on" idealnya **Create + Update**, tetapi pemeriksaan
  terakhir hanya menemukan **Create** tercentang — perubahan di Studio belum
  membersihkan cache situs.
- `SANITY_PREVIEW_SECRET` belum diset, jadi rute pratinjau memakai
  `SANITY_REVALIDATE_SECRET` sebagai gantinya.
- Belum ada CI: repositori tidak punya workflow `.github/`.
- Sepuluh temuan audit belum diperbaiki.
- `text-green-400` masih dipakai di dua tempat, di luar palet merek.

---

## [0.1.0] — 2026-10-14

Rilis pertama yang berjalan: port dari prototipe satu-berkas menjadi aplikasi Next.js
multi-halaman, terhubung ke katalog YouTube yang di-scrape dan ke set aset merek.

### Added

**Struktur aplikasi**

- Aplikasi Next.js 16 App Router dengan React 19 dan TypeScript. Build produksi
  menghasilkan 26 halaman statis.
- Delapan route: `/`, `/journal`, `/journal/[slug]`, `/bicara-melodi`, `/videos`,
  `/pahlawan-kota`, `/spaces`, `/submit`, plus route handler `/api/demos`.
- `app/not-found.tsx` untuk halaman yang tidak ada.

**Konten**

- `lib/content-fallback.ts` memuat 12 artikel lengkap dengan isi multi-paragraf, ditambah baris
  wawancara, baris genre, item ruang, item ticker, dan data seed demo.
- `lib/catalogue.json` — katalog **generated** berisi 292 video, 342 Shorts, 5 playlist,
  dan angka profil kanal. Dihasilkan dari hasil scrape kanal YouTube.
- `lib/catalogue.ts` — aksesor bertipe di atas katalog: filter per venue, pencarian,
  paginasi, `viewCount()`.

**Integrasi YouTube**

- `components/VideoModal.tsx` — pemutar modal bersama yang dibuka lewat *custom event*
  `melodi:watch`, tanpa route per-video.
- `components/WatchLink.tsx` — baris video yang tetap merender `href` nyata sehingga
  dapat di-*crawl* dan berfungsi tanpa JavaScript.
- Filter venue (Melodi Samsara, Melodi Taman, Interview, Arsip & Lainnya), pencarian, dan
  paginasi pada `/videos`.

**Pengiriman demo**

- `app/api/demos/route.ts` — `GET` dan `POST` dengan validasi per-field yang mengembalikan
  `422` beserta pesan per kolom. Batas panjang setiap field ditegakkan di batas route.
- `components/DemoPortal.tsx` — formulir demo dengan pratinjau audio lokal di peramban
  (berkas tidak pernah diunggah).

**Aset merek**

- `components/BrandMark.tsx` — medallion sebagai simbol situs, dan wordmark sub-merek
  Melodi Samsara. Keduanya dengan ambang ukuran render minimum yang terdokumentasi.
- `npm run brand` menghasilkan aset dari berkas sumber, termasuk `app/favicon.ico`
  multi-ukuran yang dibangun sendiri (16/32/48 dengan payload PNG) untuk menggantikan
  favicon bawaan Next.js.

**Fotografi**

- `npm run photos` menyalin set placeholder ke `public/photos`; 23 slot gambar diisi 23
  foto berbeda. Seluruh rujukan Unsplash dihapus, bersama `remotePatterns`-nya.

**Tipografi**

- Empat wajah huruf: **Inter** (teks badan, variable), **Red Hat Display** (judul pajang,
  variable), **Instrument Serif** (takarir miring), **JetBrains Mono** (metadata).

**Gerak**

- `components/motion/`: `MotionRoot` (jaminan `prefers-reduced-motion` secara global),
  `RevealText` (reveal bertopeng per kata), `ParallaxImage`, `CountUp`, dan `MarqueeTape`.
- Ticker atas kini digerakkan Motion dengan kecepatan terkopel ke velocity scroll.
- Delapan rujukan desain dipertahankan: reveal tanda strip, reveal gugus aksi baris,
  tirai gambar, bingkai siku, kartu keras, dan seterusnya.

**Dokumentasi**

- Sepuluh dokumen pengembangan di `docs/`, termasuk ketertelusuran requirement PRD, model
  data target, kontrak API, strategi uji, rencana deployment, dan audit keamanan.
- Tujuh Architecture Decision Record di `docs/adr/`.

### Changed

- Prototipe satu-berkas dipecah menjadi route. Beberapa perilaku sengaja berubah:
  - Artikel dibaca di `/journal/[slug]`, bukan di modal (`ADR-0001`).
  - Katalog video terhubung ke seluruh 292 video, bukan beberapa baris contoh.
- Port dev dan produksi dipindah dari 3000 ke **3100**, dipatok di skrip npm.
- `next/image` bermigrasi dari `priority` ke `preload` mengikuti deprecation di Next 16.
- Angka kanal di footer dibaca dari katalog generated, bukan ditulis tangan, sehingga
  tidak dapat melenceng dari hasil scrape.

### Fixed

- Delapan regresi nyata ditemukan dan diperbaiki selama pengembangan. Sebagian besar
  sempat tampak baik-baik saja, dan justru itu masalahnya.

- **Stylesheet gagal dibangun seluruhnya tanpa error.** Scanner konten Tailwind menyisir
  `.codegraph/` dan menabrak berkas SQLite yang terkunci, membuat Turbopack *panic* dan
  menghasilkan CSS kosong. Diperbaiki dengan direktif `@source not`.
- **Foto tampak buram karena pembungkus di-skala.** `transform: scale(1.22)` membuat
  browser me-*raster* pada ukuran layout lalu meng-*upscale* bitmap; gambar 1328 px
  dirender ke 1581 px. Diganti dengan kotak yang diperbesar.
- **Delapan gambar `fill` memiliki induk `static`.** Gambar 160 px direntangkan ke
  1296 px — upscale 8×. Diperbaiki dengan menambahkan `position: relative`.
- **Halaman hanya mendapat 1 `requestAnimationFrame` per detik.** Pembacaan `scrollWidth`
  di dalam *frame loop* memaksa reflow sinkron setiap frame, yang menghentikan callback
  `IntersectionObserver` dan membuat seluruh konten tertahan di `opacity: 0`. Diperbaiki
  dengan `ResizeObserver` dan penghentian saat di luar viewport.
- **Judul permanen tidak terlihat.** Keadaan tersembunyi ter-*bake* ke HTML
  server-rendered, sehingga satu callback yang terlewat membuatnya tidak pernah muncul.
  Prinsipnya dibalik: SSR merender keadaan akhir, animasi hanya memperkaya.
- **Dua belas bingkai kartu kolaps ke tinggi nol.** Kelas `aspect-[${ratio}]` dibangun
  lewat interpolasi, sehingga scanner Tailwind tidak pernah melihatnya; `aspect-[square]`
  juga bukan nilai valid. Diganti dengan pemetaan kelas literal.
- **Ikon tab masih menampilkan favicon Next.js.** ICO bawaan memuat entri 48/32/16
  sehingga lebih dipilih peramban daripada `icon.png` 512 px. Diganti dengan ICO merek.
- **`.gitnexus/run.cjs` ikut ter-*lint*** dan menghasilkan tiga error. Direktori tool
  ditambahkan ke `ignore` ESLint.

### Known Issues

Dicatat apa adanya, belum diperbaiki. Rincian di `docs/PRD-REFERENCE.md`.
Seluruh butir di bawah ini sudah ditutup pada `0.2.0`, kecuali dua butir terakhir.

- **Antrean demo hilang saat server restart.** Penyimpanannya array proses-lokal.
- **Berkas audio 25 MB tidak ditegakkan** (`BR-001`). Input memakai `accept="audio/*"`
  tanpa pemeriksaan ukuran, di klien maupun server.
- **Kontak PIC tidak pernah disimpan.** Ia hanya dikembalikan di dalam string `note`,
  sehingga kurator tidak punya cara menghubungi pengirim.
- **Tidak ada satu pun selektor `:focus`** di `globals.css`, sehingga seluruh interaksi
  reveal hanya bekerja pada hover dan tidak pada keyboard (`ACC-002`).
- **Waktu baca artikel belum dihitung** (`BR-004`).
- **Tidak ada fallback `onerror` pada gambar** (`NFR-001`).
- **`editorial-paper` dipakai di lima tempat tetapi tidak pernah didefinisikan.**
  Kelas mati.
- **`text-green-400` dipakai delapan kali** — hijau bawaan Tailwind, di luar palet merek.
- **Nama merek belum konsisten.** Header memakai wordmark berbunyi "MELODI SAMSARA";
  metadata dan footer memakai "MELODI ALAM".
- **Checkout bersih tidak dapat meregenerasi aset**, karena tiga skrip membaca berkas di
  luar repositori.
- **Tidak ada uji otomatis, CI, maupun analytics.**

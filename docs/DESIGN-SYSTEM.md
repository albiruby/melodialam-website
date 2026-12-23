# Design System — Melodi Alam

> **Catatan (21 Okt 2026):** dokumen ini ditulis ulang terhadap komponen yang
> benar-benar ada sekarang. Yang sudah tidak ada: `/pahlawan-kota` +
> `lib/pahlawan.ts`, `/spaces` + `SPACE_ITEMS`, `JournalBrowser`, `VideosBrowser`
> + `/videos/arsip`, `HeroArticle`, `FeatureCard`, `GENRE_ROWS`/`GenreRow`.
> Halaman `/videos` kini **Melodi Samsara**, `/journal` menjadi `/stories`, dan
> `/discover` menjadi **Discover**. Token dan utility yang masih ada di
> `globals.css` tetapi sudah tidak dipakai siapa pun ditandai eksplisit di §5.

Spesifikasi *design system* yang berlaku di repositori ini, ditulis terhadap kode yang
benar-benar ada. Setiap token dan utility di bawah dapat dibaca di `app/globals.css`
kecuali yang ditandai lain.

**Audiens:** engineer yang menambah komponen, dan desainer yang perlu tahu token mana
yang tersedia sebelum meminta yang baru.

**Rujukan PRD:** Seksi 9 (UX, Visual, Interaction), `DEC-001`, `DEC-002`, `DEC-003`,
`ACC-001`…`ACC-003`, `NFR-002`, `NFR-003`.

> **Pembaruan 23 Des 2026:** beranda, halaman artikel, header, dan footer memakai desain
> **Sampul dan Rubrik** ([ADR-0009](adr/0009-sampul-dan-rubrik.md)). Bagian §2, §3, §4, dan
> §8 sudah mengikuti. Halaman indeks (`/stories`, `/videos`, `/bicara-melodi`, `/discover`)
> menyusul pada hari yang sama; polanya ada di §5.8. `ArticleCards`, `StoriesGrid`,
> `VideoRow`, `WatchButton`, serta utility tirai, bingkai, garis tautan, dan outline
> yang hanya dipakai di sana sudah dihapus.
> `TopNews`, `Originals`, `DiscoverNews`, `SectionBar`, `PillarCards`, `SubmitLink`, dan
> menu hamburger sudah dihapus.

---

## 1. Prinsip

Empat prinsip yang menjelaskan hampir semua keputusan di bawah.

1. **Struktur diungkap oleh garis, bukan oleh bayangan.** Garis rambut `1px` adalah
   perangkat pembentuk utama. Kartu tidak mengambang; kartu dipisahkan.
2. **Sudut tajam, tanpa pengecualian.** `border-radius: 0`. Elemen bulat hanya
   dua: tombol Play melingkar pada baris video dan titik rekam di panel modal.
3. **Bayangan keras, bukan kabur.** Offset tanpa blur, mis. `6px 6px 0 #0d0d0d`.
   Tidak ada `box-shadow` dengan `blur > 0` di mana pun.
4. **Kontras tipografi, bukan dekorasi.** Hierarki dibangun dari pertentangan serif
   miring melawan *sans* tebal huruf besar, bukan dari warna atau bingkai berlebih.

---

## 2. Arsitektur Token

Tiga lapis, tetapi lapisnya sengaja tipis. Ini design system kecil, dan menambah lapis
tanpa kebutuhan nyata justru memperburuknya.

| Lapis | Isi | Di mana |
|---|---|---|
| **Primitif** | Nilai mentah: `#0d0d0d`, `#f6f5f2`, `#1b3b2b`, `cubic-bezier(0.16, 1, 0.3, 1)` | `@theme` di `app/globals.css` |
| **Semantik** | Peran yang dipakai komponen: `ink`, `paper`, `forest`, `--font-sans`, `--font-display`, `--ease-editorial` | `@theme` |
| **Komponen** | Tidak ada token komponen terpisah. Pola perilaku hidup sebagai `@utility` bernama, bukan sebagai variabel | `@utility` di `app/globals.css` |

**Keputusan sadar:** lapis komponen tidak dibuat sebagai variabel CSS. Pada proyek
seukuran ini, satu utility bernama per perilaku lebih mudah dibaca danlebih sedikit
bergerak daripada menyebar nilai ke variabel per-komponen.

### 2.1 Sumber kebenaran dan propagasinya

`app/globals.css` adalah **satu-satunya** tempat token dan utility didefinisikan. Tidak
ada berkas tema terpisah dan tidak ada token JSON. Mengubah satu nilai di blok `@theme`
mengubah seluruh situs, karena setiap komponen memakai utility Tailwind yang diturunkan
dari token tersebut.

```css
@theme {
  --color-ink: #0d0d0d;
  --color-paper: #f6f5f2;
  --color-forest: #1b3b2b;
  --color-rule: #d9d5cc;
  --color-terakota: #b23f1c;
  --color-kuning: #eab308;

  --font-sans: var(--font-red-hat-text), "Helvetica Neue", Arial, sans-serif;
  --font-display: var(--font-red-hat), "Helvetica Neue", Arial, sans-serif;
  --font-serif: var(--font-source-serif), Georgia, serif;

  --ease-editorial: cubic-bezier(0.16, 1, 0.3, 1);
}
```

Tailwind v4 menghasilkan utility dari token ini, sehingga `bg-ink`, `text-forest`,
`border-ink`, `font-display`, `font-sans`, dan seterusnya tersedia tanpa konfigurasi
tambahan.

---

## 3. Warna

Tiga warna dasar dan dua warna rubrik. Tidak ada skala abu-abu khusus; `neutral-*` bawaan Tailwind
dipakai untuk teks sekunder.

| Token | Nilai | Peran | Di mana dipakai |
|---|---|---|---|
| `ink` | `#0d0d0d` | Tinta utama, garis struktur, permukaan gelap | Teks badan, semua `border-ink`, latar kartu gelap |
| `paper` | `#f6f5f2` | Permukaan kertas majalah | Latar kartu, hover state, background body alternatif |
| `rule` | `#d9d5cc` | Garis rambut editorial | Header, footer, dan section bar |
| `forest` | `#1b3b2b` | Aksen identitas | Tautan aktif, tombol `SUBMIT DEMO`, progress bar, aksen tirai, sampul |
| `terakota` | `#b23f1c` | Warna rubrik Bicara Melodi, dari sofa studionya | Kartu episode, blok episode di artikel. Teks putih |
| `kuning` | `#eab308` | Aksen, dari rak vinyl Samsara | Tombol putar, blok Submit, penanda menu aktif di HP. Selalu dengan teks `ink`, tidak pernah untuk teks di atas putih |

### 3.1 Kontras (`ACC-001`)

| Pasangan | Rasio | Status |
|---|---|---|
| `#0d0d0d` di atas `#ffffff` | ≈ 19.4:1 | Lolos WCAG AAA, memenuhi target PRD ≥ 15:1 |
| `#0d0d0d` di atas `#f6f5f2` | ≈ 18.1:1 | Lolos WCAG AAA |
| `#ffffff` di atas `#1b3b2b` | ≈ 12.4:1 | Lolos WCAG AA; **di bawah target 15:1 PRD** |
| `#ffffff` di atas `#0d0d0d` | ≈ 19.4:1 | Lolos WCAG AAA |

> **Catatan jujur:** target ≥ 15:1 di `ACC-001` dirumuskan untuk pasangan tinta-di-atas-kertas.
> Teks putih di atas `forest` (tombol `SUBMIT DEMO`, latar aktif) mencapai ≈ 12.4:1 —
> kuat dan lolos AA, tetapi tidak mencapai 15:1. Angka di tabel ini dihitung dari nilai
> warna, **belum diukur dengan alat**.

### 3.2 Warna di luar palet — utang yang tercatat

| Nilai | Di mana | Catatan |
|---|---|---|
| `bg-green-50` | `components/DemoPortal.tsx:351` — latar pesan validasi | Bawaan Tailwind, dipakai sebagai *status indicator* |

### 3.3 Hex yang menduplikasi token

`#0d0d0d`, `#1b3b2b`, dan `#f6f5f2` masih muncul sebagai literal di beberapa tempat,
terutama di dalam nilai arbitrary Tailwind seperti `shadow-[4px_4px_0px_#0D0D0D]`.
Ini duplikasi token, bukan token baru. Rujukan `var(--color-ink)` bekerja di dalam
nilai arbitrary Tailwind dan sebaiknya dipakai.

---

## 4. Tipografi

Tiga wajah huruf, masing-masing dengan peran yang tidak tumpang tindih. Latar
keputusannya ada di [ADR-0009](adr/0009-sampul-dan-rubrik.md).

| Slot | Wajah | Peran | Pemuatan | CSS variable |
|---|---|---|---|---|
| `font-sans` | **Red Hat Text** | Label, tombol, navigasi, metadata, angka — default seluruh halaman | *Variable*, normal + italic | `--font-red-hat-text` |
| `font-display` | **Red Hat Display** | Semua judul dan nama artis. Di judul cerita, nama artis `900` dan kalimatnya `400` (`components/ArtistTitle.tsx`) | *Variable*, sumbu bobot penuh | `--font-red-hat` |
| `font-serif` | **Source Serif 4** | Isi artikel (20px, 640px, rata kiri), ringkasan, dan teks pengantar | *Variable*, normal + italic | `--font-source-serif` |

Ketiganya dimuat di `app/layout.tsx` lewat `next/font/google` dengan
`display: "swap"`, lalu dipasang sebagai kelas pada elemen `<html>`.
`app/globals.css` hanya meneruskannya: blok `@theme` memetakan tiap variable ke
satu slot Tailwind dengan fallback `"Helvetica Neue", Arial, sans-serif`.

### 4.1 Aturan pemilihan

| Kebutuhan | Pakai |
|---|---|
| Judul bagian seperti `Top News`, `Stories`, `Discover` | `font-sans` dengan `tracking-tight` (bukan `font-display`) |
| Judul pajang terbesar di halaman (`MELODI SAMSARA`) | `font-display font-black uppercase` |
| Nama artis di indeks wawancara | `font-display` |
| Takarir, catatan, kutipan miring | `font-sans italic` |
| Angka, tanggal, label kategori, chip, kode | `font-sans` — `tabular-nums` untuk kolom angka |

> **Jangan** menaruh teks badan di `font-display`. Judul pajang memakai `font-display`;
> begitu ia turun ke ukuran teks badan, perannya hilang dan hierarkinya kabur.

`font-sans` adalah default; `font-display` dipakai hemat untuk judul besar dan
nama artis.

### 4.2 Urutan pelepasan bobot

Ketiga huruf memuat seluruh sumbu bobot, sehingga elemen memilih bobotnya
sendiri. Konvensi yang dipakai kode saat ini: `300` untuk teks ringan, `400` teks badan,
`600`/`700` penekanan, `800` sub-judul, `900`/`black` judul pajang dan label kecil yang
harus berdiri sendiri.

---

**Judul besar mengikuti tinggi layar.** Ukuran judul halaman memakai
`clamp(min, min(Xvw, Ysvh), maks)` dan foto pembuka dibatasi `svh`, supaya di layar
laptop yang pendek isi halaman sudah kelihatan tanpa scroll.

## 5. Katalog Utility

Ini lapis "komponen" yang sebenarnya di sistem ini. Semuanya `@utility` di
`app/globals.css`. Kolom "Pemakaian" dihitung dari `app/` + `components/`
(33 berkas `.tsx`).

### 5.2 Tampil saat masuk viewport

| Utility | Perilaku |
|---|---|
| `reveal-section` + `is-visible` | `opacity: 0` → `1` dan `translateY(32px)` → `0`, 0.85s dengan `--ease-editorial` |
| `stagger-item` | Animasi `cardEntrance` (`opacity`, `translateY`, `scale`) dengan `animation-delay` dari inline style |

`reveal-section` dipasang lewat `components/motion/Reveal.tsx`, yang memakai
`IntersectionObserver` dan langsung menampilkan konten saat `prefers-reduced-motion`.

> **Aturan yang wajib dipatuhi:** keadaan tersembunyi **tidak boleh** ter-*bake* ke HTML
> server-rendered. SSR harus merender keadaan akhir, dan animasi hanya memperkaya.
> Pelanggaran aturan ini pernah membuat judul permanen tidak terlihat
> (`ARCH-RISK-002`).
>
> `components/motion/RevealText.tsx` sudah mengikuti aturan ini: mask-nya
> di-*arm* di klien dengan `initial={false}`, sehingga HTML hasil server
> memuat judul yang sudah terbaca. `components/motion/Reveal.tsx` **belum** —
> `reveal-section` mulai di `opacity: 0` dan baru menjadi `is-visible` setelah
> `IntersectionObserver` menyala di klien. Akibatnya isi halaman yang
> memakainya tidak terlihat tanpa JavaScript. Halaman indeks sudah tidak memakainya. Lihat temuan terbuka #8 di §11.

### 5.6 Modal

| Utility | Perilaku | Pemakaian |
|---|---|---|
| `modal-backdrop` + `is-open` | `opacity` 0 → 1, `pointer-events` none → auto | 1× (`components/VideoModal.tsx`) |
| `modal-panel` | `translateY(28px) scale(0.96)` → `translateY(0) scale(1)` saat `.is-open` | 1× |

Panel dibatasi `max-h-[calc(100dvh-2rem)]`; stage pemutar 16:9
(`aspect-video`) dengan `max-h-[calc(100dvh-10rem)]`. Video selalu punya
tinggi — tidak runtuh 0 seperti saat stage memakai `flex-1` di panel
auto-height — dan panel tidak pernah meluber dari layar. Diuji 390×844
(iframe 199px), 1280×800 (502px), 360×500 (182px).

### 5.8 Pola halaman indeks

Tiap rubrik punya warna pembuka dan susunan sendiri, mengikuti bentuk kontennya.

| Halaman | Pembuka | Susunan | Komponen |
|---|---|---|---|
| Terkini `/terkini` | Putih, judul berita pembuka raksasa | Pembuka, lima bernomor di pita `paper`, lalu daftar tanggal | `lib/terkini.ts` |
| Baca `/stories` | `forest`, cerita terbaru | Cerita foto: sepasang lebar, lalu baris tiga. Cerita reel: cover 4:5 utuh di samping judul, di pita `paper` | `StoryIndex`, `StoryPager`, `StoryCard` |
| Tonton `/videos` | `ink`, layar pemutar | Satu sesi di layar, dua belas di bawahnya, lalu Shorts dan daftar playlist | `SessionPlayer layout="library"`, `ShortsRail` |
| Simak `/bicara-melodi` | `terakota`, episode terbaru | Season 3 sebagai baris nama dan foto; season lama di pita `ink`, dua kolom | `EpisodePhoto`, `WatchLink`, `VideoModal` |
| Discover `/discover` | `kuning`, kolom cari dan filter | Grup cover: dinding 4:5. Grup clip: rel 9:16, menjadi grid saat grup itu dipilih atau saat mencari | `DiscoverBrowser` |

Aturan yang menyertainya:

- **Kartu adalah satu elemen link** yang membungkus gambar dan teks.
- **Foto cerita memakai `leadImage` 3:2; cover reel tidak dipotong**, karena wajahnya bisa
  berada di mana saja dalam bingkai.
- **Cover Discover tidak mengulang judul** karena judulnya sudah ada di gambar; judul menjadi
  `alt`. Cover persegi tampil utuh (`object-contain`). Reel tetap diberi judul.
- **`WatchLink` menyimpan `href` YouTube asli** supaya tetap berfungsi tanpa JavaScript.
- **Halaman yang ditinggalkan tetap ada di DOM** (disembunyikan Next). Pemutar video harus
  berhenti di *cleanup* efeknya, dan selektor CSS yang memeriksa isi `<main>` harus
  mengabaikan halaman yang tersembunyi.

### 5.9 Thumbnail YouTube — `<img>` biasa, bukan `next/image`

`components/YoutubeThumb.tsx` adalah satu-satunya cara thumbnail video masuk ke
situs, dan pilihan itu disengaja:

| Aspek | Nilai |
|---|---|
| Elemen | `<img>` biasa, **bukan** `next/image` |
| Alasan | Cache optimizer Vercel menahan gambar remote hampir setahun; thumbnail yang artis ganti di YouTube akan basi di situs selama berbulan-bulan |
| `srcset` | `mqdefault.jpg 320w`, `hqdefault.jpg 480w`, `maxresdefault.jpg 1280w` |
| `sizes` | Per slot: `(min-width: 640px) 224px, 176px` di baris video, `160px` di indeks wawancara, `100vw` sebagai default komponen |
| Fallback | `maxresdefault` → `sddefault` → `hqdefault`; `maxres` hilang untuk unggahan di bawah 1080p dan jawabannya 404, bukan fallback otomatis |
| Placeholder | Setelah semua varian gagal: kotak `bg-neutral-800` dengan teks mono "poster tidak tersedia" — bukan ikon gambar rusak |
| Aksesibilitas | `alt=""` (dekoratif); tombolnya yang membawa nama, lewat `aria-label="Putar <judul>"` |

`sizes` adalah bagian dari kontrak: kalau `sizes` salah, peramban memilih varian
terlalu kecil dan gambar pecar. Setiap pemanggil wajib mengisinya.

---

## 6. Aturan Interaksi yang Dikunci

Ini diminta secara eksplisit dan **tidak boleh** diganti dengan perilaku generik.

| Aturan | Perilaku | Status |
|---|---|---|
| `DEC-002` | Tajuk hierarki dan strip kategori dengan `—` saat hover | **Dibatalkan** 23 Des 2026; utility-nya dihapus |
| `DEC-003` | Baris video dengan gugus `[ ▶ ] — [ WATCH ]` saat hover | **Diganti** 23 Des 2026 oleh `SessionPlayer` (§5.8) |
| Seksi 9.3C | Tirai gelap dan bingkai siku saat hover thumbnail artikel | **Dihapus** 23 Des 2026 |
| Kartu satu link | Seluruh area kartu bisa diklik, termasuk teks | Terimplementasi (`StoryCard`, `StoryIndex`, `DiscoverBrowser`) |

### 6.1 Aksesibilitas fokus (`ACC-002`) — sudah tertutup

Gap `:focus` yang pernah tercatat **sudah ditutup**. `app/globals.css` kini
memuat:

- `:focus-visible` global (`outline: 2px solid var(--color-forest)`), jadi
  setiap elemen interaktif punya satu indikator fokus yang sama;
- garis bawah judul kartu muncul saat hover; fokus keyboard ditandai oleh garis luar
  global di atas, jadi tidak ada isi yang hanya muncul saat tetikus melayang.

### 6.2 Pola tombol dan CTA

Tombol di situs ini tidak memakai `border-radius` kecuali tombol Play, dan
tidak memakai `box-shadow` kabur. Pola yang benar-benar dipakai:

| Pola | Lokasi | Kelas inti |
|---|---|---|
| CTA utama hijau | `SubmitLink` di `components/SiteHeader.tsx`, dipakai di nav desktop | `bg-forest px-3.5 py-1.5 font-bold text-white`, hover `bg-ink` + `hover:shadow-[3px_3px_0px_#0D0D0D]` |
| CTA utama hitam | Nav mobile (`components/SiteHeader.tsx`) dan tombol kirim demo (`components/DemoPortal.tsx`) | `bg-ink … text-white`, hover `bg-forest` |
| Tautan seksi | `SectionHeading`, `StoryPager` | Teks tebal bergaris bawah 2px, tinggi sentuh minimal 44px, tanpa panah |
| Filter Discover | `components/DiscoverBrowser.tsx` | Tombol teks setinggi 44px; yang aktif bergaris bawah `ink` 3px dan memakai `aria-pressed` |
| Tombol hamburger | `components/SiteHeader.tsx` | `border border-ink px-2.5 py-1 text-xs font-bold uppercase`, hover `bg-ink hover:text-white` |

Aturan turunan: CTA memakai huruf kapital (`uppercase`) + `tracking-wider` +
`font-bold`; warna `forest` untuk aksi utama, `ink` untuk aksi sekunder; dan
semua CTA punya bentuk yang sama — kotak tajam dengan garis `border-ink` tebal.

---

## 7. Gerak

| Aspek | Nilai |
|---|---|
| Kurva utama | `--ease-editorial` = `cubic-bezier(0.16, 1, 0.3, 1)` — *ease-out* kuat, terasa seperti berhenti, bukan memantul |
| Durasi | `0.3s`–`0.45s` untuk state hover; `0.5s`–`0.85s` untuk reveal dan tirai |
| Properti | Hanya `transform` dan `opacity` (`NFR-002`). `max-width` dipakai pada reveal gugus aksi dan itu disengaja agar gugusnya benar-benar mengambil ruang |
| Pustaka | `motion` (v14) untuk yang tidak dapat dilakukan CSS: scroll-linked, velocity, pointer-tracking |

### 7.1 Reduced motion (`ACC-003`)

Dua lapis, keduanya wajib:

1. Blok global di `app/globals.css` memaksa durasi animasi dan transisi menjadi `0.01ms`
   dan menampilkan `.reveal-section` serta `.stagger-item`.
2. `<MotionConfig reducedMotion="user">` di `components/motion/MotionRoot.tsx` membuat
   Motion melepas animasi transform dan layout, sambil mempertahankan *opacity fade*.

**Pengecualian yang disengaja:** nilai scroll-linked seperti parallax adalah `style`
motion value, bukan animasi, sehingga `MotionConfig` tidak menyentuhnya. Komponen yang
menurunkannya wajib memeriksa `useReducedMotion` sendiri — lihat
— `ParallaxImage` **sudah dihapus (22 Okt 2026)**, tidak ada importer.
repo tetapi **tidak dipakai** satu pun halaman saat ini; ia bertahan sebagai
pola yang bisa dipasang kembali.

### 7.2 Jebakan performa yang sudah terukur

| Jebakan | Akibat terukur | Aturan |
|---|---|---|
| Membaca geometri (`scrollWidth`) di dalam *frame loop* | Halaman hanya mendapat **1 rAF per detik**; `IntersectionObserver` berhenti; konten tertahan di `opacity: 0` | Ukur lewat `ResizeObserver`, jangan pernah per frame |
| `transform: scale()` pada wadah gambar | Bitmap di-*raster* pada ukuran layout lalu di-*upscale* → foto tampak buram | Untuk parallax, perbesar kotaknya, jangan skala |
| Kelas Tailwind dari interpolasi string | Utility tidak pernah ter-*generate*; 12 bingkai kartu kolaps ke tinggi nol | Selalu tulis kelas sebagai literal utuh |

---

## 8. Layout

| Aspek | Nilai |
|---|---|
| Bingkai halaman | utility `page-shell`: maksimum `1440px`, padding `clamp(16px, 5vw, 72px)` |
| Pita penuh | `.full-bleed` di dalam `<main>` melepas bingkai; tiap pita memasang `page-shell` sendiri |
| Jarak antar-seksi | `space-y-20` di `<main>` |
| Breakpoint yang dipakai | `sm` 640, `md` 768, `lg` 1024 (Tailwind bawaan) |
| Terbaru di beranda | `lg:grid-cols-[7fr_5fr]`: satu cerita besar, satu sedang, tiga judul |
| Discover di beranda | `grid-cols-2` (6 cover) → `lg:grid-cols-4` (8 cover) |
| Baca `/stories` | `lg:grid-cols-[7fr_5fr]`, lalu `sm:grid-cols-2` → `lg:grid-cols-3`; reel `lg:grid-cols-2` |
| Discover `/discover` | Dinding `grid-cols-2` → `sm:grid-cols-3` → `lg:grid-cols-5`, cover pertama 2×2 di `lg`; clip memakai utility `rail` |
| "Baca lagi" pada detail artikel | `grid-cols-1` → `lg:grid-cols-[5fr_4fr_3fr]`: 3 cerita |
| Tonton `/videos` | Sesi `grid-cols-2` → `lg:grid-cols-3`; playlist sebagai daftar nama |
| Simak `/bicara-melodi` | Baris `lg:grid-cols-[5fr_7fr]`; season lama `sm:grid-cols-2` |
| Pembuka artikel | Foto lebar bila artisnya punya episode Bicara; selain itu judul dan crop cover berbagi dua kolom sama lebar |
| Radius | `0` di mana-mana kecuali tombol Play (`rounded-full`) |
| Garis | `border` = `1px`, `border-2` untuk pemisah struktural antar-seksi |
| Bayangan | Hanya offset keras: `3px 3px`, `4px 4px`, `5px 5px`, `6px 6px 0`, dan `10px 10px 0` di panel modal |

Presisi centering sudah diverifikasi: `main` berada tepat di tengah pada 360/390/768/1280/1440/1920 px.

---

## 9. Pemetaan Design-to-Code

| Konsep desain | Di kode |
|---|---|
| Token primitif & semantik | blok `@theme` di `app/globals.css` |
| Pola perilaku (komponen maya) | `@utility` di `app/globals.css` |
| Wajah huruf | `next/font/google` di `app/layout.tsx` → variable CSS → `@theme` |
| Komponen nyata | `components/*.tsx`: kartu cerita di `StoryCard.tsx` dan `StoryIndex.tsx`, sesi di `SessionPlayer.tsx`, foto episode di `EpisodePhoto.tsx`, modal di `VideoModal.tsx`, thumbnail di `YoutubeThumb.tsx` |
| Kurasi (cari + chip) | `components/KurasiBrowser.tsx` (komponen klien) |
| Aset merek | `components/MelodiAlamLockup.tsx` (`MelodiAlamLockup`) → `public/brand/melodi-alam-lockup-black.png` |
| Primitif gerak | `components/motion/*.tsx` |

Menambah token atau utility baru wajib punya alasan nyata. Memperpanjang daftar tanpa
kebutuhan jelas justru menambah permukaan yang harus dijaga.

---

## 10. Panduan Pemakaian dan Anti-Pola

**Lakukan**

- Pakai token (`bg-ink`, `text-forest`, `border-ink`) alih-alih nilai heksadesimal.
- Tulis kelas Tailwind sebagai literal utuh agar scanner dapat melihatnya.
- Pertahankan `border-radius: 0` dan bayangan keras.
- Uji komponen baru pada `prefers-reduced-motion: reduce`.
- Cek juga dengan keyboard, bukan hanya tetikus — dan jangan menghapus pasangan
  `:focus-within` yang sudah ada.
- Bungkus seluruh kartu dengan **satu** elemen link, bukan tautan pada judul
  saja. Kalau sebuah kartu memang butuh dua tujuan (mis. ke artikel dan ke
  Instagram), jadikan itu **dua** kartu, bukan satu kartu dengan dua tautan
  yang saling menimpa.
- Pakai `next/image` untuk gambar Sanity dan gambar lokal; **jangan** untuk
  thumbnail YouTube (§5.9).
- Isi frame 4:5 dengan `object-cover` untuk SEMUA kartu pilar — tidak ada lagi baris khusus reel.
- Menambah `rounded-*` pada kartu, bingkai, atau kolom formulir.
- Menambah `shadow-*` yang kabur.
- Menaruh teks badan pada `font-display`.
- Menyembunyikan konten di HTML server-rendered lalu berharap animasi akan
  memunculkannya.
- Membangun nama kelas lewat interpolasi string.
- Membaca geometri di dalam loop animasi.
- Memperkenalkan keluarga huruf baru tanpa ADR.
- Memakai `next/image` untuk thumbnail YouTube.

---

## 11. Temuan Terbuka

| # | Temuan | Dampak | Status |
|---|---|---|---|
| 1 | ~~`editorial-paper` dipakai tetapi tidak pernah didefinisikan~~ | — | **Tertutup.** `@utility editorial-paper` sekarang ada di `app/globals.css:138` (latar = token `paper`). Dipakai 2× (`app/(site)/bicara-melodi/page.tsx`, `components/DemoPortal.tsx`) |
| 2 | ~~Nol selektor `:focus*`~~ | — | **Tertutup.** `:focus-visible` global + 8 pasangan `:focus-within` |
| 3 | `bg-green-50` di `components/DemoPortal.tsx` | Warna di luar palet. Butuh keputusan merek | **Terbuka** |
| 4 | `#0d0d0d` / `#1b3b2b` masih berupa literal di beberapa nilai arbitrary (`shadow-[4px_4px_0px_#0D0D0D]`, `shadow-[10px_10px_0px_#1B3B2B]`) | Duplikasi token → risiko drift saat token berubah | **Terbuka** |
| 5 | Target kontras `ACC-001` ≥ 15:1 tidak terpenuhi untuk teks putih di atas `forest` (≈ 12.4:1) | Lolos WCAG AA; PRD perlu disesuaikan atau warna aksen ditinjau | **Terbuka** |
| 6 | Belum ada pengukuran kontras otomatis maupun uji regresi visual | Klaim kontras di dokumen ini berasal dari nilai warna, bukan pengukuran | **Terbuka** |
| 7 | ~~Utility tanpa pemakai (`dash-reveal-*`, `text-outline-ink`, `eq-bar`)~~ | — | **Tertutup.** Dihapus 23 Des 2026 |
| 8 | ~~Isi `/stories` dan `/discover` tidak terlihat tanpa JavaScript~~ | — | **Tertutup** untuk halaman indeks: tidak lagi memakai `reveal-section`. Halaman lain yang memakai `Reveal` masih terpengaruh |

---

## Catatan Verifikasi

> Arsip pemeriksaan 21 Oktober 2026, sebelum desain Sampul dan Rubrik. Komponen dan utility
> yang disebut di sini sebagian sudah dihapus; keadaan sekarang ada di §5.8.

**Diperiksa dengan membaca kode (21 Okt 2026):** `app/globals.css` secara utuh
(**481 baris — 20 `@utility`, 2 `@keyframes`, 1 blok `@media`**), seluruh
`components/*.tsx` dan `app/(site)/**/*.tsx` (**33 berkas `.tsx`**),
`next.config.ts`, dan `lib/site.ts`.

**Dihitung:** rasio kontras dari nilai heksadesimal token. **Tidak diukur dengan alat**
seperti axe atau pemeriksa kontras.

**Terverifikasi dari kode:**

- `editorial-paper` **sudah didefinisikan** (`app/globals.css:138`) dan dipakai 2×.
- `:focus-visible` global ada (1) dan pasangan `.group:focus-within` ada (8).
- `text-green-400` 2×, `bg-green-400` 1×, `bg-green-50` 1×, `red-600` 1×.
- `font-sans` adalah default; `font-display` dipakai untuk judul besar. Tidak ada lagi `font-mono`/`font-serif`.
- Pemakaian utility: `nav-link-anim` 13×, `editorial-img` 5×, `reveal-section` 2×,
  `stagger-item` 3×, `corner-frame` 2×, `hover-reveal-box` 2×, `hover-reveal-tag` 2×,
  `hover-reveal-curtain` 1×, `video-action-reveal` 1×, `modal-panel` 1×,
  `brutalist-card` 1×, `text-outline-muted` 2×.
- **Dipakai 0×:** `text-outline-ink`, `dash-reveal-item`, `dash-reveal-prefix`,
  `eq-bar`.
- `rounded-*` hanya 2×: tombol Play (`components/VideoRow.tsx`) dan titik rekam
  modal. `shadow-*` semuanya offset keras tanpa blur.
- Nol rujukan `Plus_Jakarta_Sans` yang tersisa.

**Pola kartu diverifikasi dari kode:** `TopNews` dan `ArticleCard` memakai satu
`<Link>`; `PillarCard` memakai satu `<a>`; `VideoRow` bukan satu
link dan memakai `WatchButton` + `WatchLink`. Sampul artikel dan pilar memakai
`aspect-[4/5]` + `object-cover`.

**Thumbnail YouTube diverifikasi dari kode:** `components/YoutubeThumb.tsx`
memakai `<img>` biasa dengan `srcset` 320w/480w/1280w, `sizes` per slot, dan
fallback `maxresdefault → sddefault → hqdefault` sebelum menampilkan placeholder.

**Diverifikasi di peramban:** presisi centering dan ketiadaan overflow horizontal pada
360/390/768/1280/1440/1920 px di enam route (hasil pengukuran sebelumnya, belum
diulang pada fase ini); `prefers-reduced-motion` tidak diuji dengan
pengaturan OS nyata, hanya blok CSS-nya dibaca.

**Tidak diverifikasi pada fase ini:** rasio kontras diukur dengan alat; rendering
sebenarnya dari `next/font`; perilaku `hover-reveal-*` di peramban nyata.

---

## Open Questions

1. ~~**`editorial-paper`** — didefinisikan atau dihapus?~~ **Selesai.** Sudah
   didefinisikan sebagai `@utility` dengan latar token `paper`.
2. ~~**Warna aksen hijau** (`text-green-400`, `bg-green-400`)~~ **Selesai.** Komponen yang
   memakainya sudah dihapus.
3. **Target kontras `ACC-001`** — apakah ≥ 15:1 berlaku untuk semua pasangan, atau
   hanya tinta-di-atas-kertas? Saat ini tombol `forest` berada di ≈ 12.4:1.
4. **Aset merek** — `LOGO2/Melodi Alam Logo Only - Color.png` memuat medallion
   (1042×1057) plus dua pita terpisah: garis hijau 226×14 dan wordmark 637×51. Build
   hanya mengambil pita medallion, dan hanya untuk ikon app. Apakah dua pita itu
   bagian dari sistem lockup (versi stacked) yang perlu direproduksi?
5. ~~**Wordmark** — aslinya emas `#c2ac7a`; header memakai varian `ink` karena emas terlalu
   pudar di atas putih. Apakah recolor ini disetujui sebagai warna merek?~~ **Selesai.**
   Logo Melodi Alam direproduksi apa adanya dari
   `LOGO2/Melodi Alam Text Logo - Black.png`, dan halaman merender lockup penuh
   (medallion + wordmark) di masthead dan kedua blok footer — bukan potongan teks.
   `public/brand/` hanya berisi satu berkas, `melodi-alam-lockup-black.png`; seluruh
   varian recolor dan crop terpisah dihapus.
6. ~~**Utility tanpa pemakai**~~ **Selesai.** Dihapus 23 Des 2026.
7. **`reveal-section` tanpa JavaScript** — halaman indeks sudah tidak memakainya. Halaman
   lain yang memakai `Reveal` masih mulai di `opacity: 0`.

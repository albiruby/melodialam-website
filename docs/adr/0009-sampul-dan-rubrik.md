# ADR-0009 — Desain "Sampul dan Rubrik" untuk beranda dan halaman artikel

| Atribut | Nilai |
|---|---|
| **Status** | `DITERIMA` — terimplementasi di beranda, halaman artikel, header, dan footer |
| **Tanggal** | 23 Desember 2026 |
| **Menggantikan** | ADR-0007 (tipografi), susunan beranda di `landing-page-2026-10-28.md` |

## Konteks

Beranda lama menata semua rubrik dengan bentuk kartu yang mirip, dan cover Instagram
yang sudah memuat judul dipasang lagi di sebelah judul yang sama. Padahal satu artis
sering punya cerita, sesi Melodi Samsara, dan episode Bicara Melodi sekaligus, dan
ketiganya tidak pernah saling terhubung di situs.

## Keputusan

1. **Beranda dibuka oleh sampul satu artis** dengan tiga pintu: Baca, Tonton, Simak.
2. **Tiap rubrik punya bentuk sendiri**: judul bertingkat untuk cerita, layar lebar untuk
   Samsara, seri berwarna untuk Bicara, rel vertikal untuk Shorts, dinding cover untuk
   Discover.
3. **Menu memakai kata kerja yang sama dengan sampul**: Baca, Tonton, Simak, Discover.
   Drawer dihapus; tautan lain ada di footer.
4. **Dua warna baru dari ruang syuting**: `terakota` (sofa) dan `kuning` (rak vinyl).
5. **Tiga huruf**: Red Hat Display untuk judul, Red Hat Text untuk UI, Source Serif 4
   untuk teks yang dibaca panjang.

## Aturan otomatis

| Hal | Aturan | Kode |
|---|---|---|
| Siapa di sampul | Episode Bicara teratas (urutan Studio) yang artisnya juga punya cerita dan sesi CMS. Kalau tidak ada, cerita terbaru | `lib/home.ts` |
| Penghubung artis | Nama artis utuh di judul cerita, peka huruf besar-kecil | `lib/artist-match.ts` |
| Foto sampul dan kartu Bicara | Pita tengah thumbnail YouTube, di antara logo dan tulisan | `components/EpisodePhoto.tsx` |
| Foto cerita | Crop 3:2 dari atas cover, di atas tulisannya | `leadImage` di `lib/articles.ts` |

## Konsekuensi

- Redaksi mengganti sampul dengan menaikkan urutan episode di Studio, tanpa kode.
- Thumbnail Bicara dengan template lain bisa menampilkan sebagian tulisannya.
- Foto sampul terbatas pada thumbnail 1280×720. Foto asli butuh field baru di Studio.
- Shorts belum ada di CMS; daftarnya dikurasi di `lib/shorts.ts`.
- Judul episode di CMS memakai huruf kapital semua. Versi huruf biasanya ditulis di
  `lib/interviews.ts`; episode yang belum terdaftar tampil sesuai CMS.
- `/stories`, `/videos`, `/bicara-melodi`, dan `/discover` dibuka dengan warna rubriknya
  dan punya susunan masing-masing (`docs/DESIGN-SYSTEM.md` §5.8). Tentang dan Submit
  memakai huruf, header, dan footer baru, tetapi tata letaknya belum berubah.
- Thumbnail Bicara yang tulisannya lebih tinggi dari template didaftarkan di
  `HIGH_LETTERING` (`components/EpisodePhoto.tsx`).

# Hardening P1 — 4 Desember 2026

Catatan ini menutup tiga item P1 dari tinjauan pentest 4 Desember 2026. Isinya
hanya yang sudah ada di kode dan sudah diverifikasi; item yang masih menunggu
provisioning ditandai `RENCANA` dan tidak boleh dibaca sebagai kontrol aktif.

## 1. security.txt

- `public/.well-known/security.txt` menerbitkan `Contact`, `Expires`,
  `Canonical`, `Policy`, dan `Preferred-Languages`.
- `/security.txt` dialihkan permanen (`308`) ke `/.well-known/security.txt`.
- `Policy` menunjuk ke bagian "Melaporkan masalah keamanan" di `/privasi#keamanan`.
- Smoke test memeriksa status `200`, tipe `text/plain`, adanya `Contact:` dan
  `Canonical:`, serta `Expires` yang belum lewat.

`Canonical` dan `Policy` masih memakai origin `melodialam-website.vercel.app`.
Keduanya harus diperbarui saat `melodialam.id` sudah terpasang.

## 2. Pelaporan pelanggaran CSP

- Header `Reporting-Endpoints: csp-endpoint="…/api/csp-report"` dikirim bersama
  CSP. Policy memakai `report-to csp-endpoint` untuk browser modern dan
  `report-uri /api/csp-report` sebagai fallback.
- `POST /api/csp-report` menerima dua bentuk laporan: `application/csp-report`
  (CSP2) dan `application/reports+json` (Reporting API).
- Batas: 30 laporan/menit per klien, body maksimum 16 KB yang dibaca sebagai
  stream, dan maksimum 5 pelanggaran per permintaan.
- Sebelum masuk log, laporan dinormalisasi: query string dan fragment dibuang
  dari URL, nama direktif dibatasi 80 karakter, URL dibatasi 300 karakter.
  Body mentah tidak pernah dicatat.
- Jawaban `204` untuk laporan yang diterima, `400` untuk JSON rusak, `413` untuk
  body berlebih, `429` untuk klien yang melampaui batas.

Tujuan: pelanggaran CSP yang nyata (misalnya host baru yang belum masuk
allow-list) terlihat di runtime log Vercel, bukan hilang diam-diam.

## 3. Byline artikel

- Schema `article` di Studio punya field `author` (wajib, maksimum 80 karakter,
  nilai awal `Redaksi Melodi Alam`).
- 15 artikel di dataset `production` sudah di-backfill; query anonim
  memverifikasi 15/15 punya `author` tidak kosong.
- Halaman artikel menampilkan `Oleh <author>`, Open Graph `article:author`, dan
  JSON-LD `author`. Nama desk redaksi menjadi `Organization`; nama penulis
  perorangan menjadi `Person`.

## Verifikasi

- `npm run lint`, `npx tsc --noEmit`: lolos.
- `npm test`: 73 tes lolos (termasuk 5 tes normalisasi laporan CSP).
- `npm run build`, `npm run test:e2e`: lolos.
- `node scripts/smoke.mjs`: semua pemeriksaan lulus, termasuk security.txt,
  redirect, header CSP, dan endpoint laporan.

## Yang masih menunggu pemilik / provisioning (`RENCANA`)

1. **Rate limit global.** `lib/rate-limit.ts` sudah memakai Redis bila
   `KV_REST_API_URL`/`KV_REST_API_TOKEN` atau
   `UPSTASH_REDIS_REST_URL`/`UPSTASH_REDIS_REST_TOKEN` tersedia. Tanpa itu
   pembatasnya per-instance. Perlu store KV/Upstash lalu isi environment
   production.
2. **Uptime monitoring.** Arahkan monitor eksternal ke `/api/health`; endpoint
   sudah menjawab `{ ok, sanity }` dan mengembalikan `503` saat Sanity tidak
   terjangkau.
3. **Error tracking.** Belum ada Sentry atau layanan setara. Log runtime Vercel
   tetap tersedia, tetapi tidak ada alerting.
4. **Backup terjadwal + uji restore.** `npm run backup` sekarang memakai
   `sanity datasets export`, jadi tarball berisi dokumen **dan** berkas aset.
   Backup 4 Desember 2026: `production.tar.gz` 15,2 MB (116 dokumen, 105 gambar)
   dan `submissions.tar.gz` 4 dokumen. Validasi arsip: 0 baris NDJSON rusak dan
   105/105 gambar ada. Import ke dataset sementara belum bisa dijalankan karena
   kuota dataset akun Sanity sudah penuh (`production` + `submissions`); perlu
   naikkan plan atau pakai jendela maintenance. Penjadwalan dan pemindahan ke
   penyimpanan luar mesin masih manual.
5. **P0 yang belum ditutup.** Dataset `submissions` masih perlu dijadikan
   privat di Sanity Console, audio demo perlu dipindah ke Blob privat dengan
   signed URL, dan domain `melodialam.id` perlu didaftarkan.

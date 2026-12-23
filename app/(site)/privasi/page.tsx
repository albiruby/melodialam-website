import Link from "next/link";
import { LegalPage } from "@/components/LegalPage";
import { pageMetadata } from "@/lib/page-metadata";
import { getSiteSettings } from "@/lib/site-settings";

/**
 * What happens to the data a visitor hands over.
 *
 * Written from the code, not from a template: every sentence here describes
 * something this site actually does. If the pipelines change, this page has to
 * change with them — a privacy page that drifts from the code is worse than
 * none, because it is a promise that is no longer true.
 *
 * Not legal advice. It is the honest description an editor can publish today,
 * and the place a lawyer would start.
 */
export const metadata = pageMetadata({
  title: "Kebijakan Privasi",
  description:
    "Data apa yang dikumpulkan Melodi Alam saat kamu mengirim demo, di mana disimpan, siapa yang bisa melihatnya, dan bagaimana meminta penghapusan.",
  path: "/privasi",
});

export default async function PrivacyPage() {
  const settings = await getSiteSettings();

  return (
    <LegalPage
      title="Kebijakan Privasi"
      updated={{ iso: "2026-10-24", label: "24 Oktober 2026" }}
      intro={
        <p>
          Halaman ini menjelaskan data apa yang dikumpulkan situs Melodi Alam, untuk apa,
          di mana disimpan, dan siapa yang bisa melihatnya. Isinya mengikuti apa yang
          benar-benar dilakukan situs — bukan contoh template.
        </p>
      }
      sections={[
        {
          id: "data-demo",
          title: "Yang kami terima saat kamu mengirim demo",
          body: (
            <>
              <p>Formulir <Link href="/submit">Submit Karya</Link> meminta:</p>
              <ul>
                <li>nama band atau solois, kota asal, judul lagu atau EP</li>
                <li>genre, program tujuan, tautan streaming atau EPK</li>
                <li>cerita singkat di balik lagu</li>
                <li>
                  <strong>kontak manajer</strong> — nomor WhatsApp atau alamat email
                </li>
                <li>
                  <strong>berkas audio</strong> (opsional, maksimal 25 MB: mp3, wav, atau ogg)
                </li>
              </ul>
              <p>
                Kontak, audio, tautan EPK, dan cerita lagu tidak ditampilkan di
                halaman publik. Nama band, kota, genre, dan tujuan kurasi baru
                tampil setelah redaksi menyetujui karya itu.
              </p>
            </>
          ),
        },
        {
          id: "penyimpanan",
          title: "Di mana data itu disimpan",
          body: (
            <>
              <ul>
                <li>
                  <strong>Sanity</strong> — kiriman demo dan kontak manajer masuk ke dataset
                  privat yang hanya bisa dibaca dengan kunci server. Kontak disimpan sebagai
                  dokumen terpisah, sehingga tidak pernah ikut terbaca di daftar antrean.
                </li>
                <li>
                  <strong>Vercel Blob</strong> — berkas audio yang kamu unggah disimpan di
                  penyimpanan berkas Vercel, dan hanya tautannya yang dicatat di kiriman.
                </li>
                <li>
                  <strong>Vercel</strong> — situs ini dijalankan di Vercel, yang mencatat log
                  teknis permintaan (alamat IP, waktu, status) untuk keperluan operasional.
                </li>
              </ul>
            </>
          ),
        },
        {
          id: "akses",
          title: "Siapa yang bisa melihatnya",
          body: (
            <>
              <p>
                Hanya tim redaksi Melodi Alam yang punya akses ke Studio. Kiriman tidak
                pernah tampil di antrean publik selama statusnya belum disetujui, dan kontak
                manajer tidak pernah ditampilkan di halaman mana pun.
              </p>
              <p>
                Bila notifikasi email aktif, ringkasan kiriman dikirim ke alamat redaksi
                melalui Resend. Layanan itu memproses isi email sesuai kebijakannya sendiri.
              </p>
            </>
          ),
        },
        {
          id: "masa-simpan",
          title: "Berapa lama disimpan",
          body: (
            <>
              <p>
                Kiriman disimpan selama masih ditinjau atau selama karyanya masih dipakai
                untuk liputan. Kiriman yang tidak dipilih tetap tersimpan sampai kamu meminta
                penghapusan — kami belum menerapkan masa simpan otomatis, dan itu kami
                tulis apa adanya daripada menjanjikan yang belum berjalan.
              </p>
            </>
          ),
        },
        {
          id: "hak-kamu",
          title: "Hak kamu",
          body: (
            <>
              <p>
                Kamu bisa meminta salinan, koreksi, atau penghapusan data yang kamu kirim —
                termasuk berkas audio. Kirim permintaan dari alamat email yang kamu pakai saat
                mengirim, ke{" "}
                <a href={`mailto:${settings.contactEmail}`}>
                  {settings.contactEmail}
                </a>
                . Kami akan menghapus kiriman, kontak, dan berkas audionya.
              </p>
            </>
          ),
        },
        {
          id: "cookie",
          title: "Cookie dan analitik",
          body: (
            <>
              <p>
                Situs ini tidak memasang cookie iklan dan tidak membuat profil pembaca. Bila
                analitik Vercel dinyalakan, ia menghitung kunjungan tanpa cookie dan tanpa
                melacakmu antar situs.
              </p>
            </>
          ),
        },
        {
          id: "pertanyaan",
          title: "Pertanyaan",
          body: (
            <>
              <p>
                Untuk pertanyaan tentang halaman ini atau data yang kamu kirim, hubungi{" "}
                <a href={`mailto:${settings.contactEmail}`}>
                  {settings.contactEmail}
                </a>
                . Untuk kerja sama, alamatnya{" "}
                <a href={`mailto:${settings.partnerEmail}`}>
                  {settings.partnerEmail}
                </a>
                .
              </p>
            </>
          ),
        },
        {
          id: "keamanan",
          title: "Melaporkan masalah keamanan",
          body: (
            <>
              <p>
                Kalau kamu menemukan celah keamanan di situs ini, kirim laporan ke{" "}
                <a href={`mailto:${settings.contactEmail}`}>
                  {settings.contactEmail}
                </a>{" "}
                dengan langkah reproduksi dan dampaknya. Jangan menguji dengan data orang
                lain, menyerang layanan, atau mengunduh data yang bukan milikmu. Kami
                membaca setiap laporan dan akan mengonfirmasi penerimaannya.
              </p>
            </>
          ),
        },
      ]}
      note={
        <>
          Halaman ini bukan nasihat hukum. Ia menjelaskan praktik situs ini; sebelum
          dipakai untuk keperluan formal, mintakan peninjauan ke penasihat hukum.
        </>
      }
    />
  );
}

import Link from "next/link";
import { LegalPage } from "@/components/LegalPage";
import { pageMetadata } from "@/lib/page-metadata";
import { getSiteSettings } from "@/lib/site-settings";

/**
 * What a visitor agrees to by using the form.
 *
 * Deliberately short: it states the relationship the site actually has with the
 * work it is sent — moderated, not guaranteed, credited where it is used. Long
 * terms nobody reads protect nobody.
 */
export const metadata = pageMetadata({
  title: "Ketentuan",
  description:
    "Ketentuan pengiriman karya ke Melodi Alam: karya tetap milik pengirim, redaksi memilih dan menyunting, dan tidak ada jaminan tayang.",
  path: "/ketentuan",
});

export default async function TermsPage() {
  const settings = await getSiteSettings();

  return (
    <LegalPage
      title="Ketentuan"
      updated={{ iso: "2026-10-24", label: "24 Oktober 2026" }}
      sections={[
        {
          id: "hak-cipta",
          title: "Karya tetap milikmu",
          body: (
            <>
              <p>
                Mengirim demo tidak memindahkan hak cipta. Lagu, rekaman, dan tulisan tetap
                milik kamu atau band kamu. Kami tidak mengklaim kepemilikannya.
              </p>
            </>
          ),
        },
        {
          id: "izin",
          title: "Yang kamu izinkan saat mengirim",
          body: (
            <>
              <p>Dengan menekan tombol kirim, kamu memberi redaksi Melodi Alam izin untuk:</p>
              <ul>
                <li>mendengarkan dan meninjau karya yang dikirim;</li>
                <li>
                  menulis tentang karya itu — esai, catatan rilis, atau wawancara — dan
                  menampilkannya di situs ini serta kanal resmi Melodi Alam;
                </li>
                <li>
                  memuat kutipan singkat karya (misalnya beberapa detik audio) sebagai
                  pelengkap tulisan, dengan kredit kepada kamu;
                </li>
                <li>menyunting tulisan yang kamu kirim untuk panjang dan kejelasan.</li>
              </ul>
              <p>
                Izin ini tidak eksklusif: kamu tetap bebas mengirim karya yang sama ke media
                lain.
              </p>
            </>
          ),
        },
        {
          id: "penayangan",
          title: "Tidak ada jaminan tayang",
          body: (
            <>
              <p>
                Setiap kiriman ditinjau manusia, dan tidak semuanya dipilih. Kami tidak
                menjanjikan waktu tinjauan tertentu, dan tidak mengirim balasan ke setiap
                kiriman. Kalau karyamu dipilih, redaksi akan menghubungi lewat kontak yang
                kamu cantumkan.
              </p>
            </>
          ),
        },
        {
          id: "larangan",
          title: "Yang tidak boleh dikirim",
          body: (
            <>
              <p>
                Kirim hanya karya yang kamu berhak kirimkan. Jangan mengirim materi milik
                orang lain tanpa izin, rekaman yang belum dirilis tanpa persetujuan label,
                atau apa pun yang melanggar hukum. Kiriman seperti itu kami hapus.
              </p>
            </>
          ),
        },
        {
          id: "data",
          title: "Data yang kamu berikan",
          body: (
            <>
              <p>
                Data yang dikumpulkan formulir dijelaskan di{" "}
                <Link href="/privasi">
                  Kebijakan Privasi
                </Link>
                , termasuk cara meminta penghapusan.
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
                Hubungi{" "}
                <a href={`mailto:${settings.contactEmail}`}>
                  {settings.contactEmail}
                </a>{" "}
                atau, untuk kerja sama,{" "}
                <a href={`mailto:${settings.partnerEmail}`}>
                  {settings.partnerEmail}
                </a>
                .
              </p>
            </>
          ),
        },
      ]}
      note={
        <>
          Halaman ini bukan nasihat hukum. Sebelum dipakai untuk keperluan formal,
          mintakan peninjauan ke penasihat hukum.
        </>
      }
    />
  );
}

import { DemoPortal } from "@/components/DemoPortal";
import { pageMetadata } from "@/lib/page-metadata";

export const metadata = pageMetadata({
  title: "Submit Karya",
  description:
    "Kirim demo lagu band atau solois kamu ke redaksi Melodi Alam untuk review artikel, rekomendasi Instagram, atau tampil di panggung Melodi Samsara.",
  path: "/submit",
  image: "/og-submit.png",
});

const SECTIONS = [
  {
    title: "Bisa jadi",
    items: [
      "Review artikel dan rekomendasi Instagram",
      "Live at Melodi Samsara",
      "Tamu podcast Bicara Melodi",
    ],
  },
  {
    title: "Siapkan",
    items: [
      "Link streaming atau EPK",
      "Cerita singkat di balik lagunya",
      "Kontak WhatsApp atau email manajer",
      "File audio kalau ada: MP3, WAV, atau OGG, maksimal 25 MB",
    ],
  },
];

/** The open call: a short masthead, then the form straight away. */
export default function SubmitPage() {
  return (
    <div className="full-bleed">
      <header className="bg-kuning text-ink">
        <div className="page-shell grid items-end gap-x-[5vw] gap-y-4 masthead lg:grid-cols-[7fr_5fr]">
          <h1 className="-ml-[0.04em] font-display text-[clamp(3.5rem,min(10vw,16svh),9rem)] leading-[0.92] font-black tracking-[-0.05em]">
            Submit Karya
          </h1>
          <p className="max-w-[28em] font-serif text-[1.1875rem] leading-[1.45] lg:text-[1.3125rem]">
            Kirim demo band atau solois kamu. Setiap kiriman masuk antrean dengar redaksi Melodi
            Alam dan kurator panggung Samsara Bogor. Terbuka untuk semua kota di Indonesia.
          </p>
        </div>
      </header>

      <div className="page-shell grid gap-x-[5vw] gap-y-12 pt-10 pb-16 lg:grid-cols-[4fr_8fr] lg:pt-12 lg:pb-24">
        <DemoPortal />

        <aside className="space-y-9 lg:order-first">
          {SECTIONS.map((section) => (
            <section key={section.title}>
              <h2 className="mb-3 font-display text-2xl font-black tracking-[-0.02em]">
                {section.title}
              </h2>
              <ul className="border-b border-ink">
                {section.items.map((item) => (
                  <li key={item} className="border-t border-ink py-3 leading-snug">
                    {item}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </aside>
      </div>
    </div>
  );
}

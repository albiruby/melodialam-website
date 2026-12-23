import Image from "next/image";
import Link from "next/link";
import { SectionHeading } from "@/components/SectionHeading";
import { pageMetadata } from "@/lib/page-metadata";
import { EXTERNAL_LINKS, SITE, SUBMIT_NAV } from "@/lib/site";
import { getSiteSettings } from "@/lib/site-settings";

export const metadata = pageMetadata({
  title: "Tentang",
  description:
    "Melodi Alam adalah rumah bagi jurnalisme musik, sesi intim panggung, ruang dengar, dan perangkat audio analog di Indonesia. Bagian dari ekosistem PT Infia Pariwara Nusantara.",
  path: "/tentang",
  image: "/og-tentang.jpg",
});

const DESKS = [
  {
    href: "/stories",
    title: "Baca",
    body: "Esai skena, liputan panggung, catatan wawancara, dan rekomendasi yang ditulis redaksi.",
  },
  {
    href: "/videos",
    title: "Tonton",
    body: "Melodi Samsara, sesi live yang direkam di Bogor, dan Melodi Taman di luar ruang.",
  },
  {
    href: "/bicara-melodi",
    title: "Simak",
    body: "Bicara Melodi, obrolan panjang bersama musisi Indonesia.",
  },
  {
    href: "/discover",
    title: "Discover",
    body: "Fakta musik, lirik, kutipan, rekomendasi, dan clipper dari feed Instagram kami.",
  },
];

const CHANNELS = [
  ...EXTERNAL_LINKS.filter((link) => link.label !== "Samsara Bogor"),
  { href: "/rss.xml", label: "RSS" },
];

/** Who we are, what we make, where it is recorded, and how to reach us. */
export default async function TentangPage() {
  // The two addresses an editor is most likely to change, so they live in the
  // CMS; the rest of the brand copy stays in code.
  const settings = await getSiteSettings();
  const contacts = [
    { label: "Redaksi dan pembaca", email: settings.contactEmail },
    { label: "Kerja sama", email: settings.partnerEmail },
  ];

  return (
    <div>
      <header className="bg-forest text-white lg:grid lg:grid-cols-2">
        <div className="masthead flex flex-col justify-between gap-6 px-[clamp(16px,5vw,72px)] lg:pl-[max(clamp(16px,5vw,72px),calc((100vw-1296px)/2))]">
          <h1 className="-ml-[0.04em] font-display text-[clamp(4rem,min(11vw,20svh),11rem)] leading-[0.86] font-black tracking-[-0.05em]">
            Tentang
          </h1>
          <p className="max-w-[26em] font-serif text-[1.3125rem] leading-[1.45] lg:text-2xl lg:leading-[1.4]">
            {SITE.description}
          </p>
        </div>
        <div className="relative aspect-[3/2] lg:aspect-auto lg:min-h-[min(40vw,640px,68svh)]">
          <Image
            src="/photos/dsc08635.webp"
            alt="Tampak depan Samsara di Bogor, dengan pilar putih dan tangga bata"
            fill
            preload
            fetchPriority="high"
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover"
          />
        </div>
      </header>

      <section
        aria-labelledby="desks-title"
        className="page-shell grid gap-x-[5vw] gap-y-10 py-14 lg:grid-cols-[5fr_7fr] lg:py-24"
      >
        <div>
          <h2
            id="desks-title"
            className="font-display text-[clamp(2.125rem,4.4vw,3.75rem)] leading-none font-black tracking-[-0.03em] text-balance"
          >
            Musik Indonesia, dari dekat
          </h2>
          <div className="mt-6 max-w-[30em] space-y-4 font-serif text-xl leading-[1.55]">
            <p>
              Kami menulis tentang panggung yang baru saja selesai, lagu yang baru dirilis, dan
              orang-orang yang mengerjakannya di belakang layar.
            </p>
            <p>
              Sebagian besar cerita berawal dari feed Instagram kami, lalu dibawa ke sini sebagai
              catatan yang lebih panjang.
            </p>
          </div>
        </div>
        <ul className="border-b border-ink">
          {DESKS.map((desk) => (
            <li key={desk.href} className="border-t border-ink">
              <Link
                href={desk.href}
                className="group grid items-center gap-x-8 gap-y-2 py-5 sm:grid-cols-[2fr_3fr]"
              >
                <h3 className="font-display text-[clamp(2.25rem,3.6vw,3.25rem)] leading-none font-black tracking-[-0.04em] decoration-4 underline-offset-8 group-hover:underline">
                  {desk.title}
                </h3>
                <p className="text-lg leading-snug">{desk.body}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="venue-title" className="bg-ink text-white lg:grid lg:grid-cols-[7fr_5fr]">
        <div className="relative aspect-[3/2] lg:aspect-auto lg:min-h-[min(44vw,640px)]">
          <Image
            src="/photos/dsc08220.webp"
            alt="Ruang dengar Samsara: rak vinyl setinggi dinding mengelilingi meja putar"
            fill
            sizes="(min-width: 1024px) 58vw, 100vw"
            className="object-cover"
          />
        </div>
        <div className="flex flex-col items-start justify-end px-[clamp(16px,5vw,72px)] pt-9 pb-12 lg:py-16 lg:pl-14 lg:pr-[max(clamp(16px,5vw,72px),calc((100vw-1296px)/2))]">
          <h2
            id="venue-title"
            className="font-display text-[clamp(2.5rem,4.6vw,4.25rem)] leading-[0.96] font-black tracking-[-0.04em]"
          >
            Direkam di Samsara
          </h2>
          <p className="mt-5 max-w-[26em] font-serif text-xl leading-normal">
            Samsara Listening Space &amp; Resto di Bogor adalah ruang dengar tempat sesi Melodi
            Samsara direkam.
          </p>
          <address className="mt-6 max-w-[26em] text-lg leading-snug text-white/80 not-italic">
            Jl. Jalak Harupat No.19, RT.04/RW.04, Babakan, Kecamatan Bogor Tengah, Kota Bogor, Jawa
            Barat 16129.
          </address>
          <a
            href="https://www.google.com/maps/search/?api=1&query=Samsara+Listening+Space+%26+Resto+Bogor"
            target="_blank"
            rel="noreferrer"
            className="mt-7 inline-flex min-h-12 items-center bg-kuning px-6 font-bold text-ink transition-colors hover:bg-white focus-visible:outline-kuning"
          >
            Lihat di Google Maps
          </a>
        </div>
      </section>

      <section aria-labelledby="contact-title" className="bg-kuning text-ink">
        <div className="page-shell py-14 lg:py-20">
          <SectionHeading id="contact-title" title="Kontak" />
          <dl className="border-b border-ink">
            {contacts.map(({ label, email }) => (
              <div
                key={label}
                className="grid items-baseline gap-x-[5vw] gap-y-1 border-t border-ink py-5 lg:grid-cols-[3fr_9fr]"
              >
                <dt className="text-lg">{label}</dt>
                <dd>
                  <a
                    href={`mailto:${email}`}
                    className="inline-flex min-h-11 items-center font-display text-[clamp(1.5rem,4.4vw,3.5rem)] leading-[1.15] font-black tracking-[-0.03em] break-words decoration-4 underline-offset-8 hover:underline focus-visible:outline-ink"
                  >
                    {email}
                  </a>
                </dd>
              </div>
            ))}
          </dl>
          <div className="mt-7 flex flex-wrap items-center justify-between gap-x-10 gap-y-6">
            <ul className="flex flex-wrap gap-x-7 font-bold">
              {CHANNELS.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    target={link.href.startsWith("http") ? "_blank" : undefined}
                    rel={link.href.startsWith("http") ? "noreferrer" : undefined}
                    className="flex min-h-11 items-center underline-offset-4 hover:underline focus-visible:outline-ink"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
            <Link
              href={SUBMIT_NAV.href}
              className="inline-flex min-h-12 items-center bg-ink px-6 font-bold text-white transition-colors hover:bg-forest"
            >
              {SUBMIT_NAV.label}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

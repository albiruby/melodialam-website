import Link from "next/link";
import { EXTERNAL_LINKS, FOOTER_RUBRIKS } from "@/lib/site";
import type { SiteSettings } from "@/lib/site-settings";
import { MelodiAlamLockup } from "./MelodiAlamLockup";

const LINK = "inline-flex min-h-11 items-center hover:underline underline-offset-4";

/**
 * The footer carries what the header does not: every rubric, the channels, the
 * venue's address and the two contact addresses.
 */
export function SiteFooter({ settings }: { settings: SiteSettings }) {
  return (
    <footer className="bg-ink text-white">
      <div className="page-shell grid gap-x-16 gap-y-10 py-14 lg:grid-cols-[5fr_7fr]">
        <div className="max-w-md">
          <MelodiAlamLockup tone="white" width={300} sizes="300px" className="h-auto w-[300px]" />
          <p className="mt-6 font-serif text-lg leading-normal text-white/80">
            Bagian dari ekosistem Intellectual Property (IP) PT Infia Pariwara Nusantara (INFIA
            Corp). Menghubungkan jurnalisme musik, sesi intim panggung, ruang dengar Samsara Bogor,
            hingga perangkat audio analog SVVARA.
          </p>
        </div>

        <div className="grid gap-10 sm:grid-cols-[3fr_2fr]">
          <nav aria-label="Rubrik dan program">
            <ul className="font-semibold">
              {FOOTER_RUBRIKS.map((item) => {
                const external = item.href.startsWith("http");
                return (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      target={external ? "_blank" : undefined}
                      rel={external ? "noreferrer" : undefined}
                      className={LINK}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
          <nav aria-label="Kanal resmi">
            <ul className="font-semibold">
              {EXTERNAL_LINKS.map((item) => (
                <li key={item.href}>
                  <a href={item.href} target="_blank" rel="noreferrer" className={LINK}>
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <address className="max-w-md not-italic text-white/80">
          <strong className="text-white">Samsara Listening Space &amp; Resto</strong>
          <br />
          Jl. Jalak Harupat No.19, RT.04/RW.04, Babakan, Kecamatan Bogor Tengah, Kota Bogor, Jawa
          Barat 16129.
          <br />
          <a
            href="https://www.google.com/maps/search/?api=1&query=Samsara+Listening+Space+%26+Resto+Bogor"
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-11 items-center font-semibold text-white underline underline-offset-4"
          >
            Lihat di Google Maps
          </a>
        </address>

        <div className="text-white/80">
          <strong className="text-white">Kontak dan kerja sama</strong>
          <ul>
            {[settings.contactEmail, settings.partnerEmail].map((email) => (
              <li key={email}>
                <a href={`mailto:${email}`} className={LINK}>
                  {email}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="page-shell pb-10">
        <div className="flex flex-wrap items-center justify-between gap-x-8 border-t border-white/25 pt-3 text-sm text-white/80">
          <span className="py-3">© 2017–2026 {settings.name}, Infia Pariwara Nusantara</span>
          <div className="flex flex-wrap gap-x-6">
            <Link href="/privasi" className={LINK}>
              Kebijakan Privasi
            </Link>
            <Link href="/ketentuan" className={LINK}>
              Ketentuan
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

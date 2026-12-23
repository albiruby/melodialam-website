import Image from "next/image";
import Link from "next/link";
import { SUBMIT_NAV } from "@/lib/site";

/** The three destinations a musician can pick in the form itself. */
const DESTINATIONS = [
  "Review artikel dan rekomendasi Instagram",
  "Live at Melodi Samsara",
  "Tamu podcast Bicara Melodi",
];

/** The open call: what a submission can turn into, and one action. */
export function SubmitCTA() {
  return (
    <section aria-labelledby="submit-title" className="grid bg-kuning lg:grid-cols-2">
      <div className="relative aspect-[3/2] lg:aspect-auto lg:min-h-[520px]">
        <Image
          src="/photos/dsc09408.webp"
          alt="Band tampil di panggung berdinding merah di Samsara Bogor"
          fill
          sizes="(min-width: 1024px) 50vw, 100vw"
          className="object-cover"
        />
      </div>
      <div className="px-[clamp(16px,5vw,72px)] pt-9 pb-11 lg:py-16">
        <h2
          id="submit-title"
          className="font-display text-[clamp(2.5rem,5vw,4.5rem)] leading-[0.98] font-black tracking-[-0.04em] text-balance"
        >
          Punya karya untuk didengar?
        </h2>
        <p className="mt-5 max-w-[28em] font-serif text-xl leading-normal">
          Kirim demo atau ajak kami berkolaborasi. Setiap demo masuk antrean kurator.
        </p>
        <ul className="mt-7 mb-8 max-w-xl border-b border-ink font-display text-xl leading-snug font-bold">
          {DESTINATIONS.map((item) => (
            <li key={item} className="border-t border-ink py-3">
              {item}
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
    </section>
  );
}

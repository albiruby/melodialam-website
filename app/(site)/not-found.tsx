import Image from "next/image";
import Link from "next/link";
import { PRIMARY_NAV } from "@/lib/site";

/** Nobody on the Bicara Melodi sofa, and the five desks to go to instead. */
export default function NotFound() {
  return (
    <div className="bg-terakota text-white">
      <div className="relative aspect-[2.05] sm:aspect-[2.6] lg:aspect-auto lg:h-[min(28.7vw,520px,40svh)]">
        <Image
          src="/photos/dsc08558.webp"
          alt="Sofa kulit oranye yang kosong di Samsara"
          fill
          preload
          sizes="100vw"
          className="object-cover object-[50%_62%]"
        />
      </div>
      <div className="page-shell grid gap-x-[5vw] gap-y-9 pt-[clamp(1.75rem,4.5svh,3rem)] pb-14 lg:grid-cols-[7fr_5fr] lg:pb-20">
        <div>
          <h1 className="-ml-[0.04em] font-display text-[clamp(2.75rem,min(7vw,13svh),6.5rem)] leading-[0.94] font-black tracking-[-0.05em] text-balance">
            Halaman tidak ditemukan
          </h1>
          <p className="mt-5 max-w-[28em] font-serif text-xl leading-normal">
            Halaman yang kamu cari sudah pindah atau tidak pernah ada di arsip Melodi Alam.
          </p>
          <Link
            href="/"
            className="mt-7 inline-flex min-h-12 items-center bg-ink px-6 font-bold transition-colors hover:bg-forest focus-visible:outline-white"
          >
            Ke beranda
          </Link>
        </div>
        <ul className="self-start border-b border-white/50">
          {PRIMARY_NAV.map((item) => (
            <li key={item.href} className="border-t border-white/50">
              <Link
                href={item.href}
                className="flex min-h-12 items-center py-2 font-display text-2xl font-black tracking-[-0.02em] decoration-2 underline-offset-4 hover:underline focus-visible:outline-white"
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

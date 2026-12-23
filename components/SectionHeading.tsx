import Link from "next/link";

/** A rubric's name at full size, and the one way into the whole rubric. */
export function SectionHeading({
  id,
  title,
  href,
  linkLabel,
}: {
  id: string;
  title: string;
  href?: string;
  linkLabel?: string;
}) {
  return (
    <div className="mb-6 flex items-end justify-between gap-6 lg:mb-8">
      <h2
        id={id}
        className="font-display text-[clamp(2.125rem,4.4vw,3.75rem)] font-black leading-none tracking-[-0.03em]"
      >
        {title}
      </h2>
      {href && linkLabel ? (
        <Link
          href={href}
          target={href.startsWith("http") ? "_blank" : undefined}
          rel={href.startsWith("http") ? "noreferrer" : undefined}
          className="flex min-h-11 shrink-0 items-end border-b-2 pb-1 font-bold"
        >
          {linkLabel}
        </Link>
      ) : null}
    </div>
  );
}

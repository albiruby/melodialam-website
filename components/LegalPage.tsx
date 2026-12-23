import type { ReactNode } from "react";

export interface LegalSection {
  id: string;
  title: string;
  body: ReactNode;
}

/**
 * A page people consult rather than read: numbered sections, and on a wide
 * screen a list of them that stays in view.
 */
export function LegalPage({
  title,
  updated,
  intro,
  sections,
  note,
}: {
  title: string;
  updated: { iso: string; label: string };
  intro?: ReactNode;
  sections: LegalSection[];
  note: ReactNode;
}) {
  return (
    <div className="full-bleed">
      <header className="bg-paper">
        <div className="page-shell masthead">
          <h1 className="-ml-[0.04em] font-display text-[clamp(2.75rem,min(8vw,15svh),7.5rem)] leading-[0.92] font-black tracking-[-0.05em] text-balance">
            {title}
          </h1>
          <p className="mt-4 text-neutral-700">
            Diperbarui <time dateTime={updated.iso}>{updated.label}</time>
          </p>
        </div>
      </header>

      <div className="page-shell grid gap-x-[5vw] pt-9 pb-16 lg:grid-cols-[4fr_8fr] lg:pt-14 lg:pb-24">
        <nav aria-label="Isi halaman" className="hidden self-start lg:sticky lg:top-[104px] lg:block">
          <ol className="border-b border-ink">
            {sections.map((section, index) => (
              <li key={section.id} className="border-t border-ink">
                <a
                  href={`#${section.id}`}
                  className="grid min-h-11 grid-cols-[1.75rem_1fr] items-center py-2 leading-snug font-bold underline-offset-4 hover:underline"
                >
                  <span className="font-normal text-neutral-600">{index + 1}</span>
                  {section.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <div className="max-w-[640px]">
          {intro ? <div className="article-prose mb-10">{intro}</div> : null}
          {sections.map((section, index) => (
            <section
              key={section.id}
              id={section.id}
              aria-labelledby={`${section.id}-title`}
              className="mb-10 scroll-mt-24 lg:mb-12 lg:scroll-mt-[104px]"
            >
              <h2
                id={`${section.id}-title`}
                className="mb-4 font-display text-[1.75rem] leading-[1.1] font-black tracking-[-0.015em] text-balance lg:text-[2rem]"
              >
                {index + 1}. {section.title}
              </h2>
              <div className="article-prose">{section.body}</div>
            </section>
          ))}
          <p className="border-t border-ink pt-5 text-neutral-700">{note}</p>
        </div>
      </div>
    </div>
  );
}

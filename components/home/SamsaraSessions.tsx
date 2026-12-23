import { SectionHeading } from "@/components/SectionHeading";
import { SessionPlayer } from "@/components/SessionPlayer";
import { toSession } from "@/lib/sessions";
import type { SiteVideo } from "@/lib/videos";

/** Melodi Samsara: the lights go down and the video takes the full width. */
export function SamsaraSessions({ sessions }: { sessions: SiteVideo[] }) {
  return (
    <section aria-labelledby="samsara-title" className="bg-ink text-white">
      <div className="page-shell py-[52px] lg:pt-20 lg:pb-[88px]">
        <SectionHeading
          id="samsara-title"
          title="Melodi Samsara"
          href="/videos"
          linkLabel="Semua sesi"
        />
        <SessionPlayer sessions={sessions.map(toSession)} />
      </div>
    </section>
  );
}

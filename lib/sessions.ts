import type { Session } from "@/components/SessionPlayer";
import { sessionArtist, sessionSongs } from "./artist-match";
import type { SiteVideo } from "./videos";

/** The few fields the player needs, so the client gets nothing else. */
export function toSession(video: SiteVideo): Session {
  return {
    id: video.id,
    artist: sessionArtist(video),
    songs: sessionSongs(video.title),
    duration: video.duration,
  };
}

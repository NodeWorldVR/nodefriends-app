import type { CaptionLink } from "./media";

const names = new Intl.DisplayNames(["fr"], { type: "language", fallback: "code" });
export function CaptionTracks({ tracks }: { tracks?: readonly CaptionLink[] }) {
  return (tracks ?? []).map(track => <track key={track.language} kind="captions" src={track.url}
    srcLang={track.language} label={names.of(track.language) ?? track.language} />);
}

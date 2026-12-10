import "./carousel.css";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { CaptionTracks } from "./caption-tracks";
import { Link } from "react-router";
import { reportHref } from "../moderation/reports";
import { useState } from "react";
import { mediaLabels, type PublishedMedia } from "./media";

export function PublishedMediaCarousel({ items, reportPublication, reportRevision }: { items: PublishedMedia[]; reportPublication?: string; reportRevision?: number }) {
  const [picked, setPicked] = useState(0);
  if (!items.length) return null;
  const index = Math.min(picked, items.length - 1);
  const item = items[index];
  const photosOnly = items.every(entry => entry.kind === "PHOTO");
  const name = mediaLabels[item.kind] + " " + (index + 1) + " de la publication";
  return (
    <section className="published-carousel" aria-label={photosOnly ? "Photos de la publication" : "Médias de la publication"}>
      <div className={"published-media-frame" + (item.kind === "PHOTO" ? " is-photo" : "")}>
      {item.kind === "PHOTO"
        ? <img key={item.url} className="post-picture" src={item.url} alt={item.alt ?? name} />
        : item.kind === "MUSIC"
          ? <audio key={item.url} src={item.url} aria-label={name} preload="metadata" controls />
          : <video key={item.url} src={item.url} aria-label={name} playsInline preload="metadata" controls><CaptionTracks tracks={item.tracks} /></video>}
      {items.length > 1 && <div className="published-carousel-controls">
        <button type="button" className="button button-outline" disabled={index === 0} onClick={() => setPicked(index - 1)} aria-label={photosOnly ? "Photo précédente" : "Média précédent"}>
          <ChevronLeft size={21} aria-hidden="true" />
        </button>
        <span role="status">{index + 1}/{items.length}</span>
        <button type="button" className="button button-outline" disabled={index === items.length - 1} onClick={() => setPicked(index + 1)} aria-label={photosOnly ? "Photo suivante" : "Média suivant"}>
          <ChevronRight size={21} aria-hidden="true" />
        </button>
      </div>}
      </div>
      {item.kind === "MUSIC" && item.transcript && <details key={item.url} className="published-transcript"><summary>Lire la transcription</summary><p>{item.transcript}</p></details>}
      {reportPublication && <Link to={reportHref("media", reportPublication, { media: String(item.position), ...(reportRevision === undefined ? {} : { rev: String(reportRevision) }) })}>Signaler ce média</Link>}
    </section>
  );
}

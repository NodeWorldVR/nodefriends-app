import { TopicText } from "../search/topic-text";
import { shortViewThreshold } from "./short-watch";
import { CaptionTracks } from "../publications/caption-tracks";
import type { CaptionLink } from "../publications/media";
import { reportHref } from "../moderation/reports";
import { ArrowDown, ArrowLeft, ArrowUp, X } from "lucide-react";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { hasShortsOrigin, playShortAutomatically, shortsActiveIndex, shortsSoundBlocked } from "./shorts";

type Clip = { id: string; url: string; author: string; body: string; tracks?: CaptionLink[] };

function ShortVideo({ clip, active, autoplay, onViewed }: { clip: Clip; active: boolean; autoplay: boolean; onViewed?: (id: string, body: string) => void }) {
  const video = useRef<HTMLVideoElement>(null);
  const watch = useRef({ position: null as number | null, seconds: 0, counted: false });
  function trackWatch(player: HTMLVideoElement, ended: boolean) {
    if (!active || !onViewed || watch.current.counted || player.seeking || (player.paused && !ended)) return;
    const delta = watch.current.position === null ? 0 : player.currentTime - watch.current.position;
    watch.current.position = player.currentTime;
    if (delta > 0) watch.current.seconds += delta;
    if (shortViewThreshold(watch.current.seconds, player.duration, ended)) {
      watch.current.counted = true;
      onViewed(clip.id, clip.body);
    }
  }
  const [notice, setNotice] = useState<"muted" | "manual" | "unavailable" | null>(null);
  useEffect(() => {
    const player = video.current;
    if (!player) return;
    if (!active) {
      watch.current.position = null;
      player.pause();
      return;
    }
    let current = true;
    setNotice(null);
    player.muted = false;
    if (autoplay) {
      void playShortAutomatically(player, () => current).then(result => {
        if (current && result && result !== "sound") setNotice(result);
      });
    }
    return () => { current = false; player.pause(); };
  }, [active, autoplay, clip.url]);

  function enableSound() {
    const player = video.current;
    if (!active || !player) return;
    player.muted = false;
    void player.play().then(() => setNotice(null), () => {
      if (notice === "muted") { player.muted = true; setNotice("muted"); }
    });
  }

  return (
    <div className="shorts-video-frame">
      <video ref={video} src={clip.url} preload={active ? "metadata" : "none"} playsInline controls={active}
        tabIndex={active ? 0 : -1} aria-label={clip.body || `Short de ${clip.author}`}
        onError={() => { if (active) setNotice("unavailable"); }}
        onPlay={event => { watch.current.position = event.currentTarget.currentTime; }}
        onSeeking={() => { watch.current.position = null; }}
        onTimeUpdate={event => trackWatch(event.currentTarget, false)}
        onEnded={event => trackWatch(event.currentTarget, true)}
        onVolumeChange={event => {
          if (notice === "muted" && !event.currentTarget.muted) setNotice(null);
        }}><CaptionTracks tracks={clip.tracks} /></video>
      <div className="shorts-caption"><strong>{clip.author}</strong>{clip.body && <p>{active ? <TopicText body={clip.body} /> : clip.body}</p>}{active && <a href={reportHref("media", clip.id, { media: "1" })}>Signaler ce Short</a>}</div>
      {active && notice && <div className="shorts-notice">
        <p role="status">{notice === "unavailable" ? "Cette vidéo est indisponible."
          : notice === "manual" ? "Le navigateur bloque la lecture automatique." : shortsSoundBlocked}</p>
        {notice !== "unavailable" && <button className="button button-outline" type="button" onClick={enableSound}>Lire avec le son</button>}
      </div>}
    </div>
  );
}

export function ShortsView({ clips, autoplay, friendsAvailable, previousLink, onViewed }: {
  clips: readonly Clip[]; autoplay: boolean; friendsAvailable: boolean; previousLink: string | null;
  onViewed?: (id: string, body: string) => void;
}) {
  const viewport = useRef<HTMLDivElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    closeButton.current?.focus({ preventScroll: true });
  }, []);
  const [index, setIndex] = useState(0);
  const active = Math.min(index, Math.max(0, clips.length - 1));
  const location = useLocation();
  const navigate = useNavigate();
  function close() {
    if (hasShortsOrigin(location.state)) void navigate(-1);
    else void navigate("/fil", { replace: true });
  }
  function move(direction: number) {
    const el = viewport.current;
    if (!el) return;
    const next = Math.min(clips.length - 1, Math.max(0, active + direction));
    if (next !== active) el.scrollTo({ top: next * el.clientHeight });
  }
  function onKey(event: KeyboardEvent<HTMLDivElement>) {
    if (event.target !== event.currentTarget || (event.key !== "ArrowUp" && event.key !== "ArrowDown")) return;
    event.preventDefault();
    move(event.key === "ArrowUp" ? -1 : 1);
  }
  return (
    <main className="feed-shorts" onKeyDown={event => { if (event.key === "Escape") close(); }}>
      <header className="shorts-header">
        <button ref={closeButton} type="button" className="button button-outline" onClick={close}><ArrowLeft size={18} aria-hidden="true" /> Retour au fil</button>
        <h1>Shorts</h1>
        <button type="button" className="button button-outline" onClick={close} aria-label="Fermer Shorts"><X aria-hidden="true" size={18} /></button>
      </header>
      {clips.length === 0
        ? <p className="shorts-empty">{friendsAvailable ? "Aucun Short pour le moment." : "Les Shorts de tes amis sont momentanément indisponibles."}</p>
        : <>
          <div className="shorts-viewport" ref={viewport} tabIndex={0} role="region" aria-label="Lecteur vertical des Shorts"
            onKeyDown={onKey} onScroll={event => setIndex(shortsActiveIndex(event.currentTarget.scrollTop, event.currentTarget.clientHeight, clips.length))}>
            {clips.map((clip, position) => (
              <article className="shorts-clip" key={clip.id} data-publication={clip.id} aria-hidden={active !== position}>
                <ShortVideo clip={clip} active={active === position} autoplay={autoplay} onViewed={onViewed} />
              </article>
            ))}
          </div>
          <div className="shorts-navigation" aria-label="Commandes de défilement">
            <button type="button" className="button button-outline" onClick={() => move(-1)} disabled={active === 0} aria-label="Short précédent"><ArrowUp size={18} aria-hidden="true" /></button>
            <button type="button" className="button button-outline" onClick={() => move(1)} disabled={active >= clips.length - 1} aria-label="Short suivant"><ArrowDown size={18} aria-hidden="true" /></button>
            {previousLink && active === clips.length - 1 && <Link className="button button-outline" replace to={previousLink} state={location.state}>Shorts précédents</Link>}
          </div>
          {!friendsAvailable && <p className="shorts-source-warning" role="status">Les Shorts de tes amis sont momentanément indisponibles.</p>}
        </>}
    </main>
  );
}

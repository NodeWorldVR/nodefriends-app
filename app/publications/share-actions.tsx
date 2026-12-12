import { Share2 } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { useFetcher } from "react-router";
import { publicationShareUrl } from "./sharing";
import "./sharing.css";

export function ShareActions({ id, restricted, repostAllowed = true }: { id: string; restricted: boolean; repostAllowed?: boolean }) {
  const panel = useRef<HTMLDetailsElement>(null);
  const requestId = useRef<string | null>(null);
  const pending = useRef(false);
  const fetcher = useFetcher<{ saved?: boolean; error?: string }>();
  const [available, setAvailable] = useState(false);
  const [url, setUrl] = useState("");
  const [notice, setNotice] = useState("");
  const [manualCopy, setManualCopy] = useState(false);
  const [body, setBody] = useState("");
  useEffect(() => {
    const link = publicationShareUrl(window.location.origin, id);
    if (!link) return;
    setUrl(link);
    setAvailable(typeof navigator.share === "function" && (typeof navigator.canShare !== "function" || navigator.canShare({ url: link })));
  }, [id]);

  useEffect(() => {
    if (!pending.current || fetcher.state !== "idle") return;
    pending.current = false;
    if (fetcher.data?.saved) {
      requestId.current = null;
      setBody("");
      setNotice("Publication repartagée dans le fil.");
      if (panel.current) panel.current.open = false;
    }
  }, [fetcher.state, fetcher.data]);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url);
      setManualCopy(false);
      setNotice("Lien copié.");
    } catch {
      setManualCopy(true);
      setNotice("La copie automatique est indisponible. Le lien peut être copié manuellement.");
    }
  }

  async function shareLink() {
    try {
      await navigator.share({ url });
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError")) {
        setNotice("Le menu de partage n’est pas disponible. Tu peux copier le lien.");
      }
    }
  }

  function repost(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending.current || fetcher.state !== "idle") return;
    pending.current = true;
    setNotice("");
    requestId.current ??= window.crypto.randomUUID();
    void fetcher.submit({ requestId: requestId.current, body }, { method: "post", action: `/publications/${id}/repartages` });
  }

  return (
    <div className="share-actions">
      <details ref={panel}>
        <summary aria-label="Partager"><Share2 size={18} aria-hidden="true" /><span>Partager</span></summary>
        <div className="share-panel">
          <div className="share-buttons">
            <button type="button" className="button button-outline" disabled={!url} onClick={() => void copyLink()}>Copier le lien</button>
            {available && <button type="button" className="button button-outline" onClick={() => void shareLink()}>Partager via une autre application</button>}
          </div>
          {manualCopy && <label>Lien à copier <input readOnly value={url} onFocus={event => event.currentTarget.select()} /></label>}
          {!repostAllowed && <p>Le lien ne donne pas accès aux personnes qui ne peuvent pas déjà voir la publication du groupe.</p>}
          {repostAllowed && <fetcher.Form method="post" action={`/publications/${id}/repartages`} onSubmit={repost}>
            <label>Texte du repartage (facultatif)
              <textarea name="body" value={body} rows={2} onChange={event => { requestId.current = null; setBody(event.target.value); }} />
            </label>
            <p>{restricted ? "Seuls tes amis qui ont accès à l’original verront ce repartage dans leur fil." : "Tes amis verront ce repartage s’ils ont accès à l’original."}</p>
            <button type="submit" className="button button-primary" disabled={fetcher.state !== "idle"}>Repartager dans le fil</button>
            {fetcher.state === "idle" && fetcher.data?.error && <p role="alert">{fetcher.data.error}</p>}
          </fetcher.Form>}
        </div>
      </details>
      {notice && <p role="status">{notice}</p>}
    </div>
  );
}

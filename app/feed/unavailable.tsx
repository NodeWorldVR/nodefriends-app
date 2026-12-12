import { Link, useLocation, useNavigate, useRevalidator } from "react-router";
import { feedModes, type FeedMode } from "./modes";
import { hasShortsOrigin } from "./shorts";

export function FeedUnavailable({ mode, before }: { mode: FeedMode; before: string | null }) {
  const revalidator = useRevalidator();
  const location = useLocation();
  const navigate = useNavigate();
  const pending = revalidator.state !== "idle";
  const message = <section className="feed-unavailable" aria-labelledby="feed-unavailable-title">
    <h1 id="feed-unavailable-title">Fil indisponible</h1>
    <p>Le fil ne peut pas être chargé pour le moment.</p>
    <form method="get" action="/fil" aria-busy={pending} onSubmit={event => {
      event.preventDefault();
      if (!pending) void revalidator.revalidate();
    }}>
      {mode !== "classique" && <input type="hidden" name="mode" value={mode} />}
      {before && <input type="hidden" name="avant" value={before} />}
      <button className="button button-primary" type="submit" disabled={pending}>
        {pending ? "Chargement…" : "Réessayer"}
      </button>
    </form>
  </section>;
  if (mode !== "shorts") return message;

  return <main className="feed-shorts feed-shorts-unavailable">
    <header className="shorts-header">
      <Link to={feedModes[0].href} replace className="button button-outline" onClick={event => {
        if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey ||
            event.shiftKey || event.altKey || !hasShortsOrigin(location.state)) return;
        event.preventDefault();
        void navigate(-1);
      }}>Quitter Shorts</Link>
    </header>
    {message}
  </main>;
}

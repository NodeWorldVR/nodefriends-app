import { useEffect, useRef, useState } from "react";
import { Link, useFetcher, useLocation } from "react-router";
import { commentPolicies, type CommentPolicy } from "./comments";
import "./comments.css";

type Reply = { saved?: boolean; error?: string };
type CommentItem = { id: string; author: string; body: string; createdAt: string };
const formatDate = new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeZone: "UTC" });
const actionFor = (id: string) => `/publications/${id}/commentaires`;

function CommentSettings({ id, policy }: { id: string; policy: CommentPolicy }) {
  const fetcher = useFetcher<Reply>();
  const current = commentPolicies.find(option => option.id === policy)!;
  return (
    <details className="comment-settings">
      <summary>Qui peut commenter ? <strong>{current.label}</strong></summary>
      <fetcher.Form method="post" action={actionFor(id)}>
        <input type="hidden" name="intent" value="policy" />
        <label htmlFor="comment-policy">Autoriser les nouveaux commentaires</label>
        <select id="comment-policy" name="policy" defaultValue={policy} key={policy}>
          {commentPolicies.map(option => <option value={option.id} key={option.id}>{option.label}</option>)}
        </select>
        <button type="submit" className="button button-outline" disabled={fetcher.state !== "idle"}>Enregistrer le réglage</button>
        {fetcher.state === "idle" && fetcher.data?.saved && <p role="status">Réglage enregistré.</p>}
        {fetcher.state === "idle" && fetcher.data?.error && <p role="alert">{fetcher.data.error}</p>}
      </fetcher.Form>
    </details>
  );
}

function CommentComposer({ id }: { id: string }) {
  const fetcher = useFetcher<Reply>();
  const [value, setValue] = useState("");
  const started = useRef(false);
  useEffect(() => {
    if (started.current && fetcher.state === "idle") {
      started.current = false;
      if (fetcher.data?.saved) setValue("");
    }
  }, [fetcher.state, fetcher.data]);

  return (
    <fetcher.Form method="post" action={actionFor(id)} className="comment-composer" onSubmit={() => { started.current = true; }}>
      <input type="hidden" name="intent" value="comment" />
      <label htmlFor="comment-body">Écrire un commentaire</label>
      <textarea id="comment-body" name="body" value={value} onChange={event => setValue(event.target.value)} required
        readOnly={fetcher.state !== "idle"} rows={3} />
      <button type="submit" className="button button-primary" disabled={fetcher.state !== "idle" || !value.trim()}>Publier le commentaire</button>
      {fetcher.state === "idle" && fetcher.data?.error && <p role="alert">{fetcher.data.error}</p>}
    </fetcher.Form>
  );
}

export function PublicationComments({ id, policy, canWrite, canManage, items, previous }: {
  id: string; policy: CommentPolicy; canWrite: boolean; canManage: boolean; items: CommentItem[]; previous: string | null;
}) {
  const location = useLocation();
  const next = new URLSearchParams(location.search);
  if (previous) next.set("commentaires", previous);
  return (
    <section className="publication-comments" id="commentaires" aria-labelledby="publication-comments-title">
      <h2 id="publication-comments-title">Commentaires</h2>
      {canManage && <CommentSettings id={id} policy={policy} />}
      {canWrite && <CommentComposer id={id} />}
      {items.length > 0
        ? <ol>{items.map(comment => <li key={comment.id}>
          <div className="comment-byline"><strong>{comment.author}</strong><time dateTime={comment.createdAt}>{formatDate.format(new Date(comment.createdAt))}</time></div>
          <p>{comment.body}</p>
        </li>)}</ol>
        : <p>Aucun commentaire pour le moment.</p>}
      {previous && <Link to={`${location.pathname}?${next}#commentaires`}>Commentaires précédents</Link>}
    </section>
  );
}

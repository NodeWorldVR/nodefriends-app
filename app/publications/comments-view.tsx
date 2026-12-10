import { commentDraftKey } from "../recovery/drafts";
import { useClearDraft, useRestoredDraft } from "../recovery/draft-boundary";
import { reportHref } from "../moderation/reports";
import { useEffect, useId, useRef, useState } from "react";
import { Link, useFetcher, useLocation } from "react-router";
import { commentPolicies, type CommentPolicy } from "./comments";
import "./comments.css";

type Reply = { saved?: boolean; error?: string };
type CommentItem = {
  id: string; author: string | null; body: string | null; createdAt: string;
  removed: boolean; edited: boolean; canEdit: boolean; likes: { count: number; own: boolean } | null;
};
type CommentThread = CommentItem & { replies: CommentItem[]; olderReplies: string | null };
const formatDate = new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeZone: "UTC" });
const actionFor = (id: string) => `/publications/${id}/commentaires`;

function CommentSettings({ id, policy, group }: { id: string; policy: CommentPolicy; group: boolean }) {
  const fetcher = useFetcher<Reply>();
  const current = commentPolicies.find(option => option.id === policy)!;
  const policyLabel = (option: typeof current) => group
    ? option.id === "MEMBERS" ? "Membres du groupe" : option.id === "FRIENDS" ? "Mes amis membres du groupe" : option.label
    : option.label;
  return (
    <details className="comment-settings">
      <summary>Qui peut commenter ? <strong>{policyLabel(current)}</strong></summary>
      <fetcher.Form method="post" action={actionFor(id)}>
        <input type="hidden" name="intent" value="policy" />
        <label htmlFor="comment-policy">Autoriser les nouveaux commentaires</label>
        <select id="comment-policy" name="policy" defaultValue={policy} key={policy}>
          {commentPolicies.map(option => <option value={option.id} key={option.id}>{policyLabel(option)}</option>)}
        </select>
        <button type="submit" className="button button-outline" disabled={fetcher.state !== "idle"}>Enregistrer le réglage</button>
        {fetcher.state === "idle" && fetcher.data?.saved && <p role="status">Réglage enregistré.</p>}
        {fetcher.state === "idle" && fetcher.data?.error && <p role="alert">{fetcher.data.error}</p>}
      </fetcher.Form>
    </details>
  );
}

function CommentComposer({ id, parentId, editing, done }: {
  id: string; parentId?: string; editing?: CommentItem; done?: () => void;
}) {
  const fetcher = useFetcher<Reply>();
  const inputId = useId();
  const draftKey = commentDraftKey(id, parentId, editing?.id);
  const restored = useRestoredDraft(draftKey);
  const clearDraft = useClearDraft();
  const [value, setValue] = useState(restored?.body ?? editing?.body ?? "");
  const started = useRef(false);
  useEffect(() => {
    if (started.current && fetcher.state === "idle") {
      started.current = false;
      if (fetcher.data?.saved) {
        clearDraft(draftKey);
        setValue("");
        done?.();
      }
    }
  }, [fetcher.state, fetcher.data, done, clearDraft, draftKey]);

  return (
    <fetcher.Form data-draft-kind="comment" data-draft-key={draftKey} method="post" action={actionFor(id)} className="comment-composer" onSubmit={() => { started.current = true; }}>
      <input type="hidden" name="intent" value={editing ? "edit" : "comment"} />
      {editing && <input type="hidden" name="commentId" value={editing.id} />}
      {parentId && <input type="hidden" name="parentId" value={parentId} />}
      <label htmlFor={inputId}>{editing ? "Modifier le texte du commentaire" : parentId ? "Écrire une réponse" : "Écrire un commentaire"}</label>
      <textarea id={inputId} name="body" value={value} onChange={event => setValue(event.target.value)} required
        readOnly={fetcher.state !== "idle"} rows={3} />
      <div className="comment-actions">
        <button type="submit" className="button button-primary" disabled={fetcher.state !== "idle" || !value.trim()}>
          {editing ? "Enregistrer la modification" : parentId ? "Publier la réponse" : "Publier le commentaire"}
        </button>
        {done && <button type="button" className="button button-outline" onClick={() => { clearDraft(draftKey); done(); }}>Annuler</button>}
      </div>
      {fetcher.state === "idle" && fetcher.data?.error && <p role="alert">{fetcher.data.error}</p>}
    </fetcher.Form>
  );
}

function CommentLike({ id, commentId, likes }: { id: string; commentId: string; likes: NonNullable<CommentItem["likes"]> }) {
  const fetcher = useFetcher<Reply>();
  return (
    <fetcher.Form method="post" action={actionFor(id)} className="comment-like">
      <input type="hidden" name="intent" value="like" />
      <input type="hidden" name="commentId" value={commentId} />
      <button type="submit" name="choice" value={likes.own ? "unlike" : "like"}
        disabled={fetcher.state !== "idle"} aria-pressed={likes.own}><span aria-hidden="true">👍</span> J’aime</button>
      {likes.count > 0 && <span className="comment-like-count" aria-label={`${likes.count} J’aime`}>{likes.count}</span>}
      {fetcher.state === "idle" && fetcher.data?.error && <span role="alert">{fetcher.data.error}</span>}
    </fetcher.Form>
  );
}

function CommentContent({ id, comment, allowReply = false }: { id: string; comment: CommentItem; allowReply?: boolean }) {
  const reply = useRestoredDraft(commentDraftKey(id, comment.id));
  const edit = useRestoredDraft(commentDraftKey(id, undefined, comment.id));
  const [panel, setPanel] = useState<"reply" | "edit" | "delete" | null>(
    edit && comment.canEdit ? "edit" : reply && allowReply ? "reply" : null,
  );
  const fetcher = useFetcher<Reply>();
  if (comment.removed) return <p className="comment-removed">Commentaire supprimé</p>;
  return (
    <>
      <div className="comment-byline">
        <strong>{comment.author}</strong><time dateTime={comment.createdAt}>{formatDate.format(new Date(comment.createdAt))}</time>
        {comment.edited && <span>Modifié</span>}
      </div>
      <p>{comment.body}</p>
      {!panel && (comment.likes || allowReply || comment.canEdit) && <div className="comment-actions">
        {comment.likes && <>
          <CommentLike id={id} commentId={comment.id} likes={comment.likes} />
          <Link to={reportHref("comment", comment.id, { post: id })}>Signaler le commentaire</Link>
        </>}
        {allowReply && <button type="button" onClick={() => setPanel("reply")}>Répondre</button>}
        {comment.canEdit && <>
          <button type="button" onClick={() => setPanel("edit")}>Modifier</button>
          <button type="button" onClick={() => setPanel("delete")}>Supprimer</button>
        </>}
      </div>}
      {panel === "reply" && allowReply && <CommentComposer id={id} parentId={comment.id} done={() => setPanel(null)} />}
      {panel === "edit" && comment.canEdit && <CommentComposer id={id} editing={comment} done={() => setPanel(null)} />}
      {panel === "delete" && comment.canEdit && (
        <fetcher.Form method="post" action={actionFor(id)} className="comment-delete">
          <input type="hidden" name="intent" value="delete" />
          <input type="hidden" name="commentId" value={comment.id} />
          <p>Supprimer ton commentaire ? Les réponses déjà publiées resteront visibles.</p>
          <div className="comment-actions">
            <button type="submit" className="button button-outline" disabled={fetcher.state !== "idle"}>Confirmer la suppression</button>
            <button type="button" className="button button-outline" onClick={() => setPanel(null)}>Annuler</button>
          </div>
          {fetcher.state === "idle" && fetcher.data?.error && <p role="alert">{fetcher.data.error}</p>}
        </fetcher.Form>
      )}
    </>
  );
}

export function PublicationComments({ id, policy, canWrite, canManage, items, previous, group = false }: {
  id: string; policy: CommentPolicy; canWrite: boolean; canManage: boolean; items: CommentThread[]; previous: string | null; group?: boolean;
}) {
  const location = useLocation();
  function pageHref(params: Record<string, string>, anchor: string) {
    const next = new URLSearchParams(location.search);
    next.delete("avant-reponse");
    next.delete("reponses");
    for (const [name, value] of Object.entries(params)) next.set(name, value);
    return `${location.pathname}?${next}#${anchor}`;
  }
  return (
    <section className="publication-comments" id="commentaires" aria-labelledby="publication-comments-title">
      <h2 id="publication-comments-title">Commentaires</h2>
      {canManage && <CommentSettings id={id} policy={policy} group={group} />}
      {items.length > 0
        ? <ol>{items.map(comment => <li key={comment.id} id={`commentaire-${comment.id}`}>
          <CommentContent id={id} comment={comment} allowReply={canWrite && !comment.removed} />
          {comment.replies.length > 0 && <ol className="comment-replies" aria-label="Réponses">
            {comment.replies.map(reply => <li key={reply.id} id={`commentaire-${reply.id}`}><CommentContent id={id} comment={reply} /></li>)}
          </ol>}
          {comment.olderReplies && <Link to={pageHref({ reponses: comment.id, "avant-reponse": comment.olderReplies }, `commentaire-${comment.id}`)}>Réponses précédentes</Link>}
        </li>)}</ol>
        : <p>Aucun commentaire pour le moment.</p>}
      {previous && <Link to={pageHref({ commentaires: previous }, "commentaires")}>Commentaires précédents</Link>}
      {canWrite && <CommentComposer id={id} /> }
    </section>
  );
}

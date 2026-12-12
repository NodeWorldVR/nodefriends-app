import { AlternativeEditor, needsAlternative } from "../publications/alternatives-editor";
import { InvalidAlternative, parseAlternatives, storedAlternatives, storedTracks, type Alternatives } from "../publications/alternatives";
import { useRestoredDraft } from "../recovery/draft-boundary";
import { draftActorMatches, retainedSelection } from "../recovery/drafts";
import { useMediaOrderFocus } from "../accessibility/media-order-focus";
import { useState } from "react";
import { data, Form, Link, redirect, useNavigation } from "react-router";
import { listLibraryMedia } from "../media/library.server";
import { mediaSelectionMessage, MediaSelectionInvalid, SelectedMediaUnavailable } from "../media/published-media.server";
import { PhotoUnavailable } from "../media/published-photo.server";
import { MemberNavigation } from "../member/navigation";
import { audienceLabels, type PublicationAudience } from "../publications/audience";
import { parseDraftInput, reorderMedia } from "../publications/draft";
import { publicationEditHref } from "../publications/lifecycle";
import { editPublication, ownEditablePublication } from "../publications/lifecycle.server";
import { mediaLabels, mediaSelectionError } from "../publications/media";
import { configuredAuth, getAuthRuntime } from "../sessions/runtime.server";
import type { Route } from "./+types/publication-edit";
import "./publication-create.css";

const privateHeaders = { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow" };
export function headers() { return privateHeaders; }
export function loader({ request, params }: Route.LoaderArgs) { return load(request, params.id); }
async function load(request: Request, id: string) {
  const auth = configuredAuth() && getAuthRuntime();
  const viewer = auth && await auth.readNodeWorldIdentity(request);
  if (!viewer) return redirect("/?next=" + encodeURIComponent(publicationEditHref(id)), { headers: privateHeaders });
  const post = await ownEditablePublication(id, viewer.userId);
  if (!post) throw new Response("Publication introuvable.", { status: 404, headers: privateHeaders });
  const library = await listLibraryMedia(viewer.userId);
  const { publishedMedia, ...publication } = post;
  const mediaAlternatives = Object.fromEntries(publishedMedia.map(part => [part.mediaId, {
    alt: part.altText ?? undefined, transcript: part.audioTranscript ?? undefined, tracks: storedTracks(part.captionTracks),
  }]));
  return data({ publication, library, mediaIds: publishedMedia.map(part => part.mediaId), mediaAlternatives }, { headers: privateHeaders });
}

export async function action({ request, params }: Route.ActionArgs) {
  const auth = configuredAuth() && getAuthRuntime();
  const fail = (error: string, status = 400) => data({ error }, { status, headers: privateHeaders });
  if (!auth || request.method !== "POST" || !auth.sameOrigin(request)) return fail("Action non autorisée.", 403);
  const viewer = await auth.readNodeWorldIdentity(request);
  if (!viewer) return fail("Connecte-toi pour modifier la publication.", 401);
  const post = await ownEditablePublication(params.id, viewer.userId);
  if (!post) return fail("Cette publication n’est plus modifiable.", 404);
  const form = await request.formData();
  if (!draftActorMatches(form, viewer.userId)) return fail("Ce compte ne correspond pas à la rédaction.", 403);
  const revision = form.get("revision");
  const input = parseDraftInput(form, post.groupId);
  if (!input || input.id || typeof revision !== "string" || !/^\d{1,10}$/.test(revision) ||
      !Number.isSafeInteger(Number(revision))) return fail("Ajoute du texte ou un média et choisis une audience valide.");
  try {
    const alternatives = parseAlternatives(form, input.mediaIds);
    const status = await editPublication(viewer, post.id, { ...input, revision: Number(revision), alternatives });
    if (status === "conflict") return fail("La publication a changé dans un autre onglet. Rouvre la dernière version pour éviter d’écraser la modification.", 409);
    if (status !== "saved") return fail("Cette publication n’est plus modifiable.", 404);
    return redirect("/publications/" + post.id, { status: 303, headers: privateHeaders });
  } catch (issue) {
    if (issue instanceof InvalidAlternative) return fail(issue.message);
    if (issue instanceof MediaSelectionInvalid) return fail(mediaSelectionMessage(issue, input.mediaIds),
      issue instanceof SelectedMediaUnavailable && issue.duringCopy ? 409 : 400);
    if (issue instanceof PhotoUnavailable) return fail("Un média sélectionné n’est plus disponible.", 409);
    return fail("La modification n’a pas pu être confirmée. La version publiée reste inchangée.", 503);
  }
}

export default function EditPublication({ loaderData, actionData }: Route.ComponentProps) {
  const { publication: post, library } = loaderData;
  const draftKey = "publication:edit:" + post.id;
  const resumed = useRestoredDraft(draftKey);
  const [revision] = useState(resumed?.revision ?? post.revision);
  const [ids, setIds] = useState(resumed?.media ? retainedSelection(resumed.media, library.map(item => item.id)) : loaderData.mediaIds);
  const [alternatives, setAlternatives] = useState<Alternatives>(() => storedAlternatives(resumed?.alternatives ?? loaderData.mediaAlternatives));
  const [notice, setNotice] = useState("");
  const mediaFocus = useMediaOrderFocus(ids);
  const busy = useNavigation().state !== "idle";
  const assets = new Map(library.map(item => [item.id, item]));
  const kinds = ids.flatMap(id => assets.has(id) ? [assets.get(id)!.kind] : []);
  const changeOrder = (id: string, direction: -1 | 1) => {
    const next = reorderMedia(ids, id, direction);
    mediaFocus.restoreAfterMove(id);
    setIds(next);
    setNotice("Média déplacé en position " + (next.indexOf(id) + 1) + ".");
  };
  return <MemberNavigation><main className="member-feed publication-compose">
    <Link to={"/publications/" + post.id}>Retour à la publication</Link>
    <h1>Modifier la publication</h1>
    <Form data-draft-kind="publication" data-draft-key={draftKey} method="post">
      <input type="hidden" name="mediaAlternatives" value={JSON.stringify(Object.fromEntries(ids.flatMap(id => alternatives[id] ? [[id, alternatives[id]]] : [])))} />
      <input type="hidden" name="revision" value={revision} />
      {post.group ? <p>Cette publication garde la visibilité du groupe {post.group.name}.</p> : <>
        <label htmlFor="edit-audience">Audience</label>
        <select id="edit-audience" name="audience" defaultValue={resumed?.audience ?? (post.audience satisfies PublicationAudience)}>
          <option value="FRIENDS">{audienceLabels.FRIENDS}</option>
          <option value="PUBLIC">{audienceLabels.PUBLIC}</option>
        </select>
      </>}
      <label htmlFor="edit-body">Texte de la publication</label>
      <textarea id="edit-body" name="body" rows={8} defaultValue={resumed?.body ?? post.body} />
      <fieldset>
        <legend>Médias</legend>
        <p>Choisis dans ta bibliothèque. Un Short reste seul ; les originaux ne sont pas modifiés.</p>
        <ul className="compose-library-list">{library.map(item => <li key={item.id}>
          <button type="button" className="button button-outline" disabled={ids.includes(item.id) || mediaSelectionError([...kinds, item.kind]) !== null}
            onClick={() => { setIds([...ids, item.id]); setNotice(mediaLabels[item.kind] + " ajouté."); }}>Ajouter {item.fileName}</button>
        </li>)}</ul>
        <ol className="compose-selected" aria-label="Médias sélectionnés">{ids.map((id, index) => {
          const item = assets.get(id);
          const label = item?.fileName ?? "Média indisponible";
          return <li key={id} id={mediaFocus.itemId(id)} tabIndex={-1}>
            <input type="hidden" name="mediaId" value={id} />
            <span>{label}</span>
            <button type="button" className="button button-outline" aria-label={"Monter " + label}
              disabled={!index} onClick={() => changeOrder(id, -1)}>Monter</button>
            <button type="button" className="button button-outline" aria-label={"Descendre " + label}
              disabled={index >= ids.length - 1} onClick={() => changeOrder(id, 1)}>Descendre</button>
            <button type="button" className="button button-outline" aria-label={"Retirer " + label}
              onClick={() => { setIds(ids.filter(item => item !== id)); setNotice("Média retiré."); }}>Retirer</button>
            {item && <AlternativeEditor key={id} asset={item} value={alternatives[id]} change={update => setAlternatives(current => ({ ...current, [id]: update(current[id] ?? {}) }))} />}
          </li>;
        })}</ol>
        <p role="status">{notice}</p>
      </fieldset>
      {actionData?.error && <p role="alert">{actionData.error}</p>}
      {ids.some(id => { const part = assets.get(id); return part && needsAlternative(part.kind, alternatives[id]); }) && <p className="media-alternative-reminder">Certains médias n’ont pas encore d’alternative. Tu peux en ajouter avant d’enregistrer, ou continuer sans.</p>}
      <div className="compose-actions">
        <button type="submit" className="button button-primary" disabled={busy}>Enregistrer la modification</button>
        <Link className="button button-outline" to={"/publications/" + post.id}>Annuler</Link>
      </div>
    </Form>
  </main></MemberNavigation>;
}

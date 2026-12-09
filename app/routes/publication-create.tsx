import { AlternativeEditor, needsAlternative } from "../publications/alternatives-editor";
import { InvalidAlternative, parseAlternatives, storedAlternatives, type Alternatives } from "../publications/alternatives";
import { useRestoredDraft } from "../recovery/draft-boundary";
import { draftActorMatches, retainedSelection } from "../recovery/drafts";
import { useMediaOrderFocus } from "../accessibility/media-order-focus";
import { refreshPublicProfile } from "../profiles/public-profile.server";
import { ActionLimitReached } from "../abuse/limits";
import { useState } from "react";
import { data, Form, Link, redirect, useNavigation } from "react-router";
import { MemberNavigation } from "../member/navigation";
import { MediaSelectionInvalid } from "../media/published-media.server";
import { PhotoUnavailable } from "../media/published-photo.server";
import { listLibraryMedia } from "../media/library.server";
import { audienceLabels, publicationId } from "../publications/audience";
import { readDefaultAudience } from "../publications/audience-preference.server";
import { parseDraftInput, reorderMedia } from "../publications/draft";
import { DraftMissing, getDraft, NotGroupMember, publishGroupForMember, publishPersonal, saveDraft } from "../publications/draft.server";
import { mediaLabels, mediaSelectionError } from "../publications/media";
import { nodeWorldPublicationIdentity } from "../publications/repository.server";
import { configuredAuth, getAuthRuntime } from "../sessions/runtime.server";
import type { Route } from "./+types/publication-create";
import "./publication-create.css";

const privateHeaders = { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow" };
const createPath = "/publications/creer";

export function meta() { return [{ title: "Créer une publication · NodeFriends" }]; }
export function headers({ actionHeaders }: { actionHeaders: Headers }) {
  const wait = actionHeaders.get("Retry-After");
  return wait ? { ...privateHeaders, "Retry-After": wait } : privateHeaders;
}

async function author(request: Request) {
  const runtime = configuredAuth() && getAuthRuntime();
  if (!runtime) throw redirect("/", { headers: privateHeaders });
  const session = await runtime.readNodeWorldIdentity(request);
  if (!session) throw redirect("/?next=" + encodeURIComponent(createPath + new URL(request.url).search), { headers: privateHeaders });
  return { runtime, session };
}

export async function loader({ request }: Route.LoaderArgs) {
  const { runtime, session } = await author(request);
  const url = new URL(request.url);
  const groupId = url.searchParams.get("groupe");
  const group = groupId ? await publishGroupForMember(session.userId, groupId) : null;
  if (groupId && !group) throw new Response("Il faut être membre de ce groupe pour y publier.", { status: 403, headers: privateHeaders });
  const id = url.searchParams.get("brouillon");
  if (id !== null && !publicationId.test(id)) throw new Response("Brouillon introuvable.", { status: 404, headers: privateHeaders });
  const draft = id === null ? null : await getDraft(session.userId, id, group?.id ?? null);
  if (id && !draft) throw new Response("Brouillon introuvable.", { status: 404, headers: privateHeaders });
  const [identity, library, defaultAudience] = await Promise.all([
    nodeWorldPublicationIdentity(runtime.nodeWorldApi, session, session.userId),
    listLibraryMedia(session.userId),
    !group && !draft ? readDefaultAudience(session.userId) : null,
  ]);
  return data({ author: identity.label, draft, library, defaultAudience, group: group ?? null }, { headers: privateHeaders });
}

export async function action({ request }: Route.ActionArgs) {
  const { runtime, session } = await author(request);
  const error = (message: string, status: number) => data({ error: message }, { status, headers: privateHeaders });
  if (request.method !== "POST" || !runtime.sameOrigin(request)) return error("Action non autorisée.", 403);
  const form = await request.formData();
  if (!draftActorMatches(form, session.userId)) return error("Ce compte ne correspond pas à la rédaction.", 403);
  const intent = form.get("intent");
  const groupId = new URL(request.url).searchParams.get("groupe");
  if (groupId !== null && !await publishGroupForMember(session.userId, groupId)) {
    return error("Il faut être membre de ce groupe pour y publier.", 403);
  }
  const input = parseDraftInput(form, groupId);
  if (!input || (intent !== "save" && intent !== "publish")) return error("Ajoute du texte ou un média et choisis une audience valide.", 400);
  try {
    const alternatives = parseAlternatives(form, input.mediaIds);
    if (intent === "save") {
      const id = await saveDraft(session.userId, { ...input, alternatives });
      const params = new URLSearchParams({ brouillon: id });
      if (groupId) params.set("groupe", groupId);
      return redirect(createPath + "?" + params, { status: 303, headers: privateHeaders });
    }
    const post = await publishPersonal(session.userId, { ...input, alternatives });
    if (!input.groupId && input.audience === "PUBLIC") await refreshPublicProfile(session, runtime.nodeWorldApi).catch(() => {});
    return redirect("/publications/" + post, { status: 303, headers: privateHeaders });
  } catch (issue) {
    if (issue instanceof ActionLimitReached) return data({ error: issue.message }, { status: 429, headers: { ...privateHeaders, "Retry-After": String(issue.retryAfter) } });
    if (issue instanceof NotGroupMember) return error("Il faut être membre de ce groupe pour y publier.", 403);
    if (issue instanceof DraftMissing) return error("Brouillon introuvable.", 404);
    if (issue instanceof InvalidAlternative) return error(issue.message, 400);
    if (issue instanceof MediaSelectionInvalid) return error(issue.message, 400);
    if (issue instanceof PhotoUnavailable) return error("Un média sélectionné n’est pas disponible dans ta bibliothèque.", 400);
    return error("L’enregistrement n’a pas pu être confirmé.", 503);
  }
}

function Composer({ loaderData, actionData }: Route.ComponentProps) {
  const busy = useNavigation().state !== "idle";
  const { draft, library, group } = loaderData;
  const draftKey = "publication:create:" + (group?.id ?? "") + ":" + (draft?.id ?? "");
  const resumed = useRestoredDraft(draftKey);
  const [ids, setIds] = useState(resumed?.media ? retainedSelection(resumed.media, library.map(item => item.id)) : draft?.mediaIds ?? []);
  const [alternatives, setAlternatives] = useState<Alternatives>(() => storedAlternatives(resumed?.alternatives ?? draft?.mediaAlternatives));
  const [notice, setNotice] = useState("");
  const mediaFocus = useMediaOrderFocus(ids);
  const assets = new Map(library.map(item => [item.id, item]));
  const kinds = ids.flatMap(id => {
    const item = assets.get(id);
    return item ? [item.kind] : [];
  });
  const onlyPhotos = kinds.every(kind => kind === "PHOTO");

  const move = (id: string, direction: -1 | 1) => {
    const next = reorderMedia(ids, id, direction);
    mediaFocus.restoreAfterMove(id);
    setIds(next);
    setNotice((onlyPhotos ? "Photo" : "Média") + " en position " + (next.indexOf(id) + 1) + " sur " + next.length + ".");
  };

  return (
    <MemberNavigation>
      <main className="member-feed publication-compose">
        <Link to={group ? "/groupes/" + group.id : "/fil"}>{group ? "‹ Retour au groupe" : "‹ Fil d’actualité"}</Link>
        <h1>Créer une publication</h1>
        <p>{loaderData.author}</p>
        <p><Link to="/bibliotheque-medias">Ma bibliothèque de médias</Link></p>
        {draft && <p>Brouillon privé enregistré. Tu peux reprendre les modifications ici.</p>}
        <Form data-draft-kind="publication" data-draft-key={draftKey} method="post" action={group ? createPath + "?groupe=" + group.id : createPath}>
          <input type="hidden" name="mediaAlternatives" value={JSON.stringify(Object.fromEntries(ids.flatMap(id => alternatives[id] ? [[id, alternatives[id]]] : [])))} />
          {draft && <input type="hidden" name="draftId" value={draft.id} />}
          {group ? <p>Dans {group.name} · {group.visibility === "OPEN" ? "Visible par les membres NodeFriends connectés" : "Visible par les membres du groupe"}</p> : <>
          <label htmlFor="publication-audience">Audience</label>
          <select id="publication-audience" name="audience" defaultValue={resumed?.audience ?? draft?.audience ?? loaderData.defaultAudience ?? undefined}>
            <option value="FRIENDS">{audienceLabels.FRIENDS}</option>
            <option value="PUBLIC">{audienceLabels.PUBLIC}</option>
          </select></>}
          <label htmlFor="publication-body">Texte de la publication</label>
          <textarea id="publication-body" name="body" rows={8} defaultValue={resumed?.body ?? draft?.body} />
          <fieldset>
            <legend>Médias</legend>
            <p>Jusqu’à 10 photos, une musique et une vidéo classique. Un Short reste seul.</p>
            {library.length ? <ul className="compose-library-list">{library.map(item => (
              <li key={item.id}>
                <button type="button" className="button button-outline" disabled={ids.includes(item.id) || mediaSelectionError([...kinds, item.kind]) !== null}
                  onClick={() => { setIds([...ids, item.id]); setNotice(mediaLabels[item.kind] + " ajouté en position " + (ids.length + 1) + "."); }}>
                  Ajouter {item.fileName}
                </button> <small>{mediaLabels[item.kind]}</small>
              </li>
            ))}</ul> : <p>Aucun média dans ta bibliothèque.</p>}
            {ids.length > 0 && <>
              <h2>Réorganiser les médias</h2>
              <ol className="compose-selected" aria-label={onlyPhotos ? "Photos sélectionnées" : "Médias sélectionnés"}>{ids.map((id, index) => {
                const item = assets.get(id);
                const name = item?.fileName ?? "Média indisponible";
                return <li key={id} id={mediaFocus.itemId(id)} tabIndex={-1}>
                  <input type="hidden" name="mediaId" value={id} />
                  {item?.kind === "PHOTO" && <img src={"/bibliotheque-medias/" + id} alt="" width={64} height={64} />}
                  <span>{name}{item && item.kind !== "PHOTO" ? " · " + mediaLabels[item.kind] : ""}</span>
                  <button type="button" className="button button-outline" disabled={index === 0} onClick={() => move(id, -1)} aria-label={"Monter " + name}>Monter</button>
                  <button type="button" className="button button-outline" disabled={index === ids.length - 1} onClick={() => move(id, 1)} aria-label={"Descendre " + name}>Descendre</button>
                  <button type="button" className="button button-outline" onClick={() => { setIds(ids.filter(item => item !== id)); setNotice("Média retiré."); }} aria-label={"Retirer " + name}>Retirer</button>
                  {item && <AlternativeEditor key={id} asset={item} value={alternatives[id]} change={update => setAlternatives(current => ({ ...current, [id]: update(current[id] ?? {}) }))} />}
                </li>;
              })}</ol>
            </>}
            <p role="status">{notice}</p>
          </fieldset>
          {actionData?.error && <p role="alert">{actionData.error}</p>}
          {ids.some(id => { const part = assets.get(id); return part && needsAlternative(part.kind, alternatives[id]); }) && <p className="media-alternative-reminder">Certains médias n’ont pas encore de texte alternatif, de transcription ou de sous-titres. Tu peux les ajouter avant de publier, ou continuer sans.</p>}
          <div className="compose-actions">
            <button type="submit" name="intent" value="publish" className="button button-primary" disabled={busy}>Publier</button>
            <button type="submit" name="intent" value="save" className="button button-outline" disabled={busy}>Enregistrer le brouillon</button>
          </div>
        </Form>
      </main>
    </MemberNavigation>
  );
}

export default function CreatePublication(props: Route.ComponentProps) {
  return <Composer key={props.loaderData.draft?.id ?? props.loaderData.group?.id ?? "new"} {...props} />;
}

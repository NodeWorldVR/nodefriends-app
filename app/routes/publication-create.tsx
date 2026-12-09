import { useState } from "react";
import { data, Form, Link, redirect, useNavigation } from "react-router";
import { MemberNavigation } from "../member/navigation";
import { listLibraryMedia } from "../media/library.server";
import { audienceLabels, defaultPublicationAudience, publicationId } from "../publications/audience";
import { maxDraftPhotos, parseDraftInput, reorderMedia } from "../publications/draft";
import { DraftMediaUnavailable, DraftMissing, getDraft, publishText, saveDraft } from "../publications/draft.server";
import { nodeWorldPublicationIdentity } from "../publications/repository.server";
import { configuredAuth, getAuthRuntime } from "../sessions/runtime.server";
import type { Route } from "./+types/publication-create";
import "./publication-create.css";

const privateHeaders = { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow" };
const createPath = "/publications/creer";

export function meta() { return [{ title: "Créer une publication · NodeFriends" }]; }
export function headers() { return privateHeaders; }

async function author(request: Request) {
  const runtime = configuredAuth() && getAuthRuntime();
  if (!runtime) throw redirect("/", { headers: privateHeaders });
  const session = await runtime.readNodeWorldIdentity(request);
  if (!session) throw redirect("/?next=" + encodeURIComponent(createPath + new URL(request.url).search), { headers: privateHeaders });
  return { runtime, session };
}

export async function loader({ request }: Route.LoaderArgs) {
  const { runtime, session } = await author(request);
  const id = new URL(request.url).searchParams.get("brouillon");
  if (id !== null && !publicationId.test(id)) throw new Response("Brouillon introuvable.", { status: 404, headers: privateHeaders });
  const draft = id === null ? null : await getDraft(session.userId, id);
  if (id && !draft) throw new Response("Brouillon introuvable.", { status: 404, headers: privateHeaders });
  const [identity, library] = await Promise.all([
    nodeWorldPublicationIdentity(runtime.nodeWorldApi, session, session.userId),
    listLibraryMedia(session.userId),
  ]);
  const photos = library.filter(item => item.kind === "PHOTO");
  return data({ author: identity.label, draft, photos }, { headers: privateHeaders });
}

export async function action({ request }: Route.ActionArgs) {
  const { runtime, session } = await author(request);
  const error = (message: string, status: number) => data({ error: message }, { status, headers: privateHeaders });
  if (request.method !== "POST" || !runtime.sameOrigin(request)) return error("Action non autorisée.", 403);
  const form = await request.formData();
  const intent = form.get("intent");
  const input = parseDraftInput(form);
  if (!input || (intent !== "save" && intent !== "publish")) return error("Ajoute du texte ou une photo et choisis une audience valide.", 400);
  try {
    if (intent === "save") {
      const id = await saveDraft(session.userId, input);
      return redirect(createPath + "?brouillon=" + id, { status: 303, headers: privateHeaders });
    }
    if (input.mediaIds.length) return error("La publication des photos n’est pas encore disponible. Enregistre le brouillon pour conserver ta sélection.", 409);
    const post = await publishText(session.userId, input);
    return redirect("/publications/" + post, { status: 303, headers: privateHeaders });
  } catch (issue) {
    if (issue instanceof DraftMissing) return error("Brouillon introuvable.", 404);
    if (issue instanceof DraftMediaUnavailable) return error("Un média sélectionné n’est pas disponible dans ta bibliothèque.", 400);
    return error("L’enregistrement n’a pas pu être confirmé.", 503);
  }
}

function Composer({ loaderData, actionData }: Route.ComponentProps) {
  const busy = useNavigation().state !== "idle";
  const { draft, photos } = loaderData;
  const [ids, setIds] = useState(draft?.mediaIds ?? []);
  const [notice, setNotice] = useState("");
  const names = new Map(photos.map(photo => [photo.id, photo.fileName]));

  const move = (id: string, direction: -1 | 1) => {
    const next = reorderMedia(ids, id, direction);
    setIds(next);
    setNotice("Photo en position " + (next.indexOf(id) + 1) + " sur " + next.length + ".");
  };

  return (
    <MemberNavigation>
      <main className="member-feed publication-compose">
        <Link to="/fil">‹ Fil d’actualité</Link>
        <h1>Créer une publication</h1>
        <p>{loaderData.author}</p>
        <p><Link to="/bibliotheque-medias">Ma bibliothèque de médias</Link></p>
        {draft && <p>Brouillon privé enregistré. Tu peux reprendre les modifications ici.</p>}
        <Form method="post">
          {draft && <input type="hidden" name="draftId" value={draft.id} />}
          <label htmlFor="publication-audience">Audience</label>
          <select id="publication-audience" name="audience" defaultValue={draft?.audience ?? defaultPublicationAudience}>
            <option value="FRIENDS">{audienceLabels.FRIENDS}</option>
            <option value="PUBLIC">{audienceLabels.PUBLIC}</option>
          </select>
          <label htmlFor="publication-body">Texte de la publication</label>
          <textarea id="publication-body" name="body" rows={8} defaultValue={draft?.body} />
          <fieldset>
            <legend>Médias</legend>
            <p>Choisis jusqu’à {maxDraftPhotos} photos de ta bibliothèque privée.</p>
            {photos.length ? <ul className="compose-library-list">{photos.map(photo => (
              <li key={photo.id}><button type="button" className="button button-outline" disabled={ids.includes(photo.id) || ids.length >= maxDraftPhotos}
                onClick={() => { setIds([...ids, photo.id]); setNotice("Photo ajoutée en position " + (ids.length + 1) + "."); }}>
                Ajouter {photo.fileName}
              </button></li>
            ))}</ul> : <p>Aucune photo dans ta bibliothèque.</p>}
            {ids.length > 0 && <>
              <h2>Réorganiser les médias</h2>
              <ol className="compose-selected" aria-label="Photos sélectionnées">{ids.map((id, index) => (
                <li key={id}>
                  <input type="hidden" name="mediaId" value={id} />
                  {names.has(id) && <img src={"/bibliotheque-medias/" + id} alt="" width={64} height={64} />}
                  <span>{names.get(id) ?? "Photo indisponible"}</span>
                  <button type="button" className="button button-outline" disabled={index === 0} onClick={() => move(id, -1)} aria-label={"Monter " + (names.get(id) ?? "la photo")}>Monter</button>
                  <button type="button" className="button button-outline" disabled={index === ids.length - 1} onClick={() => move(id, 1)} aria-label={"Descendre " + (names.get(id) ?? "la photo")}>Descendre</button>
                  <button type="button" className="button button-outline" onClick={() => { setIds(ids.filter(item => item !== id)); setNotice("Photo retirée."); }} aria-label={"Retirer " + (names.get(id) ?? "la photo")}>Retirer</button>
                </li>
              ))}</ol>
              <p>Les photos peuvent être conservées dans le brouillon, mais pas encore publiées.</p>
            </>}
            <p role="status">{notice}</p>
          </fieldset>
          {actionData?.error && <p role="alert">{actionData.error}</p>}
          <div className="compose-actions">
            <button type="submit" name="intent" value="publish" className="button button-primary" disabled={busy || ids.length > 0}>Publier</button>
            <button type="submit" name="intent" value="save" className="button button-outline" disabled={busy}>Enregistrer le brouillon</button>
          </div>
        </Form>
      </main>
    </MemberNavigation>
  );
}

export default function CreatePublication(props: Route.ComponentProps) {
  return <Composer key={props.loaderData.draft?.id ?? "new"} {...props} />;
}

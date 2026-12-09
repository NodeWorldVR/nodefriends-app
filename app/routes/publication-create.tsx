import { useState } from "react";
import { data, Form, Link, redirect, useNavigation } from "react-router";
import { MemberNavigation } from "../member/navigation";
import { MediaSelectionInvalid } from "../media/published-media.server";
import { PhotoUnavailable } from "../media/published-photo.server";
import { listLibraryMedia } from "../media/library.server";
import { audienceLabels, defaultPublicationAudience, publicationId } from "../publications/audience";
import { parseDraftInput, reorderMedia } from "../publications/draft";
import { DraftMissing, getDraft, publishPersonal, saveDraft } from "../publications/draft.server";
import { mediaLabels, mediaSelectionError } from "../publications/media";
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
  return data({ author: identity.label, draft, library }, { headers: privateHeaders });
}

export async function action({ request }: Route.ActionArgs) {
  const { runtime, session } = await author(request);
  const error = (message: string, status: number) => data({ error: message }, { status, headers: privateHeaders });
  if (request.method !== "POST" || !runtime.sameOrigin(request)) return error("Action non autorisée.", 403);
  const form = await request.formData();
  const intent = form.get("intent");
  const input = parseDraftInput(form);
  if (!input || (intent !== "save" && intent !== "publish")) return error("Ajoute du texte ou un média et choisis une audience valide.", 400);
  try {
    if (intent === "save") {
      const id = await saveDraft(session.userId, input);
      return redirect(createPath + "?brouillon=" + id, { status: 303, headers: privateHeaders });
    }
    const post = await publishPersonal(session.userId, input);
    return redirect("/publications/" + post, { status: 303, headers: privateHeaders });
  } catch (issue) {
    if (issue instanceof DraftMissing) return error("Brouillon introuvable.", 404);
    if (issue instanceof MediaSelectionInvalid) return error(issue.message, 400);
    if (issue instanceof PhotoUnavailable) return error("Un média sélectionné n’est pas disponible dans ta bibliothèque.", 400);
    return error("L’enregistrement n’a pas pu être confirmé.", 503);
  }
}

function Composer({ loaderData, actionData }: Route.ComponentProps) {
  const busy = useNavigation().state !== "idle";
  const { draft, library } = loaderData;
  const [ids, setIds] = useState(draft?.mediaIds ?? []);
  const [notice, setNotice] = useState("");
  const assets = new Map(library.map(item => [item.id, item]));
  const kinds = ids.flatMap(id => {
    const item = assets.get(id);
    return item ? [item.kind] : [];
  });
  const onlyPhotos = kinds.every(kind => kind === "PHOTO");

  const move = (id: string, direction: -1 | 1) => {
    const next = reorderMedia(ids, id, direction);
    setIds(next);
    setNotice((onlyPhotos ? "Photo" : "Média") + " en position " + (next.indexOf(id) + 1) + " sur " + next.length + ".");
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
                return <li key={id}>
                  <input type="hidden" name="mediaId" value={id} />
                  {item?.kind === "PHOTO" && <img src={"/bibliotheque-medias/" + id} alt="" width={64} height={64} />}
                  <span>{name}{item && item.kind !== "PHOTO" ? " · " + mediaLabels[item.kind] : ""}</span>
                  <button type="button" className="button button-outline" disabled={index === 0} onClick={() => move(id, -1)} aria-label={"Monter " + name}>Monter</button>
                  <button type="button" className="button button-outline" disabled={index === ids.length - 1} onClick={() => move(id, 1)} aria-label={"Descendre " + name}>Descendre</button>
                  <button type="button" className="button button-outline" onClick={() => { setIds(ids.filter(item => item !== id)); setNotice("Média retiré."); }} aria-label={"Retirer " + name}>Retirer</button>
                </li>;
              })}</ol>
            </>}
            <p role="status">{notice}</p>
          </fieldset>
          {actionData?.error && <p role="alert">{actionData.error}</p>}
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
  return <Composer key={props.loaderData.draft?.id ?? "new"} {...props} />;
}

import { Image, Music2, Video, Film } from "lucide-react";
import { MemberAvatar } from "../member/visual-components";
import { randomUUID } from "node:crypto";
import { AlternativeEditor, needsAlternative } from "../publications/alternatives-editor";
import { storedAlternatives, type Alternatives } from "../publications/alternatives";
import { useClearDraft, useMarkUncertainDraft, useRestoredDraft } from "../recovery/draft-boundary";
import { retainedSelection } from "../recovery/drafts";
import { useMediaOrderFocus } from "../accessibility/media-order-focus";
import { useRef, useState, type FormEvent } from "react";
import { data, Form, Link, redirect, useNavigate, useNavigation } from "react-router";
import { MemberNavigation } from "../member/navigation";
import { listLibraryMedia } from "../media/library.server";
import { audienceLabels, publicationId } from "../publications/audience";
import { readDefaultAudience } from "../publications/audience-preference.server";
import { reorderMedia } from "../publications/draft";
import { getDraft, publishedDraft, publishGroupForMember } from "../publications/draft.server";
import { publicationCreatePath as createPath, publicationDestination, publicationResponseHeader, publicationResponseMode, publicationSendPath, publicationSubmissionField } from "../publications/publish-attempt";
import { mediaLabels, mediaSelectionError } from "../publications/media";
import { createPublicationAction, publicationAuthor, publicationPrivateHeaders as privateHeaders } from "../publications/create-action.server";
import { nodeWorldPublicationIdentity } from "../publications/repository.server";
import type { Route } from "./+types/publication-create";
import "./publication-create.css";


export function meta() { return [{ title: "Créer une publication · NodeFriends" }]; }
export function headers({ actionHeaders }: { actionHeaders: Headers }) {
  const wait = actionHeaders.get("Retry-After");
  return wait ? { ...privateHeaders, "Retry-After": wait } : privateHeaders;
}

export async function loader({ request }: Route.LoaderArgs) {
  const { runtime, session } = await publicationAuthor(request);
  const url = new URL(request.url);
  const groupId = url.searchParams.get("groupe");
  const group = groupId ? await publishGroupForMember(session.userId, groupId) : null;
  if (groupId && !group) throw new Response("Il faut être membre de ce groupe pour y publier.", { status: 403, headers: privateHeaders });
  const id = url.searchParams.get("brouillon");
  if (id !== null && !publicationId.test(id)) throw new Response("Brouillon introuvable.", { status: 404, headers: privateHeaders });
  const draft = id === null ? null : await getDraft(session.userId, id, group?.id ?? null);
  if (id && !draft) {
    const published = await publishedDraft(session.userId, id, group?.id ?? null);
    if (published) throw redirect("/publications/" + published, { headers: privateHeaders });
    throw new Response("Brouillon introuvable.", { status: 404, headers: privateHeaders });
  }
  const [identity, library, defaultAudience] = await Promise.all([
    nodeWorldPublicationIdentity(runtime.nodeWorldApi, session, session.userId),
    listLibraryMedia(session.userId),
    !group && !draft ? readDefaultAudience(session.userId) : null,
  ]);
  return data({ author: identity.label, draft, library, defaultAudience, submission: draft?.id ?? randomUUID(), group: group ?? null }, { headers: privateHeaders });
}

export function action({ request }: Route.ActionArgs) { return createPublicationAction(request); }

const formatOptions = [
  ["PHOTO", "Photo", Image], ["MUSIC", "Musique", Music2], ["VIDEO", "Vidéo", Video], ["SHORT", "Short", Film],
] as const;

function Composer({ loaderData, actionData }: Route.ComponentProps) {
  const busy = useNavigation().state !== "idle";
  const navigate = useNavigate();
  const clearDraft = useClearDraft();
  const markUncertain = useMarkUncertainDraft();
  const { draft, library, group } = loaderData;
  const draftKey = "publication:create:" + (group?.id ?? "") + ":" + (draft?.id ?? "");
  const resumed = useRestoredDraft(draftKey);
  const [revision, setRevision] = useState(resumed?.revision ?? draft?.updatedAt.toISOString());
  const [conflict, setConflict] = useState(false);
  const [submission] = useState(resumed?.submission ?? loaderData.submission);
  const [uncertain, setUncertain] = useState(resumed?.uncertain === true && Boolean(resumed.submission));
  const [pending, setPending] = useState(false);
  const [publishError, setPublishError] = useState("");
  const publishing = useRef(false);
  const [ids, setIds] = useState(resumed?.media ? (resumed.uncertain && resumed.submission ? resumed.media : retainedSelection(resumed.media, library.map(item => item.id))) : draft?.mediaIds ?? []);
  const [format, setFormat] = useState<(typeof formatOptions)[number][0] | null>(null);
  const visibleLibrary = format ? library.filter(item => item.kind === format) : library;
  const locked = pending || uncertain;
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

  async function submit(event: FormEvent<HTMLFormElement>) {
    const button = (event.nativeEvent as SubmitEvent).submitter;
    const saving = button instanceof HTMLButtonElement && button.value === "save";
    if (saving && locked) { event.preventDefault(); return; }
    if (saving && !draft) return;
    event.preventDefault();
    if (publishing.current) return;
    const form = event.currentTarget;
    const fields = new FormData(form);
    fields.set("intent", saving ? "save" : "publish");
    // Pas de navigation/revalidation du routeur sur un échec réseau : la saisie
    // et l’identifiant restent dans l’onglet, même si le serveur a fini son travail.
    publishing.current = true;
    setPending(true);
    setPublishError("");
    setConflict(false);
    if (saving) setNotice("");
    else markUncertain(draftKey, true);
    try {
      const result = await fetch(publicationSendPath + new URL(form.action).search, {
        method: "POST", body: fields, credentials: "same-origin", redirect: "error", cache: "no-store",
        headers: { [publicationResponseHeader]: publicationResponseMode },
      });
      const payload = await result.json() as { error?: unknown; draftVersion?: unknown };
      if (!form.isConnected) return;
      if (saving && result.ok && typeof payload.draftVersion === "string") {
        setRevision(payload.draftVersion);
        setNotice("Brouillon enregistré.");
        return;
      }
      const destination = result.ok ? publicationDestination(payload) : null;
      if (destination) {
        clearDraft(draftKey);
        void navigate(destination, { replace: true });
        return;
      }
      if (result.status >= 400 && result.status < 500 && typeof payload.error === "string") {
        setPublishError(payload.error);
        if (result.status === 409 && draft) setConflict(true);
        // Une réponse de refus au premier clic est définitive ; après une
        // panne antérieure elle ne prouve pas l'absence de publication.
        if (!saving && !uncertain) markUncertain(draftKey, false);
        return;
      }
      if (saving) setPublishError("L’enregistrement du brouillon n’a pas pu être confirmé.");
      else setUncertain(true);
    } catch {
      if (form.isConnected) {
        if (saving) setPublishError("L’enregistrement du brouillon n’a pas pu être confirmé.");
        else setUncertain(true);
      }
    } finally {
      publishing.current = false;
      if (form.isConnected) setPending(false);
    }
  }

  return (
    <MemberNavigation>
      <main className="member-feed publication-compose">
        <Link to={group ? "/groupes/" + group.id : "/fil"}>{group ? "‹ Retour au groupe" : "‹ Fil d’actualité"}</Link>
        <h1>Créer une publication</h1>
        {draft && <p>Brouillon privé enregistré. Tu peux reprendre les modifications ici.</p>}
        <Form data-draft-kind="publication" data-draft-key={draftKey} method="post"
          action={group ? createPath + "?groupe=" + group.id : createPath} onSubmit={submit}>
          <input type="hidden" name={publicationSubmissionField} value={submission} />
          <div inert={locked} className="compose-fields">
          <input type="hidden" name="mediaAlternatives" value={JSON.stringify(Object.fromEntries(ids.flatMap(id => alternatives[id] ? [[id, alternatives[id]]] : [])))} />
          {draft && <><input type="hidden" name="draftId" value={draft.id} /><input type="hidden" name="revision" value={revision} /></>}
          <div className="compose-author"><MemberAvatar /><strong>{loaderData.author}</strong><div className="compose-audience">
          {group ? <p>Dans {group.name} · {group.visibility === "OPEN" ? "Visible par les membres NodeFriends connectés" : "Visible par les membres du groupe"}</p> : <>
          <label htmlFor="publication-audience">Audience</label>
          <select id="publication-audience" name="audience" defaultValue={resumed?.audience ?? draft?.audience ?? loaderData.defaultAudience ?? undefined}>
            <option value="FRIENDS">{audienceLabels.FRIENDS}</option>
            <option value="PUBLIC">{audienceLabels.PUBLIC}</option>
          </select></>}
          </div></div>
          <label htmlFor="publication-body">Texte de la publication</label>
          <textarea id="publication-body" name="body" rows={4} placeholder="Quoi de neuf ?" defaultValue={resumed?.body ?? draft?.body} />
          <fieldset>
            <legend>Médias</legend>
            <p>Jusqu’à 10 photos, une musique et une vidéo classique. Un Short reste seul.</p>
            <div className="compose-formats" role="group" aria-label="Filtrer les médias par format">
              {formatOptions.map(([kind, label, Icon]) => <button key={kind} type="button" className="button button-outline"
                aria-pressed={format === kind} onClick={() => setFormat(format === kind ? null : kind)}>
                <Icon size={18} aria-hidden="true" /> {label}
              </button>)}
              <Link to="/bibliotheque-medias">Ma bibliothèque de médias</Link>
            </div>
            {!!ids.length && <ul className="compose-preview-strip" aria-label="Aperçu des médias sélectionnés">
              {ids.map(id => {
                const item = assets.get(id);
                return item ? <li key={id} title={item.fileName}>
                  {item.kind === "PHOTO" ? <img src={"/bibliotheque-medias/" + id} alt={item.fileName} /> :
                    <span><Film size={20} aria-hidden="true" />{item.fileName}</span>}
                </li> : null;
              })}
            </ul>}
            {visibleLibrary.length ? <ul className="compose-library-list">{visibleLibrary.map(item => (
              <li key={item.id}>
                <button type="button" className="button button-outline" disabled={ids.includes(item.id) || mediaSelectionError([...kinds, item.kind]) !== null}
                  onClick={() => { setIds([...ids, item.id]); setNotice(mediaLabels[item.kind] + " ajouté en position " + (ids.length + 1) + "."); }}>
                  {item.kind === "PHOTO" ? <img loading="lazy" src={"/bibliotheque-medias/" + item.id} alt="" /> :
                    <span className="compose-media-icon" aria-hidden="true">{item.kind === "MUSIC" ? <Music2 /> : <Video />}</span>}
                  <span>Ajouter {item.fileName}</span>
                </button> <small>{mediaLabels[item.kind]}</small>
              </li>
            ))}</ul> : <p>{format && library.length ? "Aucun média de ce format dans ta bibliothèque." : "Aucun média dans ta bibliothèque."}</p>}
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
          {ids.some(id => { const part = assets.get(id); return part && needsAlternative(part.kind, alternatives[id]); }) && <p className="media-alternative-reminder">Certains médias n’ont pas encore de texte alternatif, de transcription ou de sous-titres. Tu peux les ajouter avant de publier, ou continuer sans.</p>}
          </div>
          {(actionData?.error || publishError) && <p role="alert">{publishError || actionData?.error}</p>}
          {conflict && draft && <Link to={createPath + "?" + new URLSearchParams({ brouillon: draft.id, ...(group ? { groupe: group.id } : {}) })} target="_blank" rel="noopener">Ouvrir la dernière version dans un autre onglet</Link>}
          {pending && <p role="status">Traitement en cours…</p>}
          {uncertain && !pending && <p role="status">Publication non confirmée. Ta saisie est conservée. Rien ne sera renvoyé automatiquement.</p>}
          <div className="compose-actions">
            <button type="submit" name="intent" value="publish" className="button button-primary" disabled={busy || pending}>{uncertain ? "Réessayer sans doublon" : "Publier"}</button>
            <button type="submit" name="intent" value="save" className="button button-outline" disabled={busy || locked}>Enregistrer le brouillon</button>
          </div>
        </Form>
      </main>
    </MemberNavigation>
  );
}

export default function CreatePublication(props: Route.ComponentProps) {
  return <Composer key={props.loaderData.draft?.id ?? props.loaderData.group?.id ?? "new"} {...props} />;
}

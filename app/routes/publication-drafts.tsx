import { data, Form, Link, redirect, useNavigation } from "react-router";
import { MemberNavigation } from "../member/navigation";
import { audienceLabels } from "../publications/audience";
import { publicationAuthor, publicationPrivateHeaders } from "../publications/create-action.server";
import { draftDeletionInput, draftListHref, draftListPath } from "../publications/draft-list";
import { draftDeletionPreview, DraftPageNotFound, listOwnDrafts, removeOwnDraft } from "../publications/draft-list.server";
import { publicationCreatePath } from "../publications/publish-attempt";
import type { Route } from "./+types/publication-drafts";

export function meta() { return [{ title: "Mes brouillons · NodeFriends" }]; }
export function headers() { return publicationPrivateHeaders; }

export async function loader({ request }: Route.LoaderArgs) {
  const { session } = await publicationAuthor(request, draftListPath);
  const query = new URL(request.url).searchParams;
  const before = query.get("avant");
  const targets = query.getAll("supprimer");
  const deleted = query.get("resultat") === "brouillon-supprime";
  try {
    if (targets.length) {
      if (targets.length !== 1 || !targets[0]) throw new DraftPageNotFound();
      const confirmation = await draftDeletionPreview(session.userId, targets[0]);
      return data({ entries: [], next: null, before, confirmation, deleted: false, error: null }, { headers: publicationPrivateHeaders });
    }
    return data({ ...await listOwnDrafts(session.userId, before), before, confirmation: null, deleted, error: null }, { headers: publicationPrivateHeaders });
  } catch (issue) {
    const missing = issue instanceof DraftPageNotFound;
    return data({ entries: [], next: null, before, confirmation: null, deleted: false, error: missing
      ? "Cette page de brouillons n’est plus disponible." : "Impossible de charger tes brouillons pour le moment." },
      { status: missing ? 404 : 503, headers: publicationPrivateHeaders });
  }
}

export async function action({ request }: Route.ActionArgs) {
  const { runtime, session } = await publicationAuthor(request, draftListPath);
  const fail = (error: string, status: number) => data({ error }, { status, headers: publicationPrivateHeaders });
  if (request.method !== "POST" || !runtime.sameOrigin(request)) return fail("Action non autorisée.", 403);
  const input = draftDeletionInput(new URL(request.url).searchParams.getAll("supprimer"), await request.formData());
  if (!input) return fail("La suppression du brouillon n’a pas été confirmée.", 400);
  try {
    if (!await removeOwnDraft(session.userId, input.id, input.updatedAt)) return fail("Ce brouillon a changé ou n’est plus disponible. Vérifie-le avant de confirmer à nouveau.", 409);
  } catch {
    return fail("Impossible de confirmer la suppression. Vérifie ta liste avant de réessayer.", 503);
  }
  return redirect(draftListPath + "?resultat=brouillon-supprime", { status: 303, headers: publicationPrivateHeaders });
}

const date = new Intl.DateTimeFormat("fr-FR", { dateStyle: "long", timeZone: "UTC" });
export default function PublicationDrafts({ loaderData, actionData }: Route.ComponentProps) {
  const { entries, next, before, error, confirmation, deleted } = loaderData;
  const busy = useNavigation().state !== "idle";
  return <MemberNavigation><main className="member-feed">
    <h1>Mes brouillons</h1>
    <p>Toi seul peux voir tes brouillons. Ils sont conservés jusqu’à leur publication ou leur suppression.</p>
    {actionData?.error && !error && <p role="alert">{actionData.error}</p>}
    {deleted && !actionData?.error && <p role="status">Brouillon supprimé.</p>}
    <p><Link className="button button-primary" to={publicationCreatePath}>Créer une publication</Link></p>
    {error ? <p role="alert">{actionData?.error ?? error} <Link to={draftListPath}>Revenir aux brouillons</Link></p> : confirmation ?
      <section aria-labelledby="confirm-draft-deletion">
        <h2 id="confirm-draft-deletion">Supprimer ce brouillon ?</h2>
        <p>{confirmation.excerpt}</p>
        <p>Ce brouillon sera définitivement supprimé. Les fichiers de ta bibliothèque resteront disponibles.</p>
        <Form method="post" className="draft-confirm-actions" action={draftListHref(before, confirmation.id)}>
          <input type="hidden" name="version" value={confirmation.version} />
          <button type="submit" className="button button-outline" name="intent" value="delete-draft" disabled={busy}>Confirmer la suppression</button>
          <Link className="button button-outline" to={draftListHref(before)}>Annuler</Link>
        </Form>
      </section> : <>
      {!entries.length ? <p>Tu n’as aucun brouillon enregistré.</p> :
        <ul className="draft-list" aria-label="Tes brouillons enregistrés">{entries.map(item => <li key={item.id}>
          <article>
            <h2>{item.href ? <Link to={item.href}>{item.excerpt}</Link> : item.excerpt}</h2>
            <p><Link to={draftListHref(before, item.id)} aria-label={"Supprimer le brouillon : " + item.excerpt}>Supprimer</Link></p>
            <p>{item.group ? "Groupe : " + item.group : audienceLabels[item.audience]} · {item.mediaCount === 1 ? "1 média" : item.mediaCount + " médias"} · Modifié le <time dateTime={item.updatedAt}>{date.format(new Date(item.updatedAt))}</time></p>
          </article>
        </li>)}</ul>}
      {before && <p><Link to={draftListPath}>Revenir aux derniers brouillons</Link></p>}
      {next && <p><Link to={draftListPath + "?avant=" + encodeURIComponent(next)}>Voir les brouillons précédents</Link></p>}
    </>}
  </main></MemberNavigation>;
}

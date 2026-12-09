import { data, Link } from "react-router";
import { MemberNavigation } from "../member/navigation";
import { audienceLabels } from "../publications/audience";
import { publicationAuthor, publicationPrivateHeaders } from "../publications/create-action.server";
import { draftListPath } from "../publications/draft-list";
import { DraftPageNotFound, listOwnDrafts } from "../publications/draft-list.server";
import { publicationCreatePath } from "../publications/publish-attempt";
import type { Route } from "./+types/publication-drafts";

export function meta() { return [{ title: "Mes brouillons · NodeFriends" }]; }
export function headers() { return publicationPrivateHeaders; }

export async function loader({ request }: Route.LoaderArgs) {
  const { session } = await publicationAuthor(request, draftListPath);
  const before = new URL(request.url).searchParams.get("avant");
  try {
    return data({ ...await listOwnDrafts(session.userId, before), before, error: null }, { headers: publicationPrivateHeaders });
  } catch (issue) {
    const missing = issue instanceof DraftPageNotFound;
    return data({ entries: [], next: null, before, error: missing
      ? "Cette page de brouillons n’est plus disponible." : "Impossible de charger tes brouillons pour le moment." },
      { status: missing ? 404 : 503, headers: publicationPrivateHeaders });
  }
}

const date = new Intl.DateTimeFormat("fr-FR", { dateStyle: "long", timeZone: "UTC" });
export default function PublicationDrafts({ loaderData }: Route.ComponentProps) {
  const { entries, next, before, error } = loaderData;
  return <MemberNavigation><main className="member-feed">
    <h1>Mes brouillons</h1>
    <p>Toi seul peux voir tes brouillons. Ils ne sont pas publiés.</p>
    <p><Link className="button button-primary" to={publicationCreatePath}>Créer une publication</Link></p>
    {error ? <p role="alert">{error} <Link to={draftListPath}>Revenir aux brouillons</Link></p> : <>
      {!entries.length ? <p>Tu n’as aucun brouillon enregistré.</p> :
        <ul className="draft-list" aria-label="Tes brouillons enregistrés">{entries.map(item => <li key={item.id}>
          <article>
            <h2>{item.href ? <Link to={item.href}>{item.excerpt}</Link> : item.excerpt}</h2>
            <p>{item.group ? "Groupe : " + item.group : audienceLabels[item.audience]} · {item.mediaCount === 1 ? "1 média" : item.mediaCount + " médias"} · Modifié le <time dateTime={item.updatedAt}>{date.format(new Date(item.updatedAt))}</time></p>
          </article>
        </li>)}</ul>}
      {before && <p><Link to={draftListPath}>Revenir aux derniers brouillons</Link></p>}
      {next && <p><Link to={draftListPath + "?avant=" + encodeURIComponent(next)}>Voir les brouillons précédents</Link></p>}
    </>}
  </main></MemberNavigation>;
}

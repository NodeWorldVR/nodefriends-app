import { data, Link, redirect } from "react-router";
import { MemberNavigation } from "../member/navigation";
import { audienceLabels } from "../publications/audience";
import { SaveButton } from "../publications/save-button";
import { readSaved } from "../publications/saved.server";
import { configuredAuth, getAuthRuntime } from "../sessions/runtime.server";
import type { Route } from "./+types/saved-publications";

const noStore = { "Cache-Control": "private, no-store" };
export function headers() { return noStore; }

export async function loader({ request }: Route.LoaderArgs) {
  const auth = configuredAuth() && getAuthRuntime();
  if (!auth) return redirect("/", { headers: noStore });
  const viewer = await auth.readNodeWorldIdentity(request);
  const url = new URL(request.url);
  if (!viewer) return redirect("/?next=" + encodeURIComponent(url.pathname + url.search), { headers: noStore });
  return data(await readSaved(viewer, auth.nodeWorldApi, url.searchParams.get("avant")), { headers: noStore });
}

export default function SavedPublications({ loaderData }: Route.ComponentProps) {
  return (
    <MemberNavigation>
      <main className="member-feed">
        <h1>Enregistrés</h1>
        <p>Cette liste n’est visible que par toi.</p>
        {!loaderData.items.length && <p>Aucune publication enregistrée visible pour le moment.</p>}
        <ul className="saved-list" aria-label="Publications enregistrées">
          {loaderData.items.map(item => <li key={item.id}>
            <strong>{item.author}</strong>{" · "}{item.groupName ?? audienceLabels[item.audience]}{" · Enregistré "}
            <time dateTime={item.savedAt}>{item.timeLabel}</time>
            {item.body && <p>{item.body}</p>}
            <Link to={`/publications/${item.id}`}>Ouvrir la publication</Link>
            <SaveButton id={item.id} saved />
          </li>)}
        </ul>
        {loaderData.previous && <Link to={"/enregistres?avant=" + loaderData.previous}>Enregistrements précédents</Link>}
      </main>
    </MemberNavigation>
  );
}

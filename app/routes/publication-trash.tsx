import { data, Form, Link, redirect } from "react-router";
import { MemberNavigation } from "../member/navigation";
import { publicationTrashPath } from "../publications/lifecycle";
import { publicationTrash, setPublicationRemoved } from "../publications/lifecycle.server";
import { configuredAuth, getAuthRuntime } from "../sessions/runtime.server";
import type { Route } from "./+types/publication-trash";

const privateHeaders = { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow" };
export function headers() { return privateHeaders; }
export async function loader({ request }: Route.LoaderArgs) {
  const auth = configuredAuth() && getAuthRuntime();
  const viewer = auth && await auth.readNodeWorldIdentity(request);
  if (!viewer) return redirect("/?next=" + encodeURIComponent(publicationTrashPath), { headers: privateHeaders });
  return data({ items: await publicationTrash(viewer.userId) }, { headers: privateHeaders });
}
export async function action({ request }: Route.ActionArgs) {
  const auth = configuredAuth() && getAuthRuntime();
  const fail = (error: string, status: number) => data({ error }, { status, headers: privateHeaders });
  if (!auth || request.method !== "POST" || !auth.sameOrigin(request)) return fail("Action non autorisée.", 403);
  const viewer = await auth.readNodeWorldIdentity(request);
  if (!viewer) return fail("Connecte-toi pour restaurer une publication.", 401);
  const form = await request.formData();
  const id = form.get("publication");
  if (typeof id !== "string" || form.get("intent") !== "restore" || !await setPublicationRemoved(viewer, id, false))
    return fail("Cette publication ne peut plus être restaurée.", 404);
  return redirect("/publications/" + id, { status: 303, headers: privateHeaders });
}

const display = new Intl.DateTimeFormat("fr-FR", { dateStyle: "long", timeStyle: "short", timeZone: "UTC" });
export default function PublicationTrash({ loaderData, actionData }: Route.ComponentProps) {
  return <MemberNavigation><main className="member-feed">
    <Link to="/profil">Retour au profil</Link>
    <h1>Corbeille des publications</h1>
    <p>Tu peux restaurer un post pendant les 30 jours qui suivent son retrait.</p>
    {actionData?.error && <p role="alert">{actionData.error}</p>}
    {!loaderData.items.length && <p>Aucune publication restaurable.</p>}
    {loaderData.items.map(item => <article className="group-feed-post" key={item.id}>
      <p>{item.body.trim() ? item.body.slice(0, 250) : "Publication avec médias"}</p>
      <p>Restaurable jusqu’au <time dateTime={item.deadline}>{display.format(new Date(item.deadline))} UTC</time>.</p>
      <Form method="post">
        <input type="hidden" name="publication" value={item.id} />
        <button className="button button-primary" name="intent" value="restore">Restaurer la publication</button>
      </Form>
    </article>)}
  </main></MemberNavigation>;
}

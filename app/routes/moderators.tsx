import { data, Link, useFetcher } from "react-router";
import { MemberNavigation } from "../member/navigation";
import { changeLocalModerator, moderatorId, nodeWorldAdmin } from "../moderation/roles.server";
import { getNodeFriendsDb } from "../sessions/prisma.server";
import { configuredAuth, getAuthRuntime } from "../sessions/runtime.server";
import type { Route } from "./+types/moderators";
import "../groups/groups.css";

const privateHeaders = { "Cache-Control": "private, no-store", "Referrer-Policy": "no-referrer" };
const notFound = () => new Response("Page introuvable.", { status: 404, headers: privateHeaders });

export function headers() { return privateHeaders; }

async function adminDatabase(request: Request, mutation = false) {
  const auth = configuredAuth() && getAuthRuntime();
  if (!auth || (mutation && (request.method !== "POST" || !auth.sameOrigin(request)))) return null;
  const viewer = await auth.readNodeWorldIdentity(request);
  if (!viewer || !await nodeWorldAdmin(auth.nodeWorldApi, viewer.idToken)) return null;
  return getNodeFriendsDb();
}

export async function loader({ request }: Route.LoaderArgs) {
  const db = await adminDatabase(request);
  if (!db) throw notFound();
  const moderators = await db.nodeFriendsModerator.findMany({
    orderBy: [{ createdAt: "desc" }, { userId: "asc" }], select: { userId: true },
  });
  return data({ moderators }, { headers: privateHeaders });
}

export async function action({ request }: Route.ActionArgs) {
  const db = await adminDatabase(request, true);
  if (!db) return data({ error: "Page introuvable." }, { status: 404, headers: privateHeaders });
  const form = await request.formData().catch(() => null);
  const intent = form?.get("intent");
  const userId = moderatorId(form?.get("userId") ?? null);
  if (!userId || (intent !== "grant" && intent !== "revoke")) {
    return data({ error: "Indique un identifiant de compte NodeWorld valide." }, { status: 400, headers: privateHeaders });
  }
  await changeLocalModerator(db, intent, userId);
  return data({ notice: intent === "grant" ? "Droit local enregistré." : "Droit local retiré." }, { headers: privateHeaders });
}

export default function Moderators({ loaderData }: Route.ComponentProps) {
  const editor = useFetcher<typeof action>();
  const busy = editor.state !== "idle";
  return <MemberNavigation>
    <main className="member-feed">
      <Link to="/parametres/compte">Retour aux paramètres du compte</Link>
      <h1>Modérateurs NodeFriends</h1>
      <p>Les admins NodeWorld ont déjà le droit de modérer. Cet écran gère uniquement les droits ajoutés dans NodeFriends.</p>
      <section aria-labelledby="grant-moderator">
        <h2 id="grant-moderator">Ajouter un modérateur local</h2>
        <editor.Form method="post" className="group-form">
          <label>Identifiant de compte NodeWorld (UUID) <input name="userId" required maxLength={36} autoComplete="off" /></label>
          <button type="submit" className="button button-primary" name="intent" value="grant" disabled={busy}>Ajouter le modérateur</button>
        </editor.Form>
      </section>
      <section aria-labelledby="local-moderators">
        <h2 id="local-moderators">Modérateurs locaux</h2>
        {!loaderData.moderators.length && <p>Aucun modérateur local.</p>}
        <ul>{loaderData.moderators.map(({ userId }) => <li key={userId}>
          <editor.Form method="post" className="group-actions">
            <code>{userId}</code>
            <input type="hidden" name="userId" value={userId} />
            <button type="submit" className="button button-outline" name="intent" value="revoke" disabled={busy}>Retirer le droit local</button>
          </editor.Form>
        </li>)}</ul>
      </section>
      {editor.data && "notice" in editor.data && <p role="status">{editor.data.notice}</p>}
      {editor.data && "error" in editor.data && <p role="alert">{editor.data.error}</p>}
    </main>
  </MemberNavigation>;
}

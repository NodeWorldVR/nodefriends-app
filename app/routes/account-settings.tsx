import { data, Form, Link, redirect } from "react-router";
import { readShortsAutoplay, saveShortsAutoplay } from "../feed/shorts-preferences.server";
import { nodeWorldAdmin } from "../moderation/roles.server";
import { moderatorManagementPath } from "../moderation/paths";
import { MemberNavigation } from "../member/navigation";
import { configuredAuth, getAuthRuntime } from "../sessions/runtime.server";
import type { Route } from "./+types/account-settings";

const noStore = { "Cache-Control": "private, no-store" };
const signIn = "/?next=%2Fparametres%2Fcompte";

export function headers() { return noStore; }

export async function loader({ request }: Route.LoaderArgs) {
  const auth = configuredAuth() && getAuthRuntime();
  const viewer = auth && await auth.readNodeWorldIdentity(request);
  if (!auth || !viewer) return redirect(signIn, { headers: noStore });
  const [autoplay, canManageModerators] = await Promise.all([
    readShortsAutoplay(viewer.userId), nodeWorldAdmin(auth.nodeWorldApi, viewer.idToken),
  ]);
  return data({ autoplay, canManageModerators }, { headers: noStore });
}

export async function action({ request }: Route.ActionArgs) {
  const auth = configuredAuth() && getAuthRuntime();
  if (!auth || request.method !== "POST" || !auth.sameOrigin(request)) {
    return data({ error: "Action non autorisée." }, { status: 403, headers: noStore });
  }
  const viewer = await auth.readNodeWorldIdentity(request);
  if (!viewer) return redirect(signIn, { headers: noStore });
  const form = await request.formData();
  const choice = form.get("autoplay");
  if (choice !== "on" && choice !== "off") return data({ error: "Choix invalide." }, { status: 400, headers: noStore });
  await saveShortsAutoplay(viewer.userId, choice === "on");
  return data({ saved: true }, { headers: noStore });
}

export default function AccountSettings({ loaderData, actionData }: Route.ComponentProps) {
  return (
    <MemberNavigation>
      <main className="member-feed">
        <h1>Paramètres</h1>
        <nav aria-label="Paramètres"><Link to="/parametres/compte" aria-current="page">Compte</Link></nav>
        {loaderData.canManageModerators && <p><Link to={moderatorManagementPath}>Gérer les modérateurs</Link></p>}
        <section aria-labelledby="shorts-settings">
          <h2 id="shorts-settings">Lecture des Shorts</h2>
          <Form method="post">
            <label htmlFor="shorts-autoplay">Lecture automatique des Shorts</label>{" "}
            <select id="shorts-autoplay" name="autoplay" defaultValue={loaderData.autoplay ? "on" : "off"} aria-describedby="shorts-explanation">
              <option value="on">Activée</option>
              <option value="off">Désactivée</option>
            </select>
            <p id="shorts-explanation">Quand elle est activée, la vidéo démarre avec le son, sauf si le navigateur bloque la lecture avec le son.</p>
            <button type="submit" className="button button-primary">Enregistrer</button>
            {actionData && "saved" in actionData && <p role="status">Préférence enregistrée.</p>}
            {actionData && "error" in actionData && <p role="alert">{actionData.error}</p>}
          </Form>
        </section>
      </main>
    </MemberNavigation>
  );
}

import { data, Form, Link, redirect } from "react-router";
import { MemberNavigation } from "../member/navigation";
import { messengerHeaders, messengerSession } from "../messages/messenger.server";
import { categories, isCategory } from "../notifications/events";
import { getNodeFriendsDb } from "../sessions/prisma.server";
import type { Route } from "./+types/notification-settings";

const path = "/parametres/notifications";
const signIn = "/?next=" + encodeURIComponent(path);
export function headers() { return messengerHeaders; }
export function meta() { return [{ title: "Réglages des notifications · NodeFriends" }]; }

export async function loader({ request }: Route.LoaderArgs) {
  const session = await messengerSession(request);
  if (!session) throw redirect(signIn, { headers: messengerHeaders });
  const preferences = await getNodeFriendsDb()!.nodeFriendsNotificationPreference.findMany({
    where: { userId: session.viewer.userId }, select: { category: true, enabled: true },
  });
  return data({ disabled: preferences.filter(item => !item.enabled).map(item => item.category) }, { headers: messengerHeaders });
}

export async function action({ request }: Route.ActionArgs) {
  const session = await messengerSession(request);
  if (!session || request.method !== "POST" || !session.auth.sameOrigin(request))
    return data({ error: "Action non autorisée." }, { status: 403, headers: messengerHeaders });
  const form = await request.formData();
  const category = form.get("category"), enabled = form.get("enabled");
  if (!isCategory(category) || (enabled !== "on" && enabled !== "off"))
    return data({ error: "Choix invalide." }, { status: 400, headers: messengerHeaders });
  const userId = session.viewer.userId;
  await getNodeFriendsDb()!.nodeFriendsNotificationPreference.upsert({
    where: { userId_category: { userId, category } },
    create: { userId, category, enabled: enabled === "on" }, update: { enabled: enabled === "on" },
  });
  return data({ saved: category }, { headers: messengerHeaders });
}

export default function NotificationSettings({ loaderData, actionData }: Route.ComponentProps) {
  return <MemberNavigation>
    <main className="member-feed">
      <h1>Paramètres</h1>
      <nav aria-label="Paramètres"><Link to="/parametres/compte">Compte</Link>{" · "}<Link to="/parametres/confidentialite">Confidentialité</Link>{" · "}<Link to={path} aria-current="page">Notifications</Link></nav>
      <h2>Notifications dans NodeFriends</h2>
      <p>Désactiver une catégorie empêche les nouvelles alertes sans effacer celles déjà reçues.</p>
      <ul className="notification-preferences">
        {Object.entries(categories).map(([category, label]) => {
          const enabled = !loaderData.disabled.includes(category);
          return <li key={category}><Form method="post">
            <label htmlFor={"notification-" + category}>{label}</label>{" "}
            <input type="hidden" name="category" value={category} />
            <select id={"notification-" + category} name="enabled" key={String(enabled)} defaultValue={enabled ? "on" : "off"}>
              <option value="on">Activées</option><option value="off">Désactivées</option>
            </select>{" "}
            <button type="submit" className="button button-outline" aria-label={"Enregistrer : " + label}>Enregistrer</button>
          </Form></li>;
        })}
      </ul>
      {actionData && "saved" in actionData && <p role="status">Préférence enregistrée : {categories[actionData.saved]}.</p>}
      {actionData && "error" in actionData && <p role="alert">{actionData.error}</p>}
      <h2>Autres canaux</h2>
      <p>Les e-mails et les notifications du navigateur ne sont pas proposés.</p>
      <p>Messenger : les alertes arrivent en direct tant que NodeFriends est connecté. Les messages reçus entre-temps restent dans Messenger.</p>
    </main>
  </MemberNavigation>;
}

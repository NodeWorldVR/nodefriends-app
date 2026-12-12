import { Bell } from "lucide-react";
import { data, redirect, useFetcher } from "react-router";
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
  try {
    await getNodeFriendsDb()!.nodeFriendsNotificationPreference.upsert({
      where: { userId_category: { userId, category } },
      create: { userId, category, enabled: enabled === "on" }, update: { enabled: enabled === "on" },
    });
  } catch {
    return data({ error: "Impossible d’enregistrer ce réglage. Tu peux réessayer." }, { status: 503, headers: messengerHeaders });
  }
  return data({ saved: category }, { headers: messengerHeaders });
}

function NotificationSwitch({ category, label, enabled }: { category: keyof typeof categories; label: string; enabled: boolean }) {
  const change = useFetcher<Route.ComponentProps["actionData"]>();
  const pending = change.state !== "idle";
  return <li><change.Form method="post" className="settings-line" aria-busy={pending}>
    <Bell size={20} aria-hidden="true" />
    <span id={"notification-" + category}>{label}</span>
    <input type="hidden" name="category" value={category} />
    <button className="settings-switch" role="switch" type="submit" name="enabled" value={enabled ? "off" : "on"}
      aria-checked={enabled} aria-labelledby={"notification-" + category} aria-disabled={pending}
      onClick={event => { if (pending) event.preventDefault(); }} />
  </change.Form>
  {!pending && change.data && ("error" in change.data ? <p role="alert">{change.data.error}</p> :
    <p role="status">Préférence enregistrée : {label}.</p>)}</li>;
}

export default function NotificationSettings({ loaderData }: Route.ComponentProps) {
  return <MemberNavigation>
    <main className="member-feed settings-page">
      <h1>Paramètres</h1>
      <h2>Notifications dans NodeFriends</h2>
      <p>Désactiver une catégorie empêche les nouvelles alertes sans effacer celles déjà reçues.</p>
      <ul className="notification-preferences">
        {Object.entries(categories).map(([category, label]) => {
          const enabled = !loaderData.disabled.includes(category);
          return <NotificationSwitch key={category} category={category as keyof typeof categories} label={label} enabled={enabled} />;
        })}
      </ul>
      <h2>Autres canaux</h2>
      <p>Les e-mails et les notifications du navigateur ne sont pas proposés.</p>
      <p>Messenger : les alertes arrivent en direct tant que NodeFriends est connecté. Les messages reçus entre-temps restent dans Messenger.</p>
    </main>
  </MemberNavigation>;
}

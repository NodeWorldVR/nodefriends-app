import { verifyPendingMentions } from "../notifications/mentions.server";
import { data, Form, Link, redirect, useRevalidator } from "react-router";
import { useEffect, useRef } from "react";
import { MemberNavigation } from "../member/navigation";
import { messengerHeaders, messengerSession } from "../messages/messenger.server";
import { isKind, kinds } from "../notifications/events";
import { alertDestination } from "../notifications/read.server";
import { getNodeFriendsDb } from "../sessions/prisma.server";
import { publicationId as uuid } from "../publications/audience";
import { unreadChanged } from "../notifications/live";
import type { Route } from "./+types/notifications";

const path = "/notifications";
const signIn = "/?next=" + encodeURIComponent(path);
const limit = 30;
const date = new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" });
export function headers() { return messengerHeaders; }
export function meta() { return [{ title: "Notifications · NodeFriends" }]; }

export async function loader({ request }: Route.LoaderArgs) {
  const session = await messengerSession(request);
  if (!session) throw redirect(signIn, { headers: messengerHeaders });
  await verifyPendingMentions(session).catch(() => {});
  const url = new URL(request.url);
  const scope = { recipientId: session.viewer.userId, mentionPending: false };
  const id = url.searchParams.get("avant");
  const db = getNodeFriendsDb()!;
  const cursor = id && uuid.test(id) ? await db.nodeFriendsNotification.findFirst({
    where: { ...scope, id }, select: { id: true, createdAt: true },
  }) : null;
  const rows = await db.nodeFriendsNotification.findMany({
    where: { ...scope, ...(cursor ? { OR: [
      { createdAt: { lt: cursor.createdAt } }, { createdAt: cursor.createdAt, id: { lt: cursor.id } },
    ] } : {}) },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    select: { id: true, kind: true, createdAt: true, readAt: true },
    take: limit + 1,
  });
  return data({
    items: rows.slice(0, limit).map(row => ({
      id: row.id, text: isKind(row.kind) ? kinds[row.kind][1] : "Notification NodeFriends",
      time: row.createdAt.toISOString(), printedTime: date.format(row.createdAt), read: Boolean(row.readAt),
      informational: row.kind === "group_rejected" || row.kind === "report_resolved",
    })),
    before: rows.length > limit ? rows[limit - 1].id : null,
    unavailable: url.searchParams.get("destination") === "indisponible",
  }, { headers: messengerHeaders });
}

export async function action({ request }: Route.ActionArgs) {
  const session = await messengerSession(request);
  if (!session || request.method !== "POST" || !session.auth.sameOrigin(request))
    return data({ error: "Action non autorisée." }, { status: 403, headers: messengerHeaders });
  const form = await request.formData();
  const id = form.get("id"), intent = form.get("intent");
  const fail = () => data({ error: "Notification introuvable." }, { status: 404, headers: messengerHeaders });
  if (typeof id !== "string" || !uuid.test(id) || (intent !== "open" && intent !== "read")) return fail();
  const where = { id, recipientId: session.viewer.userId, mentionPending: false };
  const db = getNodeFriendsDb()!;
  const alert = await db.nodeFriendsNotification.findFirst({ where });
  if (!alert) return fail();
  await db.nodeFriendsNotification.updateMany({ where: { ...where, readAt: null }, data: { readAt: new Date() } });
  if (intent === "read") return data({ saved: true }, { headers: messengerHeaders });
  const target = await alertDestination(alert, session);
  return redirect(target ?? (path + "?destination=indisponible"), { status: 303, headers: messengerHeaders });
}

export default function Notifications({ loaderData, actionData }: Route.ComponentProps) {
  const revalidator = useRevalidator();
  const refresh = useRef(revalidator.revalidate);
  refresh.current = revalidator.revalidate;
  useEffect(() => {
    const changed = () => { void refresh.current(); };
    window.addEventListener(unreadChanged, changed);
    return () => window.removeEventListener(unreadChanged, changed);
  }, []);
  return <MemberNavigation>
    <main className="member-feed">
      <h1>Notifications</h1>
      <Link to="/parametres/notifications">Régler les notifications</Link>
      {loaderData.unavailable && <p role="status">Le contenu de cette notification n’est plus disponible. <Link to={path}>Retour aux notifications</Link></p>}
      {actionData && "error" in actionData && <p role="alert">{actionData.error}</p>}
      {loaderData.items.length ? <ul className="notification-list" aria-label="Tes notifications">
        {loaderData.items.map(item => <li key={item.id}>
          <div><strong>{item.text}</strong><br /><time dateTime={item.time}>{item.printedTime} UTC</time>{" · "}{item.read ? "Lue" : "Non lue"}</div>
          <Form method="post">
            <input type="hidden" name="id" value={item.id} />
            {!item.informational && <button className="button button-outline" name="intent" value="open">Ouvrir</button>}
            {!item.read && <button className="button button-outline" name="intent" value="read">Marquer comme lue</button>}
          </Form>
        </li>)}
      </ul> : <p>Aucune notification pour l’instant.</p>}
      {loaderData.before && <Link to={path + "?avant=" + loaderData.before}>Notifications précédentes</Link>}
    </main>
  </MemberNavigation>;
}

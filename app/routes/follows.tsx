import { data, Form, Link, redirect } from "react-router";
import { followActions, followsPath, parseFollowAction, type FollowAction } from "../follows/follows";
import { followPage, mutateFollow } from "../follows/repository.server";
import { MemberNavigation } from "../member/navigation";
import { messengerHeaders, messengerSession } from "../messages/messenger.server";
import { publicProfileHref } from "../profiles/public-profile";
import { publicationId } from "../publications/audience";
import type { Route } from "./+types/follows";

export function headers() { return messengerHeaders; }
export function meta() { return [{ title: "Abonnements · NodeFriends" }]; }

export async function loader({ request }: Route.LoaderArgs) {
  const session = await messengerSession(request);
  if (!session) throw redirect("/?next=" + encodeURIComponent(followsPath), { headers: messengerHeaders });
  const cursor = new URL(request.url).searchParams.get("avant");
  return data(await followPage(session.viewer, session.auth.nodeWorldApi, cursor && publicationId.test(cursor) ? cursor : null),
    { headers: messengerHeaders });
}

export async function action({ request }: Route.ActionArgs) {
  const session = await messengerSession(request);
  const fail = (message: string, status: number) => data({ ok: false, message }, { status, headers: messengerHeaders });
  if (!session || request.method !== "POST" || !session.auth.sameOrigin(request)) return fail("Action non autorisée.", 403);
  const input = parseFollowAction(await request.formData());
  if (!input) return fail("Action inconnue.", 400);
  if (!await mutateFollow(session.viewer, session.auth.nodeWorldApi, input.operation, input.id)) return fail("Cette demande ou cet abonnement n’est plus disponible.", 404);
  const messages = {
    request: "Demande d’abonnement envoyée.", accept: "Abonnement accepté.", reject: "Demande refusée.",
    cancel: "Demande annulée.", unfollow: "Abonnement terminé.", remove: "Abonné retiré.",
  };
  return data({ ok: true, message: messages[input.operation] }, { headers: messengerHeaders });
}

function choices(own: boolean, accepted: boolean, available: boolean): FollowAction[] {
  if (accepted) return [own ? "unfollow" : "remove"];
  return own ? ["cancel"] : available ? ["accept", "reject"] : ["reject"];
}

export default function Follows({ loaderData, actionData }: Route.ComponentProps) {
  const sections = [
    { title: "Demandes reçues", own: false, accepted: false },
    { title: "Demandes envoyées", own: true, accepted: false },
    { title: "Comptes suivis", own: true, accepted: true },
    { title: "Abonnés", own: false, accepted: true },
  ];
  return <MemberNavigation><main className="member-feed">
    <Link to="/amis">Retour aux amis</Link>
    <h1>Abonnements</h1>
    <p>Cette liste est privée. Suivre quelqu’un ne donne pas accès à ses publications réservées à ses amis.</p>
    {actionData && <p role={actionData.ok ? "status" : "alert"}>{actionData.message}</p>}
    {sections.map(section => {
      const rows = loaderData.rows.filter(row => row.own === section.own && row.accepted === section.accepted);
      return <section key={section.title} aria-label={section.title}>
        <h2>{section.title}</h2>
        {rows.length ? <ul>{rows.map(row => <li key={row.id}>
          {row.other ? <Link to={publicProfileHref(row.other)}>{row.label}</Link> : row.label}
          <Form method="post">
            <input type="hidden" name="id" value={row.id} />
            {choices(row.own, row.accepted, Boolean(row.other)).map(intent =>
              <button key={intent} type="submit" className="button button-outline" name="intent" value={intent}>{followActions[intent]}</button>)}
          </Form>
        </li>)}</ul> : <p>Aucun élément sur cette page.</p>}
      </section>;
    })}
    {loaderData.before && <Link to={followsPath + "?avant=" + loaderData.before}>Page suivante</Link>}
  </main></MemberNavigation>;
}

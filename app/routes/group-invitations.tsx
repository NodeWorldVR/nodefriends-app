import { listHandoffs } from "../closure/repository.server";
import { data, Form, Link, redirect, useNavigation } from "react-router";
import { MemberNavigation } from "../member/navigation";
import { groupHeaders, groupSession } from "../groups/groups.server";
import { listIncomingInvites, resolveIncomingInvite } from "../groups/invitations.server";
import type { Route } from "./+types/group-invitations";
import "../groups/groups.css";

export function headers() { return groupHeaders; }
export async function loader({ request }: Route.LoaderArgs) {
  const session = await groupSession(request);
  if (!session) return redirect("/", { headers: groupHeaders });
  const [invitations, handoffs] = await Promise.all([listIncomingInvites(session.viewer.userId), listHandoffs(session.viewer.userId)]);
  return data({ invitations, handoffs }, { headers: groupHeaders });
}

export async function action({ request }: Route.ActionArgs) {
  const session = await groupSession(request);
  const reject = (error: string, status: number) => data({ error }, { status, headers: groupHeaders });
  if (!session || request.method !== "POST" || !session.auth.sameOrigin(request)) return reject("Action non autorisée.", 403);
  const form = await request.formData();
  const intent = form.get("intent");
  if (intent !== "accept" && intent !== "decline") return reject("Action inconnue.", 400);
  const groupId = await resolveIncomingInvite(session.viewer.userId, form.get("id"), intent === "accept");
  return groupId
    ? redirect(intent === "accept" ? "/groupes/" + groupId : "/groupes/invitations", { headers: groupHeaders })
    : reject("Cette invitation n’est plus disponible.", 404);
}

export default function GroupInvitations({ loaderData, actionData }: Route.ComponentProps) {
  const busy = useNavigation().state !== "idle";
  return <MemberNavigation>
    <main className="member-feed">
      <Link to="/groupes">Retour aux groupes</Link>
      <h1>Invitations aux groupes</h1>
      {!loaderData.invitations.length && <p>Aucune invitation en attente.</p>}
      <ul aria-label="Invitations reçues">{loaderData.invitations.map(invite => <li key={invite.id}>
        <Form method="post" className="group-actions">
          <Link to={"/groupes/" + invite.group.id}>{invite.group.name}</Link>
          <input type="hidden" name="id" value={invite.id} />
          <button type="submit" name="intent" value="accept" className="button button-primary" disabled={busy}>Accepter l’invitation</button>
          <button type="submit" name="intent" value="decline" className="button button-outline" disabled={busy}>Refuser l’invitation</button>
        </Form>
      </li>)}</ul>
      {loaderData.handoffs.length > 0 && <section aria-label="Passations proposées">
        <h2>Passations proposées</h2>
        <ul>{loaderData.handoffs.map(group => <li key={group.id}>
          <Link to={"/groupes/" + group.id}>Reprendre la gestion de {group.name}</Link>
        </li>)}</ul>
      </section>}
      {actionData?.error && <p role="alert">{actionData.error}</p>}
    </main>
  </MemberNavigation>;
}

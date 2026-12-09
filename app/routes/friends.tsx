import { CircleUserRound, UserPlus } from "lucide-react";
import { data, Form, Link, redirect, useNavigation } from "react-router";
import { nodeWorldFriends, NodeWorldFriendsError, parseFriendsAction, type Friend } from "../friends/nodeworld-friends.server";
import { configuredAuth, getAuthRuntime } from "../sessions/runtime.server";
import type { Route } from "./+types/friends";
import "./friends.css";

const privateHeaders = { "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" };

export function headers() { return privateHeaders; }
export function meta() { return [{ title: "Amis · NodeFriends" }]; }

async function getAccess(request: Request) {
  const auth = configuredAuth() && getAuthRuntime();
  if (!auth) throw redirect("/", { headers: privateHeaders });
  const session = await auth.readNodeWorldIdentity(request);
  if (!session) throw redirect("/?next=%2Famis", { headers: privateHeaders });
  return { auth, service: nodeWorldFriends(auth.nodeWorldApi, session.idToken) };
}

function status(error: unknown) {
  return error instanceof NodeWorldFriendsError ? error.status : 502;
}

export async function loader({ request }: Route.LoaderArgs) {
  try {
    const { service } = await getAccess(request);
    return data({ state: "ready", ...(await service.read()) } as const, { headers: privateHeaders });
  } catch (error) {
    if (error instanceof Response) throw error;
    const code = status(error);
    return data({ state: code === 403 ? "forbidden" : "unavailable" } as const, {
      status: code === 403 ? 403 : 503, headers: privateHeaders,
    });
  }
}

export async function action({ request }: Route.ActionArgs) {
  const answer = (ok: boolean, message: string, code = 200) =>
    data({ ok, message }, { status: code, headers: privateHeaders });
  try {
    const auth = configuredAuth() && getAuthRuntime();
    if (!auth || request.method !== "POST" || !auth.sameOrigin(request)) {
      return answer(false, "Demande non autorisée.", 403);
    }
    const { service } = await getAccess(request);
    const intent = parseFriendsAction(await request.formData());
    if (!intent) return answer(false, "Vérifie le pseudo ou la demande.", 400);
    const result = await service.mutate(intent);
    if (result === "sent") return answer(true, "Demande d’amitié envoyée.");
    if (result === "accepted") return answer(true, "Vous êtes maintenant amis.");
    return answer(true, intent.kind === "remove" ? "Ami retiré." : intent.kind === "reject" ? "Demande refusée." : "Demande annulée.");
  } catch (error) {
    if (error instanceof Response) throw error;
    const code = status(error);
    if (code === 403) return answer(false, "Les amitiés ne sont pas accessibles pour ce compte côté NodeWorld.", 403);
    if (code === 404 || code === 409) return answer(false, "Cette personne ou cette demande n’est plus disponible, ou la relation existe déjà.", code);
    if (code === 429) return answer(false, "Trop de demandes. Réessaie plus tard.", 429);
    if (code === 400) return answer(false, "Cette demande n’est pas valable.", 400);
    return answer(false, "NodeWorld n’a pas confirmé l’opération. Consulte tes demandes avant de réessayer.", 503);
  }
}

function Person({ person }: { person: Friend }) {
  return (
    <span className="friends-person">
      {person.profileImageUrl ? <img src={person.profileImageUrl} alt="" referrerPolicy="no-referrer" width={44} height={44} />
        : <CircleUserRound aria-hidden="true" size={36} />}
      <strong>@{person.username}</strong>
    </span>
  );
}

function Update({ id, label, intent, disabled }: { id: string; label: string; intent: string; disabled: boolean }) {
  return (
    <Form method="post">
      <input type="hidden" name="id" value={id} />
      <button className={intent === "accept" ? "button button-primary" : "button button-outline"} type="submit"
        name="intent" value={intent} disabled={disabled}>{label}</button>
    </Form>
  );
}

export default function FriendsPage({ loaderData, actionData }: Route.ComponentProps) {
  const busy = useNavigation().state !== "idle";
  return (
    <main className="friends-page">
      <Link to="/fil">‹ Fil d’actualité</Link>
      <h1>Amis</h1>
      {actionData && <p role={actionData.ok ? "status" : "alert"}>{actionData.message}</p>}
      {loaderData.state !== "ready" ? (
        <p role="status">{loaderData.state === "forbidden"
          ? "NodeWorld n’autorise pas les amitiés pour ce compte. Ton accès à NodeFriends ne change pas."
          : "Impossible de charger les amitiés NodeWorld pour le moment."}</p>
      ) : (
        <>
          <section aria-labelledby="add-friend">
            <h2 id="add-friend">Ajouter un ami</h2>
            <Form method="post" className="friend-add">
              <input type="hidden" name="intent" value="send" />
              <label htmlFor="friend-username">Pseudo NodeWorld</label>
              <input id="friend-username" name="username" required maxLength={40} autoComplete="off" />
              <button type="submit" className="button button-primary" disabled={busy}>
                <UserPlus aria-hidden="true" size={18} /> Envoyer la demande
              </button>
            </Form>
          </section>
          <section aria-labelledby="received-friends">
            <h2 id="received-friends">Demandes d’amis</h2>
            {loaderData.received.length === 0 ? <p>Aucune demande reçue.</p> : (
              <ul>{loaderData.received.map(({ id, person }) => <li key={id}>
                <Person person={person} />
                <div className="friend-actions">
                  <Update id={id} label="Accepter" intent="accept" disabled={busy} />
                  <Update id={id} label="Refuser" intent="reject" disabled={busy} />
                </div>
              </li>)}</ul>
            )}
          </section>
          <section aria-labelledby="sent-friends">
            <h2 id="sent-friends">Demandes envoyées</h2>
            {loaderData.sent.length === 0 ? <p>Aucune demande envoyée.</p> : (
              <ul>{loaderData.sent.map(({ id, person }) => <li key={id}>
                <Person person={person} />
                <Update id={id} label="Annuler la demande" intent="cancel" disabled={busy} />
              </li>)}</ul>
            )}
          </section>
          <section aria-labelledby="my-friends">
            <h2 id="my-friends">Mes amis</h2>
            {loaderData.friends.length === 0 ? <p>Aucun ami pour le moment.</p> : (
              <ul>{loaderData.friends.map(person => <li key={person.id}>
                <Person person={person} />
                <Update id={person.id} label="Retirer cet ami" intent="remove" disabled={busy} />
              </li>)}</ul>
            )}
          </section>
        </>
      )}
    </main>
  );
}

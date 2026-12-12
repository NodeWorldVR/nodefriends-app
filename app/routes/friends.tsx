import { contactPresentation } from "../profiles/contact-presentation.server";
import { MemberAvatar, SecondaryActions } from "../member/visual-components";
import { friendMutationError, mutateFriends } from "../friends/mutate.server";
import { blockHref } from "../privacy/blocks";
import { reportHref } from "../moderation/reports";
import { MessageSquare, Search, UserPlus } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { data, Form, Link, redirect, useFetcher, useNavigation } from "react-router";
import { nodeWorldFriends, NodeWorldFriendsError, friendUsername, parseFriendsAction, type Friend } from "../friends/nodeworld-friends.server";
import { MemberNavigation } from "../member/navigation";
import { configuredAuth, getAuthRuntime } from "../sessions/runtime.server";
import type { Route } from "./+types/friends";
import { foldSearch } from "../search/search";
import "./friends.css";

const privateHeaders = { "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" };

export function headers() { return privateHeaders; }
export function meta() { return [{ title: "Amis · NodeFriends" }]; }

async function getAccess(request: Request) {
  const auth = configuredAuth() && getAuthRuntime();
  if (!auth) throw redirect("/", { headers: privateHeaders });
  const session = await auth.readNodeWorldIdentity(request);
  if (!session) throw redirect("/?next=%2Famis", { headers: privateHeaders });
  return { auth, userId: session.userId, service: nodeWorldFriends(auth.nodeWorldApi, session.idToken) };
}

function status(error: unknown) {
  return error instanceof NodeWorldFriendsError ? error.status : 502;
}

export async function loader({ request }: Route.LoaderArgs) {
  try {
    const { auth, userId, service } = await getAccess(request);
    const pending = await auth.pendingFriends.list(userId);
    try {
      const directory = await service.read();
      const names = await contactPresentation([...directory.friends.map(p => p.id), ...directory.received.map(r => r.person.id),
        ...directory.sent.map(r => r.person.id)]).catch(() => ({} as Awaited<ReturnType<typeof contactPresentation>>));
      return data({ state: "ready", pending, ...directory, names } as const, { headers: privateHeaders });
    } catch (error) {
      if (error instanceof NodeWorldFriendsError && error.waitlisted) {
        return data({ state: "waitlisted", pending } as const, { headers: privateHeaders });
      }
      return data({ state: status(error) === 403 ? "forbidden" : "unavailable", pending } as const, {
        status: status(error) === 403 ? 403 : 503, headers: privateHeaders,
      });
    }
  } catch (error) {
    if (error instanceof Response) throw error;
    return data({ state: "unavailable", pending: [] } as const, { status: 503, headers: privateHeaders });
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
    const { userId, service } = await getAccess(request);
    const form = await request.formData();
    if (form.get("intent") === "replay-local") {
      const sent = await auth.pendingFriends.replay(userId, username => service.mutate({ kind: "send", username }));
      return answer(true, sent ? "Les demandes confirmées par NodeWorld ont été synchronisées." : "");
    }
    if (form.get("intent") === "cancel-local") {
      const username = friendUsername(form.get("username"));
      if (!username) return answer(false, "Vérifie le pseudo.", 400);
      const removed = await auth.pendingFriends.clear(userId, username);
      return removed ? answer(true, "Demande retirée de la liste locale.")
        : answer(false, "La demande n’est plus en attente dans NodeFriends. Vérifie tes demandes envoyées.", 409);
    }
    const intent = parseFriendsAction(form);
    if (!intent) return answer(false, "Vérifie le pseudo ou la demande.", 400);
    const result = await mutateFriends(userId, service, auth.pendingFriends, intent);
    return answer(result.ok, result.message, result.status);
  } catch (error) {
    if (error instanceof Response) throw error;
    const result = friendMutationError(error);
    return answer(result.ok, result.message, result.status);
  }
}

function Person({ person, name, avatar, actions = true }: { person: Friend; name?: string; avatar?: string | null; actions?: boolean }) {
  return (
    <div className="friends-person">
      <MemberAvatar image={person.profileImageUrl ?? avatar} label={name || person.username} />
      <span><strong>{name ?? person.username}</strong><small>@{person.username}</small></span>
      {actions && <SecondaryActions label={"Actions pour @" + person.username}>
        <Link to={reportHref("profile", person.id)}>Signaler le profil</Link>
        <Link to={blockHref(person.id, "/amis")} aria-label={"Bloquer " + person.username}>Bloquer</Link>
      </SecondaryActions>}
    </div>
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
  const replay = useFetcher<Route.ComponentProps["actionData"]>();
  const attempted = useRef(false);
  const [friendQuery, setFriendQuery] = useState("");
  const query = foldSearch(friendQuery.trim());
  const matchingFriends = loaderData.state === "ready" ? loaderData.friends.filter(person => [person.username, loaderData.names[person.id]?.displayName ?? ""].some(label => foldSearch(label).includes(query))) : [];
  const names = loaderData.state === "ready" ? loaderData.names : {};
  const [findOpen, setFindOpen] = useState(false);
  useEffect(() => { if (actionData?.ok) setFindOpen(false); }, [actionData]);
  const canSend = loaderData.state === "ready" || loaderData.state === "waitlisted";
  const canReplay = loaderData.state === "ready" && loaderData.pending.some(row => row.state === "WAITING");
  useEffect(() => {
    if (attempted.current || !canReplay) return;
    attempted.current = true;
    void replay.submit({ intent: "replay-local" }, { method: "post", action: "/amis" });
  }, [canReplay, replay]);
  const busy = useNavigation().state !== "idle" || replay.state !== "idle";
  return (
    <MemberNavigation layout="social">
      <main className="friends-page">
        <header className="friends-heading">
          <h1>Amis</h1>
          <div className="friends-tools">
            <button type="button" className="button button-outline" aria-expanded={findOpen} aria-controls="friends-find" onClick={() => setFindOpen(value => !value)}>
              <Search size={20} aria-hidden="true" /> Rechercher des personnes
            </button>
            <div className="friends-find" id="friends-find" hidden={!findOpen}
              onKeyDown={event => {
                if (event.key === "Escape") {
                  setFindOpen(false);
                  event.currentTarget.parentElement?.querySelector("button")?.focus();
                }
              }}>
              <Form method="get" action="/recherche" className="friends-find-search">
                <label htmlFor="find-nodefriends-member">Rechercher un membre</label>
                <input id="find-nodefriends-member" type="search" name="q" placeholder="Nom ou pseudo" required />
                <button className="button button-outline" type="submit">Rechercher</button>
              </Form>
              {canSend && <section aria-labelledby="add-friend">
                <h2 id="add-friend">Ajouter un ami</h2>
              <Form method="post" className="friend-add">
                <input type="hidden" name="intent" value="send" />
                <label htmlFor="friend-username">Pseudo NodeWorld</label>
                <input id="friend-username" name="username" required maxLength={40} autoComplete="off" />
                <button type="submit" className="button button-primary" disabled={busy}>
                  <UserPlus aria-hidden="true" size={18} /> Envoyer la demande
                </button>
              </Form>
              </section>}
              <Link to="/amis/abonnements">Abonnements</Link>
            </div>
          </div>
        </header>
        {actionData?.message && <p role={actionData.ok ? "status" : "alert"}>{actionData.message}</p>}
        {replay.data?.message && <p role={replay.data.ok ? "status" : "alert"}>{replay.data.message}</p>}
        {(loaderData.state === "forbidden" || loaderData.state === "unavailable") && (
          <p role="status">{loaderData.state === "forbidden"
            ? "NodeWorld n’autorise pas les amitiés pour ce compte. Ton accès à NodeFriends ne change pas."
            : "Impossible de charger les amitiés NodeWorld pour le moment."}</p>
        )}
        {loaderData.state === "waitlisted" && (
          <p>Les demandes que tu saisis restent en attente dans NodeFriends tant que NodeWorld refuse l’accès aux amitiés.</p>
        )}
        {loaderData.pending.length > 0 && (
          <section aria-labelledby="queued-friends">
            <h2 id="queued-friends">Demandes conservées sur NodeFriends</h2>
            <ul>{loaderData.pending.map(({ recipientUsername, state }) => <li key={recipientUsername}>
              <span><strong>@{recipientUsername}</strong>{" · "}{state === "WAITING" ? "En attente d’envoi"
                : state === "REJECTED" ? "Reprise refusée par NodeWorld" : state === "PAUSED_BLOCK" ? "Pas de renvoi automatique : vérifie le pseudo" : "Envoi non confirmé : vérifie les demandes envoyées"}</span>
              <Form method="post">
                <input type="hidden" name="username" value={recipientUsername} />
                <button className="button button-outline" name="intent" value="cancel-local" type="submit" disabled={busy}>{state === "WAITING" ? "Annuler l’envoi" : "Retirer de la liste"}</button>
              </Form>
            </li>)}</ul>
          </section>
        )}
        {loaderData.state === "ready" && (
          <>
            <section className="friends-received" aria-labelledby="received-friends">
              <h2 id="received-friends">Demandes d’amis</h2>
              {loaderData.received.length === 0 ? <p>Aucune demande reçue.</p> : (
                <ul>{loaderData.received.map(({ id, person }) => <li key={id}>
                  <Person person={person} name={names[person.id]?.displayName} avatar={names[person.id]?.avatar} />
                  <div className="friend-actions">
                    <Update id={id} label="Accepter" intent="accept" disabled={busy} />
                    <Update id={id} label="Refuser" intent="reject" disabled={busy} />
                  </div>
                </li>)}</ul>
              )}
            </section>
            <section aria-labelledby="my-friends">
              <h2 id="my-friends">Mes amis</h2>
              <label className="friends-local-search">
                <Search size={20} aria-hidden="true" />
                <input type="search" aria-label="Rechercher dans mes amis" placeholder="Rechercher un ami"
                  value={friendQuery} onChange={event => setFriendQuery(event.currentTarget.value)} />
              </label>
              {matchingFriends.length === 0 ? <p aria-live="polite">{query ? "Aucun ami ne correspond à cette recherche." : "Aucun ami pour le moment."}</p> : (
                <ul>{matchingFriends.map(person => <li key={person.id} className="friend-member-row">
                  <Person person={person} name={names[person.id]?.displayName} avatar={names[person.id]?.avatar} actions={false} />
                  <Link className="button button-outline" to={"/messages?avec=" + person.id}><MessageSquare size={20} aria-hidden="true" /> Message</Link>
                  <SecondaryActions label={"Actions pour @" + person.username}>
                    <Link to={reportHref("profile", person.id)}>Signaler le profil</Link>
                    <Link to={blockHref(person.id, "/amis")} aria-label={"Bloquer " + person.username}>Bloquer</Link>
                    <Update id={person.id} label="Retirer cet ami" intent="remove" disabled={busy} />
                  </SecondaryActions>
                </li>)}</ul>
              )}
            </section>
            <section className={"friends-sent" + (loaderData.sent.length ? "" : " friends-sent-empty")} aria-labelledby="sent-friends">
              <h2 id="sent-friends">Demandes envoyées</h2>
              {loaderData.sent.length === 0 ? <p>Aucune demande envoyée.</p> : (
                <ul>{loaderData.sent.map(({ id, person }) => <li key={id}>
                  <Person person={person} name={names[person.id]?.displayName} avatar={names[person.id]?.avatar} />
                  <Update id={id} label="Annuler la demande" intent="cancel" disabled={busy} />
                </li>)}</ul>
              )}
            </section>
          </>
        )}
      </main>
    </MemberNavigation>
  );
}

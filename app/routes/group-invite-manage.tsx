import { ActionLimitReached } from "../abuse/limits";
import { useEffect, useState } from "react";
import { data, Link, redirect, useFetcher } from "react-router";
import { MemberNavigation } from "../member/navigation";
import { groupHeaders, groupSession } from "../groups/groups.server";
import { createInviteLink, getManagedInvitations, revokeGroupInvite, sendNamedInvite } from "../groups/invitations.server";
import { groupInviteLink, nodeWorldProfileId } from "../groups/invitations";
import type { Route } from "./+types/group-invite-manage";
import "../groups/groups.css";

const headersPrivate = { ...groupHeaders, "Referrer-Policy": "no-referrer" };
const reject = (error: string, status = 400) => data({ error }, { status, headers: headersPrivate });
const formatDate = new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeZone: "UTC" });
type Result = { error?: string; notice?: string; token?: string };

export function headers({ actionHeaders }: { actionHeaders: Headers }) {
  const wait = actionHeaders.get("Retry-After");
  return wait ? { ...headersPrivate, "Retry-After": wait } : headersPrivate;
}

export async function loader({ request, params }: Route.LoaderArgs) {
  const session = await groupSession(request);
  if (!session) return redirect("/", { headers: headersPrivate });
  const result = await getManagedInvitations(params.id, session);
  if (!result) throw new Response("Page introuvable.", { status: 404, headers: headersPrivate });
  return data(result, { headers: headersPrivate });
}

export async function action({ request, params }: Route.ActionArgs) {
  const session = await groupSession(request);
  if (!session || request.method !== "POST" || !session.auth.sameOrigin(request)) return reject("Action non autorisée.", 403);
  const form = await request.formData();
  const intent = form.get("intent");
  const userId = session.viewer.userId;
  try {
    if (intent === "named") {
      const link = form.get("profile");
      if (!nodeWorldProfileId(link)) return reject("Colle un lien de profil NodeWorld valide.");
      return await sendNamedInvite(params.id, session, link)
        ? data({ notice: "Invitation disponible dans Groupes pour le destinataire." }, { headers: headersPrivate })
        : reject("Cette invitation ne peut pas être créée.", 403);
    }
    if (intent === "link") {
      const link = await createInviteLink(params.id, userId);
      return link ? data({ token: link.token }, { headers: headersPrivate }) : reject("Lien non autorisé.", 403);
    }
    if (intent === "revoke-link" || intent === "revoke-named") {
      return await revokeGroupInvite(params.id, userId, form.get("id"), intent === "revoke-link")
        ? data({ notice: "Invitation révoquée." }, { headers: headersPrivate })
        : reject("Cette invitation ne peut plus être révoquée.", 403);
    }
    return reject("Action inconnue.");
  } catch (issue) {
    if (issue instanceof ActionLimitReached) return data({ error: issue.message }, { status: 429, headers: { ...headersPrivate, "Retry-After": String(issue.retryAfter) } });
    throw issue;
  }
}

export default function GroupInviteManage({ loaderData }: Route.ComponentProps) {
  const fetcher = useFetcher<Result>();
  const token = fetcher.data?.token;
  const [copyState, setCopyState] = useState("");
  useEffect(() => { setCopyState(""); }, [token]);
  const url = token && typeof window !== "undefined" ? groupInviteLink(window.location.origin, token) : null;
  const busy = fetcher.state !== "idle";
  async function copy() {
    if (!url) return;
    try { await navigator.clipboard.writeText(url); setCopyState("Lien copié."); }
    catch { setCopyState("Copie automatique indisponible. Le lien reste sélectionnable."); }
  }
  return <MemberNavigation>
    <main className="member-feed">
      <Link to={"/groupes/" + loaderData.id}>Retour au groupe</Link>
      <h1>Invitations · {loaderData.name}</h1>
      <section>
        <h2>Inviter par profil</h2>
        <fetcher.Form method="post" className="group-form">
          <label>Lien du profil NodeWorld <input type="url" name="profile" placeholder="https://app.nodeworldvr.com/users/…" required /></label>
          <button type="submit" className="button button-primary" name="intent" value="named" disabled={busy}>Envoyer l’invitation</button>
        </fetcher.Form>
        {!loaderData.invitations.length && <p>Aucune invitation nominative en attente.</p>}
        <ul>{loaderData.invitations.map(invite => <li key={invite.id}>
          <fetcher.Form method="post" className="group-actions">
            <span>{invite.label}</span><input type="hidden" name="id" value={invite.id} />
            <button type="submit" className="button button-outline" name="intent" value="revoke-named" disabled={busy}>Révoquer l’invitation</button>
          </fetcher.Form>
        </li>)}</ul>
      </section>
      <section>
        <h2>Lien d’invitation</h2>
        <p>Valable 7 jours et à usage unique. Envoie-le uniquement à la personne que tu veux inviter.</p>
        <fetcher.Form method="post">
          <button type="submit" className="button button-primary" name="intent" value="link" disabled={busy}>Créer un lien d’invitation</button>
        </fetcher.Form>
        {url && <div className="group-form">
          <label>Lien créé <input type="url" value={url} readOnly onFocus={event => event.currentTarget.select()} /></label>
          <button type="button" className="button button-outline" onClick={() => void copy()}>Copier le lien d’invitation</button>
          <p>Copie ce lien maintenant : le jeton n’est plus affiché après avoir quitté la page.</p>
        </div>}
        {copyState && <p role="status">{copyState}</p>}
        <ul aria-label="Liens actifs">{loaderData.links.map(link => <li key={link.id}>
          <fetcher.Form method="post" className="group-actions">
            <span>Créé le {formatDate.format(new Date(link.createdAt))} · expire le {formatDate.format(new Date(link.expiresAt))}</span>
            <input type="hidden" name="id" value={link.id} />
            <button type="submit" className="button button-outline" name="intent" value="revoke-link" disabled={busy}>Révoquer le lien</button>
          </fetcher.Form>
        </li>)}</ul>
      </section>
      {fetcher.data?.notice && <p role="status">{fetcher.data.notice}</p>}
      {fetcher.data?.error && <p role="alert">{fetcher.data.error}</p>}
    </main>
  </MemberNavigation>;
}

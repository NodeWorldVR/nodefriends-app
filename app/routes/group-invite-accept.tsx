import { useEffect, useRef, useState } from "react";
import { data, Link, useFetcher, useNavigate } from "react-router";
import { MemberNavigation } from "../member/navigation";
import { groupHeaders, groupSession } from "../groups/groups.server";
import { inspectInviteLink, redeemInviteLink } from "../groups/invitations.server";
import { inviteAcceptancePath, inviteToken } from "../groups/invitations";
import type { Route } from "./+types/group-invite-accept";

const privateHeaders = { ...groupHeaders, "Referrer-Policy": "no-referrer" };
const storageKey = "nodefriends-pending-group-invitation";
const signIn = "/auth/start?next=" + encodeURIComponent(inviteAcceptancePath);

export function headers() { return privateHeaders; }
export async function loader({ request }: Route.LoaderArgs) {
  return data({ connected: Boolean(await groupSession(request)) }, { headers: privateHeaders });
}

export async function action({ request }: Route.ActionArgs) {
  const session = await groupSession(request);
  const reject = (error: string, status: number) => data({ error }, { status, headers: privateHeaders });
  if (!session || request.method !== "POST" || !session.auth.sameOrigin(request)) return reject("Connecte-toi pour accepter l’invitation.", 403);
  const form = await request.formData();
  const token = form.get("token");
  if (form.get("intent") === "inspect") {
    const groupName = await inspectInviteLink(token);
    return groupName ? data({ groupName }, { headers: privateHeaders })
      : reject("Ce lien est invalide, expiré, révoqué ou déjà utilisé.", 404);
  }
  if (form.get("intent") !== "accept") return reject("Action inconnue.", 400);
  const id = await redeemInviteLink(session.viewer.userId, token);
  return id ? data({ groupId: id }, { headers: privateHeaders })
    : reject("Ce lien est invalide, expiré, révoqué ou déjà utilisé.", 404);
}

export default function GroupInviteAccept({ loaderData: { connected } }: Route.ComponentProps) {
  const [token, setToken] = useState<string | null | undefined>();
  const [canKeep, setCanKeep] = useState(true);
  const fetcher = useFetcher<{ groupId?: string; error?: string }>();
  const preview = useFetcher<{ groupName?: string; error?: string }>();
  const inspected = useRef<string | null>(null);
  const navigate = useNavigate();
  useEffect(() => {
    const raw = window.location.hash;
    const fromLink = inviteToken(raw.slice(1));
    let pending = fromLink;
    let keep = true;
    try {
      if (raw && !fromLink) window.sessionStorage.removeItem(storageKey);
      if (fromLink) window.sessionStorage.setItem(storageKey, fromLink);
      if (!raw) pending = inviteToken(window.sessionStorage.getItem(storageKey));
    } catch { keep = false; setCanKeep(false); }
    setToken(pending);
    // Le secret ne passe ni dans les paramètres HTTP, ni vers le fournisseur de connexion.
    if (raw && (connected || keep)) window.history.replaceState(window.history.state, "", inviteAcceptancePath);
  }, [connected]);

  useEffect(() => {
    if (!connected || !token || inspected.current === token) return;
    inspected.current = token;
    void preview.submit({ token, intent: "inspect" }, { method: "post", action: inviteAcceptancePath });
  }, [connected, token, preview]);

  useEffect(() => {
    if (!fetcher.data?.groupId) return;
    try { window.sessionStorage.removeItem(storageKey); } catch { /* Stockage navigateur désactivé. */ }
    void navigate("/groupes/" + fetcher.data.groupId, { replace: true });
  }, [fetcher.data?.groupId, navigate]);

  const main = <main className="member-feed">
    <h1>Invitation à un groupe privé</h1>
    {token === undefined ? <p>Chargement de l’invitation…</p> : !token ?
      <p>Ouvre le lien complet reçu dans ton invitation.</p> : !connected ?
      <>
        <p>Connecte-toi pour accepter l’invitation. L’ouverture du lien ne t’ajoute pas au groupe.</p>
        {!canKeep && <p>Si le lien n’a pas été conservé par le navigateur, rouvre-le après t’être connecté.</p>}
        <a className="button button-primary" href={signIn}>Connexion</a>
      </> :
      preview.data?.error ? <p role="alert">{preview.data.error}</p> : !preview.data?.groupName ?
        <p>Vérification de l’invitation…</p> :
      <fetcher.Form method="post" action={inviteAcceptancePath}>
        <input type="hidden" name="intent" value="accept" />
        <p>Groupe : <strong>{preview.data.groupName}</strong></p>
        <input type="hidden" name="token" value={token} />
        <p>Valide pour rejoindre le groupe. Le lien ne sera plus réutilisable après ton adhésion.</p>
        <button type="submit" className="button button-primary" disabled={fetcher.state !== "idle"}>Accepter le lien d’invitation</button>{" "}
        <Link to="/groupes">Retour aux groupes</Link>
        {fetcher.data?.error && <p role="alert">{fetcher.data.error}</p>}
      </fetcher.Form>}
  </main>;
  return connected ? <MemberNavigation>{main}</MemberNavigation> : main;
}

import { nodeWorldVerifiedPublicationIdentity } from "../publications/repository.server";
import { reconcilePendingBlock } from "../friends/pending-block.server";
import { data, Form, Link, redirect, useNavigation } from "react-router";
import { MemberNavigation } from "../member/navigation";
import { messengerHeaders, messengerSession } from "../messages/messenger.server";
import { privacyPath } from "../privacy/blocks";
import { BlocksUnavailable, nodeWorldBlocks } from "../privacy/nodeworld-blocks.server";
import { publicationId as uuid } from "../publications/audience";
import type { Route } from "./+types/privacy-settings";

export function headers() { return messengerHeaders; }
export function meta() { return [{ title: "Confidentialité · NodeFriends" }]; }

export async function loader({ request }: Route.LoaderArgs) {
  const session = await messengerSession(request);
  if (!session) throw redirect("/?next=" + encodeURIComponent(privacyPath), { headers: messengerHeaders });
  const search = new URL(request.url).searchParams;
  try {
    const blocks = await nodeWorldBlocks(session.auth.nodeWorldApi, session.viewer.idToken).list();
    const id = search.get("debloquer");
    return data({
      blocks, confirm: id ? blocks.find(block => block.id === id) ?? null : null, unavailable: false,
      result: search.get("resultat") === "bloque" ? "Compte bloqué." :
        search.get("resultat") === "debloque" ? "Compte débloqué. L’amitié n’a pas été rétablie." : null,
    }, { headers: messengerHeaders });
  } catch {
    return data({ blocks: [], confirm: null, unavailable: true, result: null }, { status: 503, headers: messengerHeaders });
  }
}

export async function action({ request }: Route.ActionArgs) {
  const fail = (error: string, status: number) => data({ error }, { status, headers: messengerHeaders });
  const session = await messengerSession(request);
  if (!session || request.method !== "POST" || !session.auth.sameOrigin(request))
    return fail("Action non autorisée.", 403);
  const fields = await request.formData();
  const id = new URL(request.url).searchParams.get("debloquer");
  if (fields.get("intent") !== "unblock" || !id || !uuid.test(id)) return fail("Déblocage non confirmé.", 400);
  const service = nodeWorldBlocks(session.auth.nodeWorldApi, session.viewer.idToken);
  try {
    const target = (await service.list()).find(block => block.id === id);
    if (!target) return fail("Ce blocage n’est plus disponible.", 404);
    const self = await nodeWorldVerifiedPublicationIdentity(session.auth.nodeWorldApi, session.viewer, session.viewer.userId);
    if (!self.username) return fail("Impossible de vérifier les demandes locales. Le blocage reste en place.", 503);
    // Fermer d’abord la reprise locale pendant que le blocage NodeWorld est encore actif.
    await reconcilePendingBlock({ id: session.viewer.userId, username: self.username }, target, async () => true);
    await service.unblock(id);
  } catch (issue) {
    return issue instanceof BlocksUnavailable && issue.status === 404
      ? fail("Ce blocage n’est plus disponible.", 404)
      : fail("Déblocage non confirmé. Actualise la liste avant de réessayer.", 503);
  }
  return redirect(privacyPath + "?resultat=debloque", { status: 303, headers: messengerHeaders });
}

export default function PrivacySettings({ loaderData, actionData }: Route.ComponentProps) {
  const busy = useNavigation().state !== "idle";
  return <MemberNavigation><main className="member-feed">
    <h1>Paramètres</h1>
    <nav aria-label="Paramètres"><Link to="/parametres/compte">Compte</Link>{" · "}
      <Link to={privacyPath} aria-current="page">Confidentialité</Link>{" · "}<Link to="/parametres/notifications">Notifications</Link></nav>
    <h2>Comptes bloqués</h2>
    <p>Cette liste est partagée avec NodeWorld VR et Messenger.</p>
    {loaderData.result && !actionData?.error && <p role="status">{loaderData.result}</p>}
    {actionData?.error && <p role="alert">{actionData.error}</p>}
    {loaderData.unavailable ? <p role="alert">Impossible de charger la liste NodeWorld. <Link reloadDocument to={privacyPath}>Réessayer</Link></p> :
      loaderData.confirm ? <section aria-label="Confirmation du déblocage">
        <h3>Débloquer {loaderData.confirm.username} ?</h3>
        <p>Le déblocage s’applique aux trois services. L’amitié ne sera pas rétablie automatiquement.</p>
        <Form method="post">
          <button type="submit" className="button button-primary" name="intent" value="unblock" disabled={busy}>Confirmer le déblocage</button>{" "}
          <Link className="button button-outline" to={privacyPath}>Annuler</Link>
        </Form>
      </section> : loaderData.blocks.length ? <ul aria-label="Tes comptes bloqués">{loaderData.blocks.map(block => <li key={block.id}>
        <strong>{block.username}</strong>{" "}<Link to={privacyPath + "?debloquer=" + block.id} aria-label={"Débloquer " + block.username}>Débloquer</Link>
      </li>)}</ul> : <p>Aucun compte bloqué.</p>}
  </main></MemberNavigation>;
}

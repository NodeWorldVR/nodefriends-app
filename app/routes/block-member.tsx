import { clearFollowsBetween } from "../follows/repository.server";
import { reconcilePendingBlock } from "../friends/pending-block.server";
import { data, Form, Link, redirect, useNavigation } from "react-router";
import { MemberNavigation } from "../member/navigation";
import { messengerHeaders, messengerSession } from "../messages/messenger.server";
import { blockCancelPath, privacyPath } from "../privacy/blocks";
import { BlocksUnavailable, nodeWorldBlocks } from "../privacy/nodeworld-blocks.server";
import { nodeWorldVerifiedPublicationIdentity } from "../publications/repository.server";
import { publicationId as uuid } from "../publications/audience";
import type { Route } from "./+types/block-member";

export function headers() { return messengerHeaders; }
export function meta() { return [{ title: "Bloquer un compte · NodeFriends" }]; }

async function readTarget(request: Request, session: NonNullable<Awaited<ReturnType<typeof messengerSession>>>) {
  const id = new URL(request.url).searchParams.get("membre")?.toLowerCase();
  if (!id || !uuid.test(id) || id === session.viewer.userId) return null;
  const profile = await nodeWorldVerifiedPublicationIdentity(session.auth.nodeWorldApi, session.viewer, id);
  return (profile.access === "friend" || profile.access === "other") && profile.username ? { id, label: profile.label, username: profile.username } : null;
}

export async function loader({ request }: Route.LoaderArgs) {
  const session = await messengerSession(request);
  if (!session) throw redirect("/", { headers: messengerHeaders });
  const result = await readTarget(request, session);
  return data({
    target: result?.label ?? null,
    cancel: blockCancelPath(new URL(request.url).searchParams.get("retour")),
  }, { status: result ? 200 : 404, headers: messengerHeaders });
}

export async function action({ request }: Route.ActionArgs) {
  const fail = (error: string, status: number) => data({ error }, { status, headers: messengerHeaders });
  const session = await messengerSession(request);
  if (!session || request.method !== "POST" || !session.auth.sameOrigin(request))
    return fail("Action non autorisée.", 403);
  const fields = await request.formData();
  if (fields.get("intent") !== "block") return fail("Confirme le blocage avant de continuer.", 400);
  const target = await readTarget(request, session);
  if (!target) return fail("Ce compte n’est pas disponible.", 404);
  const self = await nodeWorldVerifiedPublicationIdentity(session.auth.nodeWorldApi, session.viewer, session.viewer.userId);
  if (!self.username) return fail("Impossible de vérifier les demandes locales. Aucun blocage n’a été envoyé.", 503);
  const service = nodeWorldBlocks(session.auth.nodeWorldApi, session.viewer.idToken);
  try {
    const confirmed = await reconcilePendingBlock({ id: session.viewer.userId, username: self.username }, target, async () => {
      try { await service.block(target.id); return true; }
      catch (issue) {
        if (issue instanceof BlocksUnavailable && issue.status < 500 && issue.status !== 408) throw issue;
        // Aucun deuxième POST. En cas d’incertitude, vérifier une fois puis empêcher tout rejeu local.
        return (await service.list().catch(() => [])).some(block => block.id === target.id && block.username === target.username);
      }
    });
    if (!confirmed) return fail("Blocage non confirmé. Les demandes locales concernées ne seront pas renvoyées automatiquement.", 503);
    await clearFollowsBetween(session.viewer.userId, target.id);
  }
  catch (error) {
    if (error instanceof BlocksUnavailable && error.status < 500)
      return fail("NodeWorld n’a pas autorisé ce blocage.", error.status);
    return fail("Blocage non confirmé. Consulte la liste des comptes bloqués avant de réessayer.", 503);
  }
  return redirect(privacyPath + "?resultat=bloque", { status: 303, headers: messengerHeaders });
}

export default function BlockMember({ loaderData, actionData }: Route.ComponentProps) {
  const busy = useNavigation().state !== "idle";
  return <MemberNavigation><main className="member-feed">
    <h1>Bloquer un compte</h1>
    {loaderData.target ? <>
      <p>Tu es sur le point de bloquer <strong>{loaderData.target}</strong> dans NodeFriends, Messenger et NodeWorld VR.</p>
      <ul>
        <li>L’amitié et les demandes d’amis en attente entre vous seront retirées, y compris celles conservées dans NodeFriends.</li>
        <li>Les nouveaux messages et demandes seront bloqués. L’historique des messages restera en lecture seule.</li>
        <li>Les profils et publications ne seront plus visibles entre vos comptes connectés, même dans un groupe commun.</li>
      </ul>
      <Form method="post">
        <button type="submit" className="button button-primary" name="intent" value="block" disabled={busy}>Confirmer le blocage</button>{" "}
        <Link className="button button-outline" to={loaderData.cancel}>Annuler</Link>
      </Form>
    </> : <p>Ce compte n’est pas disponible. <Link to={loaderData.cancel}>Revenir</Link></p>}
    {actionData?.error && <p role="alert">{actionData.error} <Link to={privacyPath}>Comptes bloqués</Link></p>}
  </main></MemberNavigation>;
}

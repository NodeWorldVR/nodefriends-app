import { data, Form, Link, redirect } from "react-router";
import { cancelClosure, startClosure } from "../closure/repository.server";
import { closurePath, closureState } from "../closure/state";
import { ExportStatus } from "../exports/status";
import { readExportStatus } from "../exports/worker.server";
import { getNodeFriendsDb } from "../sessions/prisma.server";
import { clearOpaqueCookie, nodeFriendsSessionCookie } from "../sessions/cookies.server";
import { configuredAuth, getAuthRuntime } from "../sessions/runtime.server";
import type { Route } from "./+types/account-closure";

const privateHeaders = { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow" };
export function headers() { return privateHeaders; }

export async function loader({ request }: Route.LoaderArgs) {
  const auth = configuredAuth() && getAuthRuntime();
  const identity = auth && await auth.readClosureIdentity(request);
  if (!identity) return data({ state: "sign-in" as const, archive: null, deadline: null, groups: [] }, { headers: privateHeaders });
  const state = closureState(identity.closure, new Date());
  const db = getNodeFriendsDb()!;
  const [archive, groups] = await Promise.all([
    state === "active" ? Promise.resolve(null) : readExportStatus(db, identity.userId),
    state !== "active" ? Promise.resolve([]) : db.nodeFriendsGroup.findMany({
      where: { ready: true, members: { some: { userId: identity.userId, role: "OWNER" },
        none: { role: "OWNER", userId: { not: identity.userId } } } },
      select: { id: true, name: true, handoff: { select: { groupId: true } } }, orderBy: { name: "asc" },
    }),
  ]);
  return data({ state, archive, groups, deadline: identity.closure?.deadline.toISOString() ?? null }, { headers: privateHeaders });
}

export async function action({ request }: Route.ActionArgs) {
  const auth = configuredAuth() && getAuthRuntime();
  if (!auth || request.method !== "POST" || !auth.sameOrigin(request))
    return data({ error: "Action non autorisée." }, { status: 403, headers: privateHeaders });
  const identity = await auth.readClosureIdentity(request);
  if (!identity) return redirect(closurePath, { status: 303, headers: privateHeaders });
  const form = await request.formData();
  const intent = form.get("intent");
  if (intent === "close" && await auth.readNodeWorldIdentity(request) && await startClosure(identity.userId, identity.issuedAt)) {
    // Révoquer l'accès HTTP immédiatement sans détruire la clé de la tâche ZIP déjà demandée.
    return redirect(closurePath, { status: 303, headers: {
      ...privateHeaders, "Set-Cookie": await clearOpaqueCookie(nodeFriendsSessionCookie),
    } });
  }
  if (intent === "reopen" && await cancelClosure(identity.userId, identity.issuedAt))
    return redirect("/fil", { status: 303, headers: privateHeaders });
  return data({ error: "Cette action n’est plus disponible." }, { status: 409, headers: privateHeaders });
}

export default function AccountClosure({ loaderData, actionData }: Route.ComponentProps) {
  const { state, archive, deadline, groups } = loaderData;
  return <div className="public-page"><main className="post-view">
    <h1>Fermeture du profil NodeFriends</h1>
    {actionData?.error && <p role="alert">{actionData.error}</p>}
    {state === "sign-in" ? <>
      <p>Reconnecte-toi avec ton compte NodeWorld VR pour consulter l’état de ton profil ou récupérer un export déjà demandé.</p>
      <a className="button button-primary" href="/auth/start">Se reconnecter avec NodeWorld VR</a>
      <p><Link to="/">Retour à l’accueil</Link></p>
    </> : state === "active" ? <>
      <p>Cette action ferme uniquement ton accès NodeFriends. Ton profil, tes publications et tes commentaires ne seront plus affichés. Ton compte NodeWorld VR et ton historique Messenger ne changent pas.</p>
      <p>Tu auras 30 jours pour revenir sur ta décision. Après ce délai, la fermeture sera définitive.</p>
      <p><Link to="/parametres/compte#export-settings">Exporter mes données avant la fermeture</Link>. Un export déjà demandé reste récupérable après reconnexion, pendant 24 h à partir du moment où le ZIP est prêt.</p>
      {!!groups.length && <section aria-label="Groupes dont tu es responsable"><h2>Tes groupes</h2>
        <p>Propose à un membre de reprendre chaque groupe. Sans reprise, le groupe passe en lecture seule. La fermeture de ton profil n’attend pas la réponse.</p>
        <ul>{groups.map(group => <li key={group.id}>
          <Link to={"/groupes/" + group.id + "#passation"}>{group.name}</Link>
          {group.handoff ? " · Proposition en attente" : " · Proposer une passation"}
        </li>)}</ul>
      </section>}
      <Form method="post">
        <button className="button button-primary" name="intent" value="close">Confirmer la fermeture</button>{" "}
        <Link className="button button-outline" to="/parametres/compte">Retour sans fermer</Link>
      </Form>
    </> : <>
      {state === "pending" ? <>
        <p>Ton profil est fermé. Tu peux encore annuler la fermeture jusqu’au <time dateTime={deadline!}>{new Intl.DateTimeFormat("fr-FR", { dateStyle: "long", timeStyle: "short", timeZone: "UTC" }).format(new Date(deadline!))} UTC</time>.</p>
        <Form method="post"><button className="button button-primary" name="intent" value="reopen">Annuler la fermeture</button></Form>
      </> : <p>La fermeture de ton profil est définitive.</p>}
      {archive && <ExportStatus archive={archive} exportAvailable canRequest={false} />}
      <Form method="post" action="/auth/logout"><button className="button button-outline">Déconnexion</button></Form>
    </>}
  </main></div>;
}

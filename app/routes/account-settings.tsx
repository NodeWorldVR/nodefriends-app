import { Mail, UserRound } from "lucide-react";
import { readAccountIdentity } from "../sessions/account-identity.server";
import { listManagedSessions, revokeManagedSession } from "../sessions/management.server";
import { SessionManagement } from "../sessions/management-view";
import { sessionsPage } from "../sessions/management";
import { ExportStatus } from "../exports/status";
import { closedProfiles, lockClosureUsers } from "../closure/repository.server";
import { closurePath } from "../closure/state";
import { configuredMediaStorage } from "../media/storage.server";
import { requestExport, readExportStatus, wakeExports } from "../exports/worker.server";
import { nodeFriendsSessionCookie, readOpaqueCookie } from "../sessions/cookies.server";
import { sessionHashForToken } from "../sessions/renewable-store.server";
import { accountStatusPath } from "../moderation/decisions";
import { data, Form, Link, redirect } from "react-router";
import { readShortsAutoplay, saveShortsAutoplay } from "../feed/shorts-preferences.server";
import { platformModerationRole } from "../moderation/roles.server";
import { platformReviewPath } from "../moderation/review";
import { getNodeFriendsDb } from "../sessions/prisma.server";
import { moderatorManagementPath } from "../moderation/paths";
import { MemberNavigation } from "../member/navigation";
import { configuredAuth, getAuthRuntime } from "../sessions/runtime.server";
import type { Route } from "./+types/account-settings";

const noStore = { "Cache-Control": "private, no-store" };
const signIn = "/?next=%2Fparametres%2Fcompte";

export function headers() { return noStore; }

export async function loader({ request }: Route.LoaderArgs) {
  const auth = configuredAuth() && getAuthRuntime();
  const viewer = auth && await auth.readNodeWorldIdentity(request);
  if (!auth || !viewer) return redirect(signIn, { headers: noStore });
  const db = getNodeFriendsDb();
  const hash = sessionHashForToken(await readOpaqueCookie(nodeFriendsSessionCookie, request.headers.get("Cookie")));
  if (!hash || !db) return redirect(signIn, { headers: noStore });
  const page = sessionsPage(new URL(request.url).searchParams.get("sessions"));
  const [autoplay, role, archive, sessions, identity] = await Promise.all([
    readShortsAutoplay(viewer.userId), db && platformModerationRole(db, auth.nodeWorldApi, viewer),
    db && readExportStatus(db, viewer.userId), listManagedSessions(db, viewer.userId, hash, page),
    readAccountIdentity(auth.nodeWorldApi, viewer, request.signal),
  ]);
  if (!sessions) return redirect(signIn, { headers: noStore });
  return data({ autoplay, archive, sessions, identity, exportAvailable: Boolean(configuredMediaStorage()), canManageModerators: role === "nodeworld-admin", canReview: Boolean(role) }, { headers: noStore });
}

export async function action({ request }: Route.ActionArgs) {
  const auth = configuredAuth() && getAuthRuntime();
  if (!auth || request.method !== "POST" || !auth.sameOrigin(request)) {
    return data({ error: "Action non autorisée." }, { status: 403, headers: noStore });
  }
  const viewer = await auth.readNodeWorldIdentity(request);
  if (!viewer) return redirect(signIn, { headers: noStore });
  const form = await request.formData();
  if (form.get("intent") === "revoke-session") {
    const hash = sessionHashForToken(await readOpaqueCookie(nodeFriendsSessionCookie, request.headers.get("Cookie")));
    const db = getNodeFriendsDb();
    if (!hash || !db) return redirect(signIn, { headers: noStore });
    const removed = await revokeManagedSession(db, viewer.userId, hash, form.get("session"));
    return data({ sessionResult: removed ? "closed" : "unavailable" } as const, { status: removed ? 200 : 404, headers: noStore });
  }
  if (form.get("intent") === "export") {
    const hash = sessionHashForToken(await readOpaqueCookie(nodeFriendsSessionCookie, request.headers.get("Cookie")));
    if (!hash || !configuredMediaStorage())
      return data({ exportError: "La préparation du ZIP est temporairement indisponible." }, { status: 503, headers: noStore });
    const requested = await getNodeFriendsDb()!.$transaction(async tx => {
      await lockClosureUsers(tx, [viewer.userId]);
      if ((await closedProfiles([viewer.userId], tx)).size) return false;
      await requestExport(tx, viewer.userId, hash);
      return true;
    });
    if (!requested) return redirect(closurePath, { status: 303, headers: noStore });
    wakeExports();
    return redirect("/parametres/compte", { status: 303, headers: noStore });
  }
  const choice = form.get("autoplay");
  if (choice !== "on" && choice !== "off") return data({ error: "Choix invalide." }, { status: 400, headers: noStore });
  await saveShortsAutoplay(viewer.userId, choice === "on");
  return data({ saved: true }, { headers: noStore });
}

export default function AccountSettings({ loaderData, actionData }: Route.ComponentProps) {
  return (
    <MemberNavigation>
      <main className="member-feed settings-page">
        <h1>Paramètres</h1>
        <section aria-labelledby="account-identity-title">
          <h2 id="account-identity-title">Compte NodeWorld VR</h2>
          {loaderData.identity ? <dl className="settings-values">
            <div className="settings-line"><dt><UserRound aria-hidden="true" size={20} /> Nom d’utilisateur</dt><dd>{loaderData.identity.username}</dd></div>
            <div className="settings-line"><dt><Mail aria-hidden="true" size={20} /> Adresse e-mail</dt><dd>{loaderData.identity.email ?? "Non renseignée"}</dd></div>
          </dl> : <p>Les identifiants du compte commun sont momentanément indisponibles.</p>}
          <p>Le mot de passe et la sécurité du compte commun restent gérés par NodeWorld VR.</p>
          <a href="https://app.nodeworldvr.com" rel="noreferrer">Ouvrir mon compte NodeWorld VR</a>
        </section>
        <p><Link to={accountStatusPath}>Décisions de modération et recours</Link></p>
        {loaderData.canReview && <p><Link to={platformReviewPath}>Modération NodeFriends</Link></p>}
        {loaderData.canManageModerators && <p><Link to={moderatorManagementPath}>Gérer les modérateurs</Link></p>}
        <ExportStatus archive={loaderData.archive} exportAvailable={loaderData.exportAvailable} canRequest
          error={actionData && "exportError" in actionData ? actionData.exportError : undefined} />
        <SessionManagement sessions={loaderData.sessions} result={actionData && "sessionResult" in actionData ? actionData.sessionResult : undefined} />
        <section aria-labelledby="shorts-settings">
          <h2 id="shorts-settings">Lecture des Shorts</h2>
          <Form method="post">
            <label htmlFor="shorts-autoplay">Lecture automatique des Shorts</label>{" "}
            <select id="shorts-autoplay" name="autoplay" defaultValue={loaderData.autoplay ? "on" : "off"} aria-describedby="shorts-explanation">
              <option value="on">Activée</option>
              <option value="off">Désactivée</option>
            </select>
            <p id="shorts-explanation">Quand elle est activée, la vidéo démarre avec le son, sauf si le navigateur bloque la lecture avec le son.</p>
            <button type="submit" className="button button-primary">Enregistrer</button>
            {actionData && "saved" in actionData && <p role="status">Préférence enregistrée.</p>}
            {actionData && "error" in actionData && <p role="alert">{actionData.error}</p>}
          </Form>
        </section>
        <section aria-labelledby="close-profile-settings">
          <h2 id="close-profile-settings">Fermeture de mon profil</h2>
          <Link className="button button-outline" to={closurePath}>Supprimer le compte NodeFriends</Link>
        </section>
      </main>
    </MemberNavigation>
  );
}

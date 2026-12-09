import { useEffect } from "react";
import { useRevalidator } from "react-router";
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
  const [autoplay, role, archive] = await Promise.all([
    readShortsAutoplay(viewer.userId), db && platformModerationRole(db, auth.nodeWorldApi, viewer),
    db && readExportStatus(db, viewer.userId),
  ]);
  return data({ autoplay, archive, exportAvailable: Boolean(configuredMediaStorage()), canManageModerators: role === "nodeworld-admin", canReview: Boolean(role) }, { headers: noStore });
}

export async function action({ request }: Route.ActionArgs) {
  const auth = configuredAuth() && getAuthRuntime();
  if (!auth || request.method !== "POST" || !auth.sameOrigin(request)) {
    return data({ error: "Action non autorisée." }, { status: 403, headers: noStore });
  }
  const viewer = await auth.readNodeWorldIdentity(request);
  if (!viewer) return redirect(signIn, { headers: noStore });
  const form = await request.formData();
  if (form.get("intent") === "export") {
    const hash = sessionHashForToken(await readOpaqueCookie(nodeFriendsSessionCookie, request.headers.get("Cookie")));
    if (!hash || !configuredMediaStorage())
      return data({ exportError: "La préparation du ZIP est temporairement indisponible." }, { status: 503, headers: noStore });
    await requestExport(getNodeFriendsDb()!, viewer.userId, hash);
    wakeExports();
    return redirect("/parametres/compte", { status: 303, headers: noStore });
  }
  const choice = form.get("autoplay");
  if (choice !== "on" && choice !== "off") return data({ error: "Choix invalide." }, { status: 400, headers: noStore });
  await saveShortsAutoplay(viewer.userId, choice === "on");
  return data({ saved: true }, { headers: noStore });
}

export default function AccountSettings({ loaderData, actionData }: Route.ComponentProps) {
  const { archive, exportAvailable } = loaderData;
  const { revalidate } = useRevalidator();
  const pending = archive?.state === "QUEUED" || archive?.state === "PROCESSING";
  useEffect(() => {
    if (!pending) return;
    const timer = setInterval(() => { void revalidate(); }, 2_500);
    return () => clearInterval(timer);
  }, [pending, revalidate]);
  return (
    <MemberNavigation>
      <main className="member-feed">
        <h1>Paramètres</h1>
        <nav aria-label="Paramètres"><Link to="/parametres/compte" aria-current="page">Compte</Link>{" · "}<Link to="/parametres/confidentialite">Confidentialité</Link>{" · "}<Link to="/parametres/notifications">Notifications</Link></nav>
        <p><Link to={accountStatusPath}>Décisions de modération et recours</Link></p>
        {loaderData.canReview && <p><Link to={platformReviewPath}>Modération NodeFriends</Link></p>}
        {loaderData.canManageModerators && <p><Link to={moderatorManagementPath}>Gérer les modérateurs</Link></p>}
        <section aria-labelledby="export-settings">
          <h2 id="export-settings">Télécharger mes données</h2>
          <p>Ton ZIP contient tes données NodeFriends, tes médias originaux et, si Messenger est accessible, tes échanges et leurs photos visibles.</p>
          {!exportAvailable && <p role="status">Le stockage de l’export n’est pas disponible pour le moment.</p>}
          {actionData && "exportError" in actionData && <p role="alert">{actionData.exportError}</p>}
          {pending && <p role="status">Préparation en cours. Tu peux fermer la page et revenir plus tard.</p>}
          {archive?.state === "READY" && <>
            <p role="status">Ton archive est prête et reste privée pendant 24 h à compter de sa préparation.</p>
            {archive.messengerReason && <p role="alert">Messages et photos Messenger non inclus. {archive.messengerReason === "waitlist"
              ? "Messenger n’est pas accessible tant que l’accès VR est en attente."
              : archive.messengerReason === "interrupted" ? "La récupération de Messenger n’a pas pu être terminée."
              : "Messenger n’était pas accessible pendant la préparation."}</p>}
            <a className="button button-primary" href={"/parametres/compte/export/" + archive.id}>
              {archive.messengerReason ? "Télécharger le ZIP NodeFriends sans Messenger" : "Télécharger mon ZIP"}
            </a>
          </>}
          {archive?.state === "FAILED" && <p role="alert">Le ZIP n’a pas pu être préparé. Aucun téléchargement n’est disponible.</p>}
          {archive?.state === "EXPIRED" && <p role="status">Le lien a expiré.</p>}
          {exportAvailable && (!archive || archive.canRequest) && <Form method="post">
            <button type="submit" name="intent" value="export" className="button button-primary">Préparer mon ZIP</button>
          </Form>}
        </section>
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
      </main>
    </MemberNavigation>
  );
}

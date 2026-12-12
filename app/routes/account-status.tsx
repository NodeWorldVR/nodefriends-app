import { data, Form, Link, redirect } from "react-router";
import { accountModeration, submitAppeal } from "../moderation/appeals.server";
import { appealText, appealTextLimit } from "../moderation/appeals";
import { accountStatusPath } from "../moderation/decisions";
import { targetLabels } from "../moderation/reports";
import { configuredAuth, getAuthRuntime } from "../sessions/runtime.server";
import { getNodeFriendsDb } from "../sessions/prisma.server";
import type { Route } from "./+types/account-status";
import "../groups/groups.css";

const privateHeaders = { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow", "Referrer-Policy": "no-referrer" };
export function headers() { return privateHeaders; }

export async function loader({ request }: Route.LoaderArgs) {
  const auth = configuredAuth() && getAuthRuntime();
  const subject = auth && await auth.readModerationSubject(request);
  const db = getNodeFriendsDb();
  if (!subject || !db || !auth) return redirect("/", { headers: privateHeaders });
  const url = new URL(request.url);
  const [page, active] = await Promise.all([
    accountModeration(db, subject, url.searchParams.get("avant")),
    auth.readSuspensions(request),
  ]);
  return data({ ...page, suspended: active.length > 0, appealed: url.searchParams.get("recours") === "recu" }, { headers: privateHeaders });
}

export async function action({ request }: Route.ActionArgs) {
  const failure = (error: string, status = 400) => data({ error }, { status, headers: privateHeaders });
  const auth = configuredAuth() && getAuthRuntime();
  if (!auth || request.method !== "POST" || !auth.sameOrigin(request) ||
    Number(request.headers.get("Content-Length")) > 16_000) return failure("Recours non autorisé.", 403);
  const subject = await auth.readModerationSubject(request);
  const db = getNodeFriendsDb();
  if (!subject || !db) return failure("Recours non autorisé.", 403);
  const input = await request.formData().catch(() => null);
  const id = input?.get("decision");
  const body = appealText(input?.get("motif"));
  if (typeof id !== "string" || !body) return failure("Renseigne ton motif de contestation.");
  if (!await submitAppeal(db, subject, id, body)) return failure("Cette décision n’accepte pas ou plus de recours.", 409);
  return redirect(accountStatusPath + "?recours=recu", { headers: privateHeaders, status: 303 });
}

const date = new Intl.DateTimeFormat("fr-FR", { dateStyle: "long", timeStyle: "short", timeZone: "UTC" });
export default function AccountStatus({ loaderData, actionData }: Route.ComponentProps) {
  return <main className="member-feed">
    <h1>{loaderData.suspended ? "Ton accès à NodeFriends est suspendu" : "Décisions de modération et recours"}</h1>
    <p>Les décisions de NodeFriends ne changent pas ton accès à NodeWorld VR.</p>
    {!loaderData.suspended && <Link to="/parametres/compte">Retour aux paramètres du compte</Link>}
    {loaderData.appealed && <p role="status">Recours reçu.</p>}
    {actionData?.error && <p role="alert">{actionData.error}</p>}
    {loaderData.items.length === 0 && <p>Aucune décision de modération concernant ton compte.</p>}
    <ul>{loaderData.items.map(item => <li key={item.id}>
      <h2>{item.decision === "hide" ? (targetLabels[item.targetKind as keyof typeof targetLabels] ?? "Contenu") + " masqué" : "Suspension NodeFriends"}</h2>
      <p>Décision du {date.format(new Date(item.decidedAt!))} (UTC)</p>
      {item.decision === "suspend" && <p>{item.liftedAt ? "Suspension levée" :
        item.suspendedUntil ? "Fin de la suspension : " + date.format(new Date(item.suspendedUntil)) + " (UTC)" : "Jusqu’à levée par l’équipe NodeFriends"}</p>}
      {item.decisionReason && <p>Motif : {item.decisionReason}</p>}
      {item.appealRequestedAt && <p>{!item.appealResolvedAt ? "Recours en cours d’examen." :
        item.appealOutcome === "reverse" ? "Recours accepté : mesure annulée." : "Recours examiné : décision maintenue."}</p>}
      {item.appealReason && <p>Motif du réexamen : {item.appealReason}</p>}
      {item.canAppeal && <Form method="post" className="group-form" action={accountStatusPath}>
        <input type="hidden" name="decision" value={item.id} />
        <p>Tu peux contester cette décision jusqu’au {date.format(new Date(item.deadline))} (UTC).</p>
        <label>Motif du recours <textarea name="motif" maxLength={appealTextLimit} rows={3} required /></label>
        <button className="button button-outline" type="submit">Contester cette décision</button>
      </Form>}
    </li>)}</ul>
    {loaderData.before && <Link to={accountStatusPath + "?avant=" + loaderData.before}>Décisions précédentes</Link>}
    {loaderData.suspended && <Form method="post" action="/auth/logout"><button className="button button-outline" type="submit">Se déconnecter de NodeFriends</button></Form>}
    <Link to="https://nodeworldvr.com">NodeWorld VR</Link>
  </main>;
}

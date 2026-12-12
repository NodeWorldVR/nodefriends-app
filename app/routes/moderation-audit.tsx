import { data, Link } from "react-router";
import { MemberNavigation } from "../member/navigation";
import { moderationAuditActions, moderationAuditPath } from "../moderation/audit";
import { readModerationAudit } from "../moderation/audit.server";
import { reportReasons, targetLabels } from "../moderation/reports";
import { reportHeaders } from "../moderation/reports.server";
import { reviewAccess } from "../moderation/review.server";
import type { Route } from "./+types/moderation-audit";

export function headers() { return reportHeaders; }
export function meta() { return [{ title: "Journal de modération · NodeFriends" }]; }

export async function loader({ request }: Route.LoaderArgs) {
  const access = await reviewAccess(request, undefined);
  const denied = () => new Response("Journal introuvable.", { status: 404, headers: reportHeaders });
  if (!access) throw denied();
  const query = new URL(request.url).searchParams;
  const entry = query.get("entree");
  const journal = await readModerationAudit(access.db, query.get("avant"), entry);
  if (!journal) throw denied();
  return data({ ...journal, showProof: Boolean(entry) }, { headers: reportHeaders });
}

const date = new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" });
function label(values: Record<string, string>, key: string) {
  return Object.hasOwn(values, key) ? values[key] : "Non renseigné";
}

export default function ModerationAudit({ loaderData }: Route.ComponentProps) {
  const { items, before, proof, showProof } = loaderData;
  return <MemberNavigation><main className="member-feed">
    <Link to="/moderation">Retour à la modération</Link>
    <h1>Journal de modération</h1>
    <p>Les actions appliquées et leurs pièces archivées sont conservées un an à compter de l’action.</p>
    {showProof && <section aria-label="Pièces archivées">
      <h2>Pièces archivées</h2>
      <Link to={moderationAuditPath}>Fermer les pièces</Link>
      {proof ? <>
        {proof.moderationReason && <p>Motif de l’action : {proof.moderationReason}</p>}
        {proof.details && <p>{proof.details}</p>}
        {!!proof.messages.length && <ul aria-label="Extraits Messenger archivés">{proof.messages.map((message, index) =>
          <li key={index}><strong>{message.author}</strong><p>{message.body}</p></li>)}</ul>}
      </> : <p>Aucune pièce archivée pour cette action.</p>}
    </section>}
    {!items.length && <p>Aucune action enregistrée.</p>}
    <ul>{items.map(row => <li key={row.id}>
      <time dateTime={row.occurredAt.toISOString()}>{date.format(row.occurredAt)} UTC</time>
      {" · "}{label(moderationAuditActions, row.action)}{" · "}{label(targetLabels, row.targetKind)}{" · "}{label(reportReasons, row.reasonCode)}
      <p>Dossier {row.reportId} · Intervenant {row.actorId}</p>
      <Link to={moderationAuditPath + "?entree=" + row.id} prefetch="none">Ouvrir les pièces archivées</Link>
    </li>)}</ul>
    {before && <Link to={moderationAuditPath + "?avant=" + before}>Actions précédentes</Link>}
  </main></MemberNavigation>;
}

import { moderationAuditPath } from "../moderation/audit";
import { resolveAppeal } from "../moderation/appeals.server";
import { appealText } from "../moderation/appeals";
import { data, Form, Link, redirect } from "react-router";
import { MemberNavigation } from "../member/navigation";
import { applyReportDecision, reviewAccess, reviewPage, transferGroupReport } from "../moderation/review.server";
import { groupReviewPath, platformReviewPath } from "../moderation/review";
import { reportHeaders } from "../moderation/reports.server";
import { decisionLabels, parseDecision } from "../moderation/decisions";
import { reportReasons, targetLabels } from "../moderation/reports";
import type { Route } from "./+types/moderation";
import "../groups/groups.css";

const notFound = () => new Response("Dossier introuvable.", { status: 404, headers: reportHeaders });
const date = new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeZone: "UTC" });
const reasonName = (code: string) => Object.hasOwn(reportReasons, code) ? reportReasons[code as keyof typeof reportReasons] : "Motif non reconnu";
const kindName = (code: string) => Object.hasOwn(targetLabels, code) ? targetLabels[code as keyof typeof targetLabels] : "Contenu";

export function headers() { return reportHeaders; }
export function meta() { return [{ title: "Modération · NodeFriends" }]; }

export async function loader({ request, params }: Route.LoaderArgs) {
  const access = await reviewAccess(request, params.groupe);
  if (!access) throw notFound();
  const url = new URL(request.url);
  const processed = url.searchParams.get("file") === "decisions";
  const appeals = url.searchParams.get("file") === "recours";
  const page = await reviewPage(access, url.searchParams.get("avant"), url.searchParams.get("dossier"), processed, appeals);
  if (!page) throw notFound();
  return data({ ...page, processed, appeals, group: access.group, transferred: url.searchParams.get("transmis") === "1" },
    { headers: reportHeaders });
}

export async function action({ request, params }: Route.ActionArgs) {
  if (request.method !== "POST" || Number(request.headers.get("Content-Length")) > 16_000) throw notFound();
  const access = await reviewAccess(request, params.groupe);
  if (!access || !access.session.auth.sameOrigin(request)) throw notFound();
  const url = new URL(request.url);
  const transfer = url.searchParams.get("transfert");
  const path = access.group ? groupReviewPath(access.group.id) : platformReviewPath;
  if (transfer) {
    if (!await transferGroupReport(access, transfer)) throw notFound();
    return redirect(groupReviewPath(access.group!.id) + "?transmis=1", { status: 303, headers: reportHeaders });
  }
  const id = url.searchParams.get("dossier");
  if (!id) throw notFound();
  const form = await request.formData().catch(() => null);
  if (url.searchParams.get("file") === "recours") {
    const outcome = form?.get("intent");
    const reason = appealText(form?.get("motif"));
    if ((outcome !== "maintain" && outcome !== "reverse") || !reason || form?.get("confirmer") !== "oui") {
      return data({ error: "Renseigne le motif et confirme le réexamen." }, { status: 400, headers: reportHeaders });
    }
    if (!await resolveAppeal(access, id, outcome, reason)) return data({
      error: "Ce recours ne peut pas être traité par ce compte.",
    }, { status: 409, headers: reportHeaders });
    return redirect(path + "?file=recours&dossier=" + id, { status: 303, headers: reportHeaders });
  }
  const input = form && parseDecision(form);
  if (!input || form?.get("confirmer") !== "oui") return data({
    error: "Renseigne le motif, la durée si nécessaire, et confirme ta décision.",
  }, { status: 400, headers: reportHeaders });
  if (!await applyReportDecision(access, id, input)) return data({
    error: "Cette décision n’a pas été appliquée. Vérifie le dossier et ton périmètre.",
  }, { status: 409, headers: reportHeaders });
  return redirect(path + "?file=decisions&dossier=" + id, { status: 303, headers: reportHeaders });
}

export default function Moderation({ loaderData, actionData }: Route.ComponentProps) {
  const { items, selected, before, group, transferred, processed, appeals } = loaderData;
  const path = group ? groupReviewPath(group.id) : platformReviewPath;
  const queuePath = appeals ? path + "?file=recours" : processed ? path + "?file=decisions" : path;
  const href = (key: string, value: string) => queuePath + (processed || appeals ? "&" : "?") + key + "=" + value;
  const link = selected?.publicationId ? "/publications/" + selected.publicationId :
    selected?.targetKind === "group" ? "/groupes/" + selected.targetId : null;
  return <MemberNavigation>
    <main className="member-feed">
      <Link to={group ? "/groupes/" + group.id : "/parametres/compte"}>{group ? "Retour au groupe" : "Retour aux paramètres"}</Link>
      <h1>{group ? "Modération du groupe" : "Modération NodeFriends"}</h1>
      {group ? <p>{group.name}</p> : <p><Link to={moderationAuditPath}>Journal de modération</Link></p>}
      <nav aria-label="Files de modération"><Link to={path} aria-current={processed || appeals ? undefined : "page"}>À revoir</Link>{" · "}
        <Link to={path + "?file=decisions"} aria-current={processed ? "page" : undefined}>Décisions</Link>{!group && <>{" · "}<Link to={path + "?file=recours"} aria-current={appeals ? "page" : undefined}>Recours</Link></>}</nav>
      {actionData?.error && <p role="alert">{actionData.error}</p>}
      {transferred && <p role="status">Dossier transmis à l’équipe NodeFriends.</p>}
      {selected ? <section aria-label="Dossier sélectionné">
        <Link to={queuePath}>Retour à la file</Link>
        <h2>{kindName(selected.targetKind)} · {reasonName(selected.reason)}</h2>
        <p>Reçu le {date.format(new Date(selected.createdAt))}</p>
        {selected.transferredAt && <p>Transmis par un responsable de groupe.</p>}
        {selected.details && <p>{selected.details}</p>}
        {selected.mediaPosition && <p>Média n° {selected.mediaPosition} au moment du signalement.</p>}
        {link && <Link to={link}>Ouvrir le contenu selon mes droits de lecture</Link>}
        {selected.messages.length > 0 && <section aria-label="Extraits confirmés par le signalant">
          <h3>Extraits Messenger</h3>
          <ol>{selected.messages.map((message, index) => <li key={message.id}>
            {index === 0 && <strong>Message signalé · </strong>}
            <strong>{message.author}</strong><p>{message.body}</p>
          </li>)}</ol>
        </section>}
        {group && !selected.decision && <Form method="post" action={path + "?transfert=" + selected.id} className="group-form">
          <p>Après transmission, ce dossier sort de la file du groupe.</p>
          <button type="submit" className="button button-outline">Transmettre à l’équipe NodeFriends</button>
        </Form>}
        {selected.decision ? <section aria-label="Décision appliquée">
          <h3>{decisionLabels[selected.decision as keyof typeof decisionLabels]}</h3>
          <p>Motif : {selected.decisionReason}</p>
          {selected.liftedAt && <p>Suspension levée. Motif : {selected.liftReason}</p>}
          {selected.decision === "suspend" && !selected.liftedAt && <p>{
            selected.suspendedUntil ? "Fin prévue : " + new Date(selected.suspendedUntil).toISOString() : "Jusqu’à levée manuelle"
          }</p>}
          {!appeals && !group && selected.decision === "suspend" && !selected.liftedAt &&
            (!selected.suspendedUntil || new Date(selected.suspendedUntil).getTime() > Date.now()) &&
            <Form method="post" className="group-form" action={href("dossier", selected.id)}>
              <label>Motif de la levée <textarea name="motif" maxLength={2000} required /></label>
              <label><input type="checkbox" name="confirmer" value="oui" required /> Confirmer la levée</label>
              <button type="submit" className="button button-outline" name="intent" value="lift">Lever la suspension</button>
            </Form>}
        </section> : <Form method="post" className="group-form" action={href("dossier", selected.id)}>
          <h3>Décider sur ce dossier</h3>
          <label>Motif de la décision <textarea name="motif" maxLength={2000} required /></label>
          {!group && selected.canSuspend && <fieldset>
            <legend>Durée si tu choisis de suspendre l’accès</legend>
            <label>Type de suspension <select name="mode" defaultValue="">
              <option value="" disabled>Choisir la durée</option>
              <option value="temporary">Temporaire</option>
              <option value="manual">Jusqu’à levée manuelle</option>
            </select></label>
            <label>Nombre de jours si temporaire <input type="number" name="duree" min="1" step="1" /></label>
            <p>La suspension concerne NodeFriends uniquement.</p>
          </fieldset>}
          <label><input type="checkbox" name="confirmer" value="oui" required /> Confirmer cette décision</label>
          <button type="submit" className="button button-outline" name="intent" value="dismiss">Classer sans suite</button>
          {selected.canHide && <button type="submit" className="button button-outline" name="intent" value="hide">Masquer le contenu ciblé</button>}
          {!group && selected.canSuspend && <button type="submit" className="button button-outline" name="intent" value="suspend">Suspendre l’accès à NodeFriends</button>}
        </Form>}
        {appeals && selected.appealRequestedAt && <section aria-label="Recours du membre">
          <h3>Recours du membre</h3>
          <p>{selected.appealBody}</p>
          {selected.appealOutcome ? <p>{
            selected.appealOutcome === "reverse" ? "Mesure annulée." : "Décision maintenue."
          } Motif : {selected.appealReason}</p> :
            selected.canResolveAppeal ? <Form method="post" className="group-form" action={href("dossier", selected.id)}>
              <label>Motif du réexamen <textarea name="motif" maxLength={2000} required /></label>
              <p>Le motif sera visible par le membre concerné. N’y indique aucune donnée du signalant.</p>
              <label><input type="checkbox" name="confirmer" value="oui" required /> Confirmer le réexamen</label>
              <button type="submit" className="button button-outline" name="intent" value="maintain">Maintenir la décision</button>
              <button type="submit" className="button button-outline" name="intent" value="reverse">Annuler la mesure</button>
            </Form> : <p>Un autre membre de l’équipe NodeFriends doit examiner ce recours.</p>}
        </section>}
      </section> : <section aria-label={appeals ? "Recours à examiner" : processed ? "Dossiers traités" : "Dossiers à revoir"}>
        <h2>{appeals ? "Recours à examiner" : processed ? "Dossiers traités" : "Dossiers à revoir"}</h2>
        {!items.length && <p>Aucun dossier dans cette file.</p>}
        <ul>{items.map(row => <li key={row.id}><Link to={href("dossier", row.id)}>
          {kindName(row.targetKind)} · {reasonName(row.reason)}
        </Link>{" · "}<time dateTime={new Date(row.createdAt).toISOString()}>{date.format(new Date(row.createdAt))}</time>
        {row.transferredAt ? " · Transmis" : ""}</li>)}</ul>
        {before && <Link to={href("avant", before)}>Dossiers précédents</Link>}
      </section>}
    </main>
  </MemberNavigation>;
}

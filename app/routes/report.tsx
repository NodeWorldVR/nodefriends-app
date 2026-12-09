import { nodeFriendsSessionCookie, readOpaqueCookie } from "../sessions/cookies.server";
import { useEffect } from "react";
import { useRestoredDraft, useClearDraft } from "../recovery/draft-boundary";
import { draftActorMatches, retainedSelection } from "../recovery/drafts";
import { randomUUID } from "node:crypto";
import { data, Link, redirect, useFetcher } from "react-router";
import { MemberNavigation } from "../member/navigation";
import { messengerSession } from "../messages/messenger.server";
import { matchesPreview, previewSignature, reportHeaders, resolveReportTarget, selectedEvidence, submitReport } from "../moderation/reports.server";
import { maxContextMessages, maxReportDetails, parseReportInput, parseReportTarget, reportReasons, targetLabels } from "../moderation/reports";
import type { Route } from "./+types/report";
import "../groups/groups.css";

export function headers() { return reportHeaders; }
export function meta() { return [{ title: "Signalement · NodeFriends" }]; }

export async function loader({ request }: Route.LoaderArgs) {
  const session = await messengerSession(request);
  if (!session) return redirect("/", { headers: reportHeaders });
  const target = parseReportTarget(new URL(request.url).searchParams);
  const resolved = target && await resolveReportTarget(session, target);
  if (!target || !resolved) throw new Response("Ce contenu ne peut pas être signalé.", { status: 404, headers: reportHeaders });
  return data({
    target, label: resolved.label, back: resolved.back, messages: resolved.messages, submission: randomUUID(),
  }, { headers: reportHeaders });
}

async function readReportForm(request: Request) {
  const maxBytes = 32_000;
  if (!request.body || Number(request.headers.get("Content-Length")) > maxBytes) return null;
  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let length = 0;
  let body = "";
  try {
    for (;;) {
      const chunk = await reader.read();
      if (chunk.done) break;
      length += chunk.value.byteLength;
      if (length > maxBytes) { await reader.cancel(); return null; }
      body += decoder.decode(chunk.value, { stream: true });
    }
    const form = new FormData();
    for (const [name, value] of new URLSearchParams(body + decoder.decode())) form.append(name, value);
    return form;
  } catch {
    return null;
  } finally { reader.releaseLock(); }
}

export async function action({ request }: Route.ActionArgs) {
  const reject = (error: string, status = 400) => data({ error }, { status, headers: reportHeaders });
  const session = await messengerSession(request);
  if (!session || request.method !== "POST" || !session.auth.sameOrigin(request)) return reject("Action non autorisée.", 403);
  const target = parseReportTarget(new URL(request.url).searchParams);
  if (!target) return reject("Ce contenu ne peut pas être signalé.", 404);
  if (!(request.headers.get("Content-Type") ?? "").startsWith("application/x-www-form-urlencoded")) return reject("Formulaire invalide.");
  const form = await readReportForm(request);
  if (form && !draftActorMatches(form, session.viewer.userId)) return reject("Ce compte ne correspond pas à la rédaction.", 403);
  const input = form && parseReportInput(form, target);
  if (!form || !input) return reject("Choisis un motif et vérifie les détails ou les messages sélectionnés.");
  try {
    const resolved = await resolveReportTarget(session, target);
    if (!resolved) return reject("Ce contenu n’est plus disponible.", 404);
    const evidence = selectedEvidence(target, input.context, resolved.messages);
    if (!evidence) return reject("Un message sélectionné n’est plus disponible. Rouvre le formulaire.", 409);
    if (target.kind === "message") {
      const binding = await readOpaqueCookie(nodeFriendsSessionCookie, request.headers.get("Cookie"));
      if (!binding) return reject("Reconnecte-toi pour confirmer ce signalement.", 401);
      const signature = previewSignature(session.viewer.userId, target, input, evidence, binding);
      if (form.get("intent") === "preview") return data({ preview: { input, evidence, signature } }, { headers: reportHeaders });
      if (!matchesPreview(form.get("signature"), signature)) return reject("Le contenu a changé ou n’a pas été confirmé. Vérifie de nouveau l’aperçu.", 409);
    }
    if (form.get("intent") !== "send") return reject("Action inconnue.");
    if (!await submitReport(session, target, resolved, input, evidence)) return reject("Ce signalement ne peut plus être enregistré.", 409);
    return data({ received: true }, { headers: reportHeaders });
  } catch {
    return reject("Réception non confirmée. Réessaie depuis ce formulaire.", 503);
  }
}

export default function Report({ loaderData }: Route.ComponentProps) {
  const fetcher = useFetcher<typeof action>();
  const outcome = fetcher.data;
  const preview = outcome && "preview" in outcome ? outcome.preview : null;
  const received = outcome && "received" in outcome;
  const { target, label, messages, back, submission } = loaderData;
  const draftKey = "report:" + target.kind + ":" + target.id;
  const resumed = useRestoredDraft(draftKey);
  const clearDraft = useClearDraft();
  const selected = retainedSelection(resumed?.context ?? [], messages.map(message => message.id));
  useEffect(() => { if (received) clearDraft(draftKey); }, [clearDraft, draftKey, received]);
  const subject = messages.find(message => message.id === target.id);
  const messageReport = target.kind === "message";
  const busy = fetcher.state !== "idle";
  return <MemberNavigation>
    <main className="member-feed">
      <Link to={back}>Retour au contenu</Link>
      <h1>Signaler : {targetLabels[target.kind]}</h1>
      {label && <p>{label}</p>}
      {received ? <p role="status">Signalement reçu.</p> : <>
        <p>Ton signalement sera examiné par une personne habilitée. Il ne rend pas ton identité visible au membre signalé.</p>
        {resumed && selected.length < (resumed.context?.length ?? 0) && <p role="status">Un ou plusieurs messages de contexte ne sont plus accessibles et ont été écartés.</p>}
        {preview ? <fetcher.Form data-draft-kind="report" data-draft-key={draftKey} method="post" className="group-form">
          <h2>Vérifier avant l’envoi</h2>
          <p>Seuls les messages ci-dessous sont transmis à l’équipe de modération NodeFriends. Les extraits sont conservés jusqu’à 30 jours après la clôture définitive du dossier.</p>
          <ol>{preview.evidence.map(message => <li key={message.id}><strong>{message.author}</strong><p>{message.body}</p></li>)}</ol>
          <p>Motif : {reportReasons[preview.input.reason as keyof typeof reportReasons]}</p>
          {preview.input.details && <p>Détails : {preview.input.details}</p>}
          <input type="hidden" name="submission" value={preview.input.submissionId} />
          <input type="hidden" name="reason" value={preview.input.reason} />
          <input type="hidden" name="details" value={preview.input.details} />
          <input type="hidden" name="signature" value={preview.signature} />
          {preview.input.context.map(id => <input type="hidden" key={id} name="context" value={id} />)}
          <button type="submit" className="button button-primary" name="intent" value="send" disabled={busy}>Confirmer le signalement</button>
          <Link to={back}>Annuler</Link>
        </fetcher.Form> : <fetcher.Form data-draft-kind="report" data-draft-key={draftKey} method="post" className="group-form">
          <input type="hidden" name="submission" value={resumed?.submission ?? submission} />
          {subject && <>
            <section aria-label="Message signalé"><h2>Message signalé</h2><strong>{subject.author}</strong><p>{subject.body}</p></section>
            <fieldset>
              <legend>Choisir jusqu’à {maxContextMessages} messages de contexte</legend>
              {messages.filter(m => m.id !== target.id).map(message => <label key={message.id}>
                <input type="checkbox" name="context" value={message.id} defaultChecked={selected.includes(message.id)} /> {message.author} : {message.body}
              </label>)}
            </fieldset>
          </>}
          <label>Motif du signalement <select name="reason" defaultValue={resumed?.reason ?? ""} required>
            <option value="" disabled>Choisir un motif</option>
            {Object.entries(reportReasons).map(([id, name]) => <option value={id} key={id}>{name}</option>)}
          </select></label>
          <label>Détails (facultatifs) <textarea name="details" defaultValue={resumed?.details} rows={3} maxLength={maxReportDetails} /></label>
          <button type="submit" className="button button-primary" name="intent" value={messageReport ? "preview" : "send"} disabled={busy}>
            {messageReport ? "Vérifier le signalement" : "Envoyer le signalement"}
          </button>
          <Link to={back}>Annuler</Link>
        </fetcher.Form>}
        {outcome && "error" in outcome && <p role="alert">{outcome.error}</p>}
      </>}
    </main>
  </MemberNavigation>;
}

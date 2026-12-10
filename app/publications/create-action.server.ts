import { data, redirect } from "react-router";
import { ActionLimitReached } from "../abuse/limits";
import { mediaSelectionMessage, MediaSelectionInvalid } from "../media/published-media.server";
import { PhotoUnavailable } from "../media/published-photo.server";
import { refreshPublicProfile } from "../profiles/public-profile.server";
import { draftActorMatches } from "../recovery/drafts";
import { configuredAuth, getAuthRuntime } from "../sessions/runtime.server";
import { InvalidAlternative, parseAlternatives } from "./alternatives";
import { parseDraftInput, parseDraftRevision } from "./draft";
import { DraftConflict, DraftMissing, NotGroupMember, publishGroupForMember, publishPersonal, saveDraft, SubmissionScopeMismatch } from "./draft.server";
import { publicationCreatePath, publicationSubmission } from "./publish-attempt";

export const publicationPrivateHeaders = { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow" };

export async function publicationAuthor(request: Request, returnPath = publicationCreatePath) {
  const runtime = configuredAuth() && getAuthRuntime();
  if (!runtime) throw redirect("/", { headers: publicationPrivateHeaders });
  const session = await runtime.readNodeWorldIdentity(request);
  if (!session) throw redirect("/?next=" + encodeURIComponent(returnPath + new URL(request.url).search), { headers: publicationPrivateHeaders });
  return { runtime, session };
}

export async function createPublicationAction(request: Request, sendResult = false) {
  const { runtime, session } = await publicationAuthor(request);
  const error = (message: string, status: number, extra?: Record<string, string>) => {
    const init = { status, headers: { ...publicationPrivateHeaders, ...extra } };
    return sendResult ? Response.json({ error: message }, init) : data({ error: message }, init);
  };
  if (request.method !== "POST" || !runtime.sameOrigin(request)) return error("Action non autorisée.", 403);
  const form = await request.formData();
  if (!draftActorMatches(form, session.userId)) return error("Ce compte ne correspond pas à la rédaction.", 403);
  const intent = form.get("intent");
  const attempt = publicationSubmission(form);
  if (intent === "publish" && (attempt === null || (sendResult && !attempt))) return error("Cette tentative de publication n’est pas valide.", 400);
  const groupId = new URL(request.url).searchParams.get("groupe");
  if (groupId !== null && !await publishGroupForMember(session.userId, groupId)) {
    return error("Il faut être membre de ce groupe pour y publier.", 403);
  }
  const input = parseDraftInput(form, groupId);
  if (!input || (intent !== "save" && intent !== "publish")) return error("Ajoute du texte ou un média et choisis une audience valide.", 400);
  try {
    const alternatives = parseAlternatives(form, input.mediaIds);
    const version = parseDraftRevision(form);
    if (intent === "save") {
      const { id, updatedAt } = await saveDraft(session.userId, { ...input, alternatives, version });
      if (sendResult) return Response.json({ draftVersion: updatedAt.toISOString() }, { headers: publicationPrivateHeaders });
      const params = new URLSearchParams({ brouillon: id });
      if (groupId) params.set("groupe", groupId);
      return redirect(publicationCreatePath + "?" + params, { status: 303, headers: publicationPrivateHeaders });
    }
    const post = await publishPersonal(session.userId, { ...input, alternatives, version }, attempt ?? undefined);
    if (!input.groupId && input.audience === "PUBLIC") await refreshPublicProfile(session, runtime.nodeWorldApi).catch(() => {});
    return sendResult
      ? Response.json({ publishedId: post }, { headers: publicationPrivateHeaders })
      : redirect("/publications/" + post, { status: 303, headers: publicationPrivateHeaders });
  } catch (issue) {
    if (issue instanceof ActionLimitReached) return error(issue.message, 429, { "Retry-After": String(issue.retryAfter) });
    if (issue instanceof SubmissionScopeMismatch) return error("Cette tentative appartient à un autre espace.", 409);
    if (issue instanceof NotGroupMember) return error("Il faut être membre de ce groupe pour y publier.", 403);
    if (issue instanceof DraftConflict) return error("Ce brouillon a changé depuis son ouverture. Ta saisie est toujours ici. Tu peux ouvrir la dernière version dans un autre onglet.", 409);
    if (issue instanceof DraftMissing) return error("Brouillon introuvable.", 404);
    if (issue instanceof InvalidAlternative) return error(issue.message, 400);
    if (issue instanceof MediaSelectionInvalid) return error(mediaSelectionMessage(issue, input.mediaIds), 400);
    if (issue instanceof PhotoUnavailable) return error("Un média sélectionné n’est pas disponible dans ta bibliothèque.", 400);
    return error("L’enregistrement n’a pas pu être confirmé.", 503);
  }
}


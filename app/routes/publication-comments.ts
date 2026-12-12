import { draftActorMatches } from "../recovery/drafts";
import { ActionLimitReached } from "../abuse/limits";
import { data } from "react-router";
import { publicationId as isUUID } from "../publications/audience";
import { authorizedPublication } from "../publications/repository.server";
import { parseCommentBody, parseCommentLike, parseCommentPolicy } from "../publications/comments";
import { appendComment, editOrRemoveComment, updateCommentPolicy, writeCommentLike } from "../publications/comments.server";
import { configuredAuth, getAuthRuntime } from "../sessions/runtime.server";
import type { Route } from "./+types/publication-comments";

const headers = { "Cache-Control": "private, no-store" };
const reject = (error: string, status: number) => data({ error }, { status, headers });

export function loader() {
  return new Response("Méthode non autorisée.", { status: 405, headers: { ...headers, Allow: "POST" } });
}

export async function action({ request, params }: Route.ActionArgs) {
  const auth = configuredAuth() && getAuthRuntime();
  if (!auth || request.method !== "POST" || !auth.sameOrigin(request)) return reject("Action non autorisée.", 403);
  const viewer = await auth.readNodeWorldIdentity(request);
  if (!viewer) return reject("Connecte-toi pour commenter.", 401);
  const post = await authorizedPublication(params.id, viewer, auth.nodeWorldApi);
  if (!post) return reject("Cette publication n’est plus accessible.", 404);
  const form = await request.formData();
  if (!draftActorMatches(form, viewer.userId)) return reject("Ce compte ne correspond pas à la rédaction.", 403);
  const intent = form.get("intent");
  if (intent === "policy") {
    if (post.access !== "author") return reject("Seul l’auteur peut modifier ce réglage.", 403);
    const policy = parseCommentPolicy(form.get("policy"));
    if (!policy) return reject("Choix non reconnu.", 400);
    if (!await updateCommentPolicy(post, viewer.userId, policy)) return reject("Cette publication n’est plus accessible.", 404);
    return data({ saved: true }, { headers });
  }
  if (intent === "like") {
    const id = form.get("commentId");
    const liked = parseCommentLike(form.get("choice"));
    if (typeof id !== "string" || !isUUID.test(id)) return reject("Commentaire introuvable.", 404);
    if (liked === undefined) return reject("Choix non reconnu.", 400);
    if (!await writeCommentLike(post, viewer.userId, id, liked)) return reject("Ce commentaire n’est plus disponible.", 404);
    return data({ saved: true }, { headers });
  }
  if (intent === "edit" || intent === "delete") {
    const id = form.get("commentId");
    if (typeof id !== "string" || !isUUID.test(id)) return reject("Commentaire introuvable.", 404);
    const body = intent === "edit" ? parseCommentBody(form.get("body")) : null;
    if (intent === "edit" && body === null) return reject("Écris un commentaire avant de l’envoyer.", 400);
    if (!await editOrRemoveComment(post, viewer.userId, id, body)) return reject("Ce commentaire ne peut plus être modifié ou retiré.", 404);
    return data({ saved: true }, { headers });
  }
  if (intent !== "comment") return reject("Action inconnue.", 400);
  const body = parseCommentBody(form.get("body"));
  if (!body) return reject("Écris un commentaire avant de l’envoyer.", 400);
  const parent = form.get("parentId");
  if (parent !== null && (typeof parent !== "string" || !isUUID.test(parent))) return reject("Commentaire d’origine introuvable.", 404);
  let result;
  try { result = await appendComment(post, viewer.userId, body, parent); }
  catch (issue) {
    if (issue instanceof ActionLimitReached) return data({ error: issue.message }, { status: 429, headers: { ...headers, "Retry-After": String(issue.retryAfter) } });
    throw issue;
  }
  if (result === "forbidden") return reject("Tu ne peux plus commenter cette publication.", 403);
  if (result === "unavailable") return reject("Ce commentaire n’accepte pas de réponse.", 404);
  return data({ saved: true }, { headers });
}

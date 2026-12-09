import { data } from "react-router";
import { authorizedPublication } from "../publications/repository.server";
import { parseCommentBody, parseCommentPolicy } from "../publications/comments";
import { appendComment, updateCommentPolicy } from "../publications/comments.server";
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
  const intent = form.get("intent");
  if (intent === "policy") {
    if (post.access !== "author") return reject("Seul l’auteur peut modifier ce réglage.", 403);
    const policy = parseCommentPolicy(form.get("policy"));
    if (!policy) return reject("Choix non reconnu.", 400);
    if (!await updateCommentPolicy(post, viewer.userId, policy)) return reject("Cette publication n’est plus accessible.", 404);
    return data({ saved: true }, { headers });
  }
  if (intent !== "comment") return reject("Action inconnue.", 400);
  const body = parseCommentBody(form.get("body"));
  if (!body) return reject("Écris un commentaire avant de l’envoyer.", 400);
  if (!await appendComment(post, viewer.userId, body)) return reject("Tu ne peux plus commenter cette publication.", 403);
  return data({ saved: true }, { headers });
}

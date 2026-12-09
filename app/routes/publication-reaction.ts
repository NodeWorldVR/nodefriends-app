import { data } from "react-router";
import { authorizedPublication } from "../publications/repository.server";
import { parseReactionChoice } from "../publications/reactions";
import { writeReaction } from "../publications/reactions.server";
import { configuredAuth, getAuthRuntime } from "../sessions/runtime.server";
import type { Route } from "./+types/publication-reaction";

const noStore = { "Cache-Control": "private, no-store" };
const reject = (error: string, status: number) => data({ error }, { status, headers: noStore });

export function loader() {
  return new Response("Méthode non autorisée.", { status: 405, headers: { ...noStore, Allow: "POST" } });
}

export async function action({ request, params }: Route.ActionArgs) {
  const auth = configuredAuth() && getAuthRuntime();
  if (!auth || request.method !== "POST" || !auth.sameOrigin(request)) return reject("Action non autorisée.", 403);
  const viewer = await auth.readNodeWorldIdentity(request);
  if (!viewer) return reject("Connecte-toi pour réagir.", 401);
  const publication = await authorizedPublication(params.id, viewer, auth.nodeWorldApi);
  if (!publication) return reject("Cette publication n’est plus accessible.", 404);
  const kind = parseReactionChoice((await request.formData()).get("reaction"));
  if (kind === undefined) return reject("Réaction non reconnue.", 400);
  try {
    if (!await writeReaction(publication, viewer.userId, kind)) return reject("Cette publication n’est plus accessible.", 404);
    return data({ saved: true }, { headers: noStore });
  } catch {
    return reject("La réaction n’a pas été enregistrée.", 503);
  }
}

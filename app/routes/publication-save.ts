import { data } from "react-router";
import { publicationId } from "../publications/audience";
import { authorizedPublication } from "../publications/repository.server";
import { parseSaveChoice } from "../publications/saved";
import { removeSaved, savePublication } from "../publications/saved.server";
import { configuredAuth, getAuthRuntime } from "../sessions/runtime.server";
import type { Route } from "./+types/publication-save";

const headers = { "Cache-Control": "private, no-store" };
const reject = (error: string, status: number) => data({ error }, { status, headers });

export function loader() {
  return new Response("Méthode non autorisée.", { status: 405, headers: { ...headers, Allow: "POST" } });
}

export async function action({ request, params }: Route.ActionArgs) {
  const auth = configuredAuth() && getAuthRuntime();
  if (!auth || request.method !== "POST" || !auth.sameOrigin(request)) return reject("Action non autorisée.", 403);
  const viewer = await auth.readNodeWorldIdentity(request);
  if (!viewer) return reject("Connecte-toi pour enregistrer une publication.", 401);
  if (!publicationId.test(params.id)) return reject("Publication introuvable.", 404);
  const choice = parseSaveChoice((await request.formData()).get("choice"));
  if (choice === undefined) return reject("Choix non reconnu.", 400);
  if (choice) {
    const original = await authorizedPublication(params.id, viewer, auth.nodeWorldApi);
    if (!original || original.groupId || !await savePublication(viewer.userId, original)) return reject("Cette publication n’est plus accessible.", 404);
  } else {
    await removeSaved(viewer.userId, params.id);
  }
  return data({ saved: choice }, { headers });
}

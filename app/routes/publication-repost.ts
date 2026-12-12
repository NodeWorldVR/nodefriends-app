import { data } from "react-router";
import { canReadPersonalPublication } from "../publications/audience";
import { authorizedPublication } from "../publications/repository.server";
import { parseRepostInput } from "../publications/sharing";
import { getNodeFriendsDb } from "../sessions/prisma.server";
import { configuredAuth, getAuthRuntime } from "../sessions/runtime.server";
import type { Route } from "./+types/publication-repost";

const headers = { "Cache-Control": "private, no-store" };
const reject = (error: string, status: number) => data({ error }, { status, headers });

export function loader() {
  return new Response("Méthode non autorisée.", { status: 405, headers: { ...headers, Allow: "POST" } });
}

export async function action({ request, params }: Route.ActionArgs) {
  const auth = configuredAuth() && getAuthRuntime();
  if (!auth || request.method !== "POST" || !auth.sameOrigin(request)) return reject("Action non autorisée.", 403);
  const viewer = await auth.readNodeWorldIdentity(request);
  if (!viewer) return reject("Connecte-toi pour repartager.", 401);
  const original = await authorizedPublication(params.id, viewer, auth.nodeWorldApi);
  if (!original || original.groupId) return reject("Cette publication n’est plus accessible.", 404);
  const input = parseRepostInput(await request.formData());
  if (!input) return reject("Repartage invalide.", 400);
  const db = getNodeFriendsDb();
  if (!db) return reject("Le repartage est indisponible.", 503);
  const status = await db.$transaction(async tx => {
    const [current] = await tx.$queryRaw<{ audience: typeof original.audience }[]>`
      SELECT audience FROM nodefriends_publications
      WHERE id = ${original.id}::uuid AND author_id = ${original.authorId}::uuid AND hidden_by_report_id IS NULL AND removed_at IS NULL FOR UPDATE
    `;
    if (!current || !canReadPersonalPublication(current.audience, original.access)) return 404;
    // Un nouvel essai du même envoi n'écrit pas un second repartage.
    await tx.nodeFriendsPublicationRepost.createMany({
      data: { id: input.requestId, originalId: original.id, authorId: viewer.userId, body: input.body },
      skipDuplicates: true,
    });
    const row = await tx.nodeFriendsPublicationRepost.findUnique({ where: { id: input.requestId } });
    return row?.originalId === original.id && row.authorId === viewer.userId && row.body === input.body ? 200 : 409;
  });
  if (status === 404) return reject("Cette publication n’est plus accessible.", status);
  if (status === 409) return reject("Ce repartage a déjà été enregistré.", status);
  return data({ saved: true }, { headers });
}

import { friendMutationError, mutateFriends } from "../friends/mutate.server";
import { nodeWorldFriends } from "../friends/nodeworld-friends.server";
import { messengerApi } from "../messages/messenger.server";
import type { getAuthRuntime } from "../sessions/runtime.server";
import type { PublicationViewer } from "../publications/repository.server";
import { relationshipIntent, relationshipStatus, type ProfileRelation } from "./relationship-actions";

type Auth = NonNullable<ReturnType<typeof getAuthRuntime>>;
async function hasLocalRequest(auth: Auth, viewer: PublicationViewer, relation: ProfileRelation) {
  return relation.access === "other" && !relation.requestState && Boolean(relation.username) &&
    (await auth.pendingFriends.list(viewer.userId)).some(row => row.recipientUsername === relation.username);
}

export function profileMessageHref(auth: Auth, viewer: PublicationViewer, owner: string) {
  // Consulter la liste ne marque aucun message comme lu.
  return messengerApi(auth.nodeWorldApi, viewer.idToken).inbox(viewer.userId)
    .then(() => "/messages?avec=" + encodeURIComponent(owner)).catch(() => null);
}

export async function profileActions(auth: Auth, viewer: PublicationViewer, relation: ProfileRelation, messageHref: string | null) {
  const local = await hasLocalRequest(auth, viewer, relation);
  return { friends: relationshipStatus(relation, local), canAnswer: Boolean(relation.requestId), messageHref };
}

export async function actOnProfileRelationship(auth: Auth, viewer: PublicationViewer, relation: ProfileRelation, value: unknown) {
  try {
    const intent = relationshipIntent(relation, await hasLocalRequest(auth, viewer, relation), value);
    if (!intent) return { ok: false, message: "Cette action n’est plus disponible pour ce profil.", status: 409 };
    return await mutateFriends(viewer.userId, nodeWorldFriends(auth.nodeWorldApi, viewer.idToken), auth.pendingFriends, intent);
  } catch (error) { return friendMutationError(error); }
}

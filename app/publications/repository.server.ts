import { mediaPresentationSelection } from "./media";
import { parseMembershipDate } from "../profiles/own-profile";
import { closedProfiles, lockClosureUsers } from "../closure/repository.server";
import { canReadGroupPublication, type GroupRole, type GroupVisibility } from "../groups/groups";
import type { Prisma } from "../generated/prisma/client.js";
import { getNodeFriendsDb } from "../sessions/prisma.server";
import { canReadPersonalPublication, publicationId, type PublicationAudience, type ViewerAccess } from "./audience";

export type PublicationViewer = { userId: string; idToken: string };
export const genericAuthor = "Membre NodeFriends";

type PublicIdentity = { access: ViewerAccess; label: string; username?: string; memberSince?: string;
  requestState?: "outgoing" | "incoming"; requestId?: string; temporary?: true };
export async function nodeWorldVerifiedPublicationIdentity(
  api: URL, viewer: PublicationViewer, authorId: string, fetcher: typeof fetch = fetch,
): Promise<PublicIdentity> {
  const db = getNodeFriendsDb();
  if (db && (await closedProfiles([authorId], db)).has(authorId)) return { access: "unverified", label: genericAuthor };
  const self = viewer.userId === authorId;
  const unavailable: PublicIdentity = { access: self ? "author" : "unverified", label: genericAuthor };
  try {
    const response = await fetcher(new URL(self ? "profiles/me" : "profiles/" + authorId, api), {
      headers: { Authorization: `Bearer ${viewer.idToken}`, Accept: "application/json" },
      redirect: "error", cache: "no-store", signal: AbortSignal.timeout(5_000),
    });
    if (response.status === 429 || response.status >= 500) return { ...unavailable, temporary: true };
    if (!response.ok) return unavailable; // includes block from the author, as a generic 404
    const { user, relation, requestId } = await response.json() as {
      user?: { id?: unknown; username?: unknown }; relation?: unknown; requestId?: unknown;
    };
    if (user?.id !== authorId) return unavailable;
    const username = typeof user.username === "string" && user.username.trim() ? user.username : undefined;
    const label = username ?? genericAuthor;
    if (self) return { access: "author", label, ...(username ? { username } : {}) };
    switch (relation) {
      case "blocked": return { access: "blocked", label: genericAuthor };
      case "friends": {
        const memberSince = parseMembershipDate({ user }, authorId);
        return { access: "friend", label, ...(username ? { username } : {}), ...(memberSince ? { memberSince } : {}) };
      }
      case "none":
        return { access: "other", label, ...(username ? { username } : {}) };
      case "requestSent":
      case "requestReceived":
        return { access: "other", label, ...(username ? { username } : {}),
          requestState: relation === "requestSent" ? "outgoing" : "incoming",
          ...(typeof requestId === "string" && publicationId.test(requestId) ? { requestId } : {}) };
      default: return unavailable;
    }
  } catch {
    return { ...unavailable, temporary: true };
  }
}

export async function nodeWorldPublicationIdentity(
  api: URL, viewer: PublicationViewer, authorId: string, fetcher: typeof fetch = fetch,
) {
  const { access, label } = await nodeWorldVerifiedPublicationIdentity(api, viewer, authorId, fetcher);
  return { access, label };
}

export async function authorizedPublication(id: string, viewer: PublicationViewer | null, api?: URL,
  onTemporaryIdentityFailure?: () => void) {
  if (!publicationId.test(id)) return null;
  const db = getNodeFriendsDb();
  if (!db) return null;
  const metadata = await db.nodeFriendsPublication.findUnique({
    where: { id, hiddenByReportId: null, removedAt: null }, select: { id: true, audience: true, authorId: true, commentPolicy: true, groupId: true, revision: true },
  });
  if (!metadata || (await closedProfiles([metadata.authorId], db)).size) return null;
  const identity = !viewer
    ? { access: "guest" as const, label: genericAuthor }
    : api ? await nodeWorldVerifiedPublicationIdentity(api, viewer, metadata.authorId)
    : { access: "unverified" as const, label: genericAuthor };
  if (identity.access === "unverified" && "temporary" in identity && identity.temporary) onTemporaryIdentityFailure?.();
  if (metadata.groupId) {
    if (!viewer) return null;
    const group = await db.nodeFriendsGroup.findFirst({
      where: { id: metadata.groupId, ready: true },
      select: { id: true, name: true, visibility: true, closureOwnerId: true, members: { where: { userId: viewer.userId }, select: { role: true } } },
    });
    if (!group || !canReadGroupPublication(group.visibility, group.members[0]?.role ?? null, identity.access)) return null;
    return { ...metadata, author: identity.label, access: identity.access, group: { id: group.id, name: group.name, visibility: group.visibility, readOnly: Boolean(group.closureOwnerId), role: group.members[0]?.role ?? null } };
  }
  return canReadPersonalPublication(metadata.audience, identity.access) ? { ...metadata, author: identity.label, access: identity.access, group: null } : null;
}

export function authorizedPublicationScope(
  post: NonNullable<Awaited<ReturnType<typeof authorizedPublication>>>,
  viewer: PublicationViewer | null,
) {
  return {
    id: post.id, hiddenByReportId: null, removedAt: null, authorId: post.authorId, audience: post.audience, groupId: post.groupId,
    ...(post.group ? { group: {
      ready: true, visibility: post.group.visibility,
      ...(post.group.visibility === "PRIVATE" ? { members: { some: { userId: viewer?.userId ?? "00000000-0000-0000-0000-000000000000" } } } : {}),
    } } : {}),
  };
}

export async function readPersonalPublication(id: string, viewer: PublicationViewer | null, api?: URL) {
  const allowed = await authorizedPublication(id, viewer, api);
  if (!allowed) return null;
  const post = await getNodeFriendsDb()!.nodeFriendsPublication.findFirst({
    where: authorizedPublicationScope(allowed, viewer),
    select: { body: true, audience: true, createdAt: true, editedAt: true, revision: true, commentPolicy: true, publishedMedia: { where: { hiddenByReportId: null }, orderBy: { position: "asc" }, select: mediaPresentationSelection } },
  });
  return post && !(await closedProfiles([allowed.authorId])).size ? { ...post, author: allowed.author, authorId: allowed.authorId, access: allowed.access, group: allowed.group } : null;
}

export type AuthorizedPublication = NonNullable<Awaited<ReturnType<typeof authorizedPublication>>>;

// Les mutations suivent la même politique de lecture. En groupe, le verrou sur le
// groupe précède le verrou sur son post, comme pour les changements d’adhésion.
export async function lockReadablePublication(tx: Prisma.TransactionClient, post: AuthorizedPublication, viewerId: string, privateAction = false) {
  await lockClosureUsers(tx, [viewerId, post.authorId]);
  let membership: GroupRole | null | undefined;
  if (post.groupId) {
    const [group] = await tx.$queryRaw<{ visibility: GroupVisibility }[]>`
      SELECT visibility FROM nodefriends_groups WHERE id = ${post.groupId}::uuid AND ready AND (closure_owner_id IS NULL OR ${privateAction}) FOR UPDATE
    `;
    if (!group) return null;
    const member = await tx.nodeFriendsGroupMember.findUnique({
      where: { groupId_userId: { groupId: post.groupId, userId: viewerId } }, select: { role: true },
    });
    membership = member?.role ?? null;
    if (!canReadGroupPublication(group.visibility, membership, post.access)) return null;
  }
  const [existing] = await tx.$queryRaw<{ audience: PublicationAudience; commentPolicy: AuthorizedPublication["commentPolicy"]; revision: number }[]>`
    SELECT audience, comment_policy AS "commentPolicy", revision
    FROM nodefriends_publications
    WHERE id = ${post.id}::uuid AND author_id = ${post.authorId}::uuid
      AND hidden_by_report_id IS NULL AND removed_at IS NULL
      AND group_id IS NOT DISTINCT FROM ${post.groupId}::uuid
    FOR UPDATE
  `;
  if (!existing || (await closedProfiles([viewerId, post.authorId], tx)).size || membership === undefined && !canReadPersonalPublication(existing.audience, post.access)) return null;
  return { ...existing, membership };
}

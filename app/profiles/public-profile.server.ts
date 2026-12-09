import { closedProfiles, lockClosureUsers } from "../closure/repository.server";
import { getNodeFriendsDb } from "../sessions/prisma.server";
import { nodeWorldVerifiedPublicationIdentity, type PublicationViewer } from "../publications/repository.server";
import { parseOwnIdentity } from "./own-profile";
import { publicAvatarUrl, publicProfileView } from "./public-profile";

export async function syncPublicProfileFromOwn(userId: string, payload: unknown, api: URL) {
  const db = getNodeFriendsDb();
  if (!db) return;
  if (payload && typeof payload === "object" && "banned" in payload && payload.banned === true) {
    await db.nodeFriendsPublicIdentity.deleteMany({ where: { userId } });
    return;
  }
  const own = parseOwnIdentity(payload, userId, api);
  if (!own) return;
  await db.$transaction(async tx => {
    await lockClosureUsers(tx, [userId]);
    if ((await closedProfiles([userId], tx)).size || !await tx.nodeFriendsBetaInvite.findUnique({ where: { userId } })) return;
    const values = { username: own.username, avatarUrl: publicAvatarUrl(own.avatar) };
    await tx.nodeFriendsPublicIdentity.upsert({ where: { userId }, create: { userId, ...values }, update: values });
  });
}

export async function refreshPublicProfile(viewer: PublicationViewer, api: URL) {
  const response = await fetch(new URL("profiles/me", api), {
    headers: { Authorization: "Bearer " + viewer.idToken, Accept: "application/json" },
    redirect: "error", cache: "no-store", signal: AbortSignal.timeout(4_000),
  });
  if (response.ok) await syncPublicProfileFromOwn(viewer.userId, await response.json(), api);
}

export async function miniProfile(owner: string) {
  const db = getNodeFriendsDb();
  if (!db) return null;
  const [identity, details, invited, closed] = await Promise.all([
    db.nodeFriendsPublicIdentity.findUnique({ where: { userId: owner }, select: { username: true, avatarUrl: true } }),
    db.nodeFriendsProfileDetails.findUnique({ where: { userId: owner }, select: { displayName: true } }),
    db.nodeFriendsBetaInvite.findUnique({ where: { userId: owner }, select: { userId: true } }),
    closedProfiles([owner], db),
  ]);
  if (!identity || !invited || closed.size) return null;
  return publicProfileView(identity, details?.displayName);
}

export async function otherProfileAvailable(owner: string, viewer: PublicationViewer | null, api?: URL) {
  if (!viewer) return true;
  if (!api) return false;
  const relation = await nodeWorldVerifiedPublicationIdentity(api, viewer, owner);
  return relation.access === "friend" || relation.access === "other" || relation.access === "author";
}


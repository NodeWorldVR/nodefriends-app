import { closedProfiles, lockClosureUsers } from "../closure/repository.server";
import { getNodeFriendsDb } from "../sessions/prisma.server";
import { nodeWorldVerifiedPublicationIdentity, type PublicationViewer } from "../publications/repository.server";
import { parseOwnIdentity, profileCoverKey } from "./own-profile";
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

export async function profileRelationship(owner: string, viewer: PublicationViewer | null, api?: URL) {
  if (!viewer) return { access: "guest" } as const;
  if (!api) return { access: "unverified" } as const;
  return nodeWorldVerifiedPublicationIdentity(api, viewer, owner);
}

export async function otherProfileAvailable(owner: string, viewer: PublicationViewer | null, api?: URL) {
  const { access } = await profileRelationship(owner, viewer, api);
  return access === "guest" || access === "friend" || access === "other" || access === "author";
}

export async function localProfileDetails(owner: string) {
  const db = getNodeFriendsDb()!;
  const row = await db.nodeFriendsProfileDetails.findUnique({
    where: { userId: owner }, select: { bio: true, city: true, interests: true, coverKey: true },
  });
  return { bio: row?.bio ?? null, city: row?.city ?? null, interests: row?.interests ?? [],
    hasCover: Boolean(profileCoverKey(owner, row?.coverKey)) };
}
export async function localProfileCoverKey(owner: string) {
  const row = await getNodeFriendsDb()?.nodeFriendsProfileDetails.findUnique({
    where: { userId: owner }, select: { coverKey: true },
  });
  return profileCoverKey(owner, row?.coverKey);
}

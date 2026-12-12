import type { Prisma } from "../generated/prisma/client";
import { closedProfiles, lockClosureUsers } from "../closure/repository.server";
import { publishAlert } from "../notifications/repository.server";
import { miniProfile } from "../profiles/public-profile.server";
import { nodeWorldPublicationIdentity, type PublicationViewer } from "../publications/repository.server";
import { getNodeFriendsDb } from "../sessions/prisma.server";
import { nodeWorldBlocks } from "../privacy/nodeworld-blocks.server";
import { type FollowAction } from "./follows";

const accessible = (access: string) => access === "friend" || access === "other";

export async function visibleFollowProfile(viewer: PublicationViewer, api: URL, other: string) {
  if (other === viewer.userId) return null;
  const [profile, identity] = await Promise.all([
    miniProfile(other), nodeWorldPublicationIdentity(api, viewer, other),
  ]);
  return profile && accessible(identity.access) ? profile : null;
}

function pair(a: string, b: string) {
  return { OR: [{ followerId: a, followedId: b }, { followerId: b, followedId: a }] };
}

export async function clearFollowsBetween(a: string, b: string) {
  const db = getNodeFriendsDb()!;
  return db.$transaction(async tx => {
    await lockClosureUsers(tx, [a, b]);
    await tx.nodeFriendsFollow.deleteMany({ where: pair(a, b) });
  });
}

export async function reconcileBlockedFollows(viewer: PublicationViewer, api: URL) {
  const db = getNodeFriendsDb()!;
  if (!await db.nodeFriendsFollow.findFirst({ where: memberScope(viewer.userId), select: { id: true } })) return;
  const blocks = await nodeWorldBlocks(api, viewer.idToken).list().catch(() => []);
  for (const blocked of blocks) await clearFollowsBetween(viewer.userId, blocked.id);
}

export async function followStatus(viewerId: string, followedId: string) {
  const db = getNodeFriendsDb();
  return await db?.nodeFriendsFollow.findUnique({
    where: { followerId_followedId: { followerId: viewerId, followedId } },
    select: { id: true, acceptedAt: true },
  }) ?? null;
}

const memberScope = (id: string) => ({ OR: [{ followerId: id }, { followedId: id }] });

export async function followPage(viewer: PublicationViewer, api: URL, before: string | null) {
  const db = getNodeFriendsDb()!;
  await reconcileBlockedFollows(viewer, api);
  const scope = memberScope(viewer.userId);
  const cursor = before ? await db.nodeFriendsFollow.findFirst({
    where: { AND: [scope, { id: before }] }, select: { id: true, createdAt: true },
  }) : null;
  const rows = await db.nodeFriendsFollow.findMany({
    where: { AND: [scope, ...(cursor ? [{ OR: [
      { createdAt: { lt: cursor.createdAt } }, { createdAt: cursor.createdAt, id: { lt: cursor.id } },
    ] }] : [])] }, orderBy: [{ createdAt: "desc" }, { id: "desc" }], take: 31,
  });
  const result = [];
  for (let i = 0; i < Math.min(rows.length, 30); i += 8) {
    result.push(...await Promise.all(rows.slice(i, Math.min(i + 8, 30)).map(async row => {
      const own = row.followerId === viewer.userId;
      const other = own ? row.followedId : row.followerId;
      const person = await visibleFollowProfile(viewer, api, other);
      return { id: row.id, own, accepted: Boolean(row.acceptedAt), other: person ? other : null,
        label: person?.displayName ?? "Membre indisponible" };
    })));
  }
  return { rows: result, before: rows.length > 30 ? rows[29].id : null };
}

export async function mutateFollow(viewer: PublicationViewer, api: URL, operation: FollowAction, id: string) {
  const db = getNodeFriendsDb()!;
  const self = viewer.userId;
  if (operation === "request") {
    if (self === id || !await visibleFollowProfile(viewer, api, id)) return false;
    return db.$transaction(async tx => {
      await lockClosureUsers(tx, [self, id]);
      if (!await allowedPair(tx, viewer, api, id)) return false;
      const result = await tx.nodeFriendsFollow.createMany({
        data: { followerId: self, followedId: id }, skipDuplicates: true,
      });
      if (!result.count) return false;
      const row = await tx.nodeFriendsFollow.findUniqueOrThrow({ where: { followerId_followedId: { followerId: self, followedId: id } } });
      await publishAlert(tx, id, { kind: "follow_request", eventId: row.id, targetId: row.id, actorId: self });
      return true;
    }, { timeout: 15_000 });
  }
  const own = operation === "cancel" || operation === "unfollow";
  const audienceSide = own ? { followerId: self } : { followedId: self };
  const expected = operation === "unfollow" || operation === "remove" ? { not: null } : null;
  const where = { id, ...audienceSide, acceptedAt: expected };
  if (operation !== "accept") return (await db.nodeFriendsFollow.deleteMany({ where })).count === 1;
  const candidate = await db.nodeFriendsFollow.findFirst({ where, select: { followerId: true } });
  if (!candidate) return false;
  return db.$transaction(async tx => {
    await lockClosureUsers(tx, [self, candidate.followerId]);
    if (!await allowedPair(tx, viewer, api, candidate.followerId)) return false;
    if (!(await tx.nodeFriendsFollow.updateMany({ where, data: { acceptedAt: new Date() } })).count) return false;
    await publishAlert(tx, candidate.followerId, { kind: "follow_accepted", eventId: id, targetId: id, actorId: self });
    return true;
  }, { timeout: 15_000 });
}

async function allowedPair(tx: Prisma.TransactionClient, viewer: PublicationViewer, api: URL, other: string) {
  return (await tx.nodeFriendsBetaInvite.count({ where: { userId: { in: [viewer.userId, other] } } })) === 2 &&
    !(await closedProfiles([viewer.userId, other], tx)).size &&
    accessible((await nodeWorldPublicationIdentity(api, viewer, other)).access);
}

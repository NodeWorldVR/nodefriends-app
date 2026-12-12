import type { Prisma } from "../generated/prisma/client.js";
import { getNodeFriendsDb } from "../sessions/prisma.server";
import { closureDurationMs, closureState, sessionAfterClosure } from "./state";

function db() {
  const connection = getNodeFriendsDb();
  if (!connection) throw new Error("Base NodeFriends indisponible.");
  return connection;
}
type Tx = Prisma.TransactionClient;
export const readClosure = (userId: string) => db().nodeFriendsClosure.findUnique({ where: { userId } });

export async function closedProfiles(ids: string[], tx: Tx = db()) {
  if (!ids.length) return new Set<string>();
  const entries = await tx.nodeFriendsClosure.findMany({
    where: { userId: { in: [...new Set(ids)] }, cancelledAt: null }, select: { userId: true },
  });
  return new Set(entries.map(row => row.userId));
}

export async function lockClosureUsers(tx: Tx, ids: string[]) {
  for (const id of [...new Set(ids)].sort()) {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtextextended('nodefriends-closure:' || ${id}, 0))`;
  }
}
async function databaseTime(tx: Tx) {
  const [row] = await tx.$queryRaw<{ now: Date }[]>`SELECT date_trunc('milliseconds', clock_timestamp()) AS now`;
  return row.now;
}

export async function startClosure(userId: string, issuedAt: Date) {
  return db().$transaction(async tx => {
    await lockClosureUsers(tx, [userId]);
    const previous = await tx.nodeFriendsClosure.findUnique({ where: { userId } });
    if (closureState(previous, new Date()) !== "active" || !sessionAfterClosure(previous, issuedAt)) return false;
    const groups = await tx.$queryRaw<{ id: string }[]>`
      SELECT g.id FROM nodefriends_groups g
      JOIN nodefriends_group_members m ON m.group_id = g.id
      WHERE m.user_id = ${userId}::uuid AND m.role = 'OWNER'
        AND NOT EXISTS (SELECT 1 FROM nodefriends_group_members other WHERE other.group_id = g.id AND other.role = 'OWNER' AND other.user_id <> m.user_id)
      ORDER BY g.id FOR UPDATE OF g
    `;
    const now = await databaseTime(tx);
    const values = { closedAt: now, deadline: new Date(now.getTime() + closureDurationMs), cancelledAt: null };
    await tx.nodeFriendsClosure.upsert({ where: { userId }, create: { userId, ...values }, update: values });
    if (groups.length) await tx.nodeFriendsGroup.updateMany({
      where: { id: { in: groups.map(row => row.id) }, closureOwnerId: null }, data: { closureOwnerId: userId },
    });
    return true;
  });
}

export async function cancelClosure(userId: string, issuedAt: Date) {
  return db().$transaction(async tx => {
    await lockClosureUsers(tx, [userId]);
    const row = await tx.nodeFriendsClosure.findUnique({ where: { userId } });
    const now = await databaseTime(tx);
    if (!row || closureState(row, now) !== "pending" || !sessionAfterClosure(row, issuedAt)) return false;
    await tx.nodeFriendsGroup.updateMany({ where: { closureOwnerId: userId }, data: { closureOwnerId: null } });
    await tx.nodeFriendsGroupHandoff.deleteMany({ where: { ownerId: userId } });
    await tx.nodeFriendsClosure.update({ where: { userId }, data: { cancelledAt: now } });
    return true;
  });
}

export async function offerHandoff(groupId: string, ownerId: string, invitedId: string) {
  if (ownerId === invitedId) return false;
  return db().$transaction(async tx => {
    await lockClosureUsers(tx, [ownerId, invitedId]);
    await tx.$queryRaw`SELECT id FROM nodefriends_groups WHERE id = ${groupId}::uuid FOR UPDATE`;
    const g = await tx.nodeFriendsGroup.findFirst({ where: { id: groupId, ready: true, closureOwnerId: null },
      select: { members: { where: { userId: { in: [ownerId, invitedId] } }, select: { userId: true, role: true } } } });
    const closed = await closedProfiles([ownerId, invitedId], tx);
    if (closed.size || !g?.members.some(m => m.userId === ownerId && m.role === "OWNER") ||
        !g.members.some(m => m.userId === invitedId && m.role === "MEMBER")) return false;
    await tx.nodeFriendsGroupHandoff.upsert({
      where: { groupId }, create: { groupId, ownerId, invitedId }, update: { ownerId, invitedId },
    });
    return true;
  });
}

export async function respondToHandoff(groupId: string, invitedId: string, accept: boolean) {
  const initial = await db().nodeFriendsGroupHandoff.findUnique({ where: { groupId } });
  if (!initial || initial.invitedId !== invitedId) return false;
  return db().$transaction(async tx => {
    const ownerId = initial.ownerId;
    await lockClosureUsers(tx, [ownerId, invitedId]);
    await tx.$queryRaw`SELECT id FROM nodefriends_groups WHERE id = ${groupId}::uuid FOR UPDATE`;
    const offer = await tx.nodeFriendsGroupHandoff.findUnique({ where: { groupId } });
    const closure = await tx.nodeFriendsClosure.findUnique({ where: { userId: ownerId } });
    const group = await tx.nodeFriendsGroup.findFirst({ where: { id: groupId, ready: true }, select: {
      closureOwnerId: true, members: { where: { userId: { in: [ownerId, invitedId] } }, select: { userId: true, role: true } },
    } });
    const inBeta = await tx.nodeFriendsBetaInvite.findUnique({ where: { userId: invitedId } });
    if (!offer || offer.ownerId !== ownerId || offer.invitedId !== invitedId || !group || !inBeta ||
        (await closedProfiles([invitedId], tx)).size ||
        !group.members.some(m => m.userId === ownerId && m.role === "OWNER") ||
        !group.members.some(m => m.userId === invitedId && m.role === "MEMBER") ||
        (group.closureOwnerId !== null && group.closureOwnerId !== ownerId) ||
        closureState(closure, await databaseTime(tx)) === "final") return false;
    if (accept) {
      await tx.nodeFriendsGroupMember.update({ where: { groupId_userId: { groupId, userId: ownerId } }, data: { role: "MEMBER" } });
      await tx.nodeFriendsGroupMember.update({ where: { groupId_userId: { groupId, userId: invitedId } }, data: { role: "OWNER" } });
      if (group.closureOwnerId === ownerId) await tx.nodeFriendsGroup.update({ where: { id: groupId }, data: { closureOwnerId: null } });
    }
    await tx.nodeFriendsGroupHandoff.delete({ where: { groupId } });
    return true;
  });
}

export function listHandoffs(userId: string) {
  return db().$queryRaw<{ id: string; name: string }[]>`
    SELECT g.id, g.name FROM nodefriends_group_handoffs h
    JOIN nodefriends_groups g ON g.id = h.group_id AND g.ready
    JOIN nodefriends_group_members m ON m.group_id = g.id AND m.user_id = h.invited_id AND m.role = 'MEMBER'
    LEFT JOIN nodefriends_closures c ON c.user_id = h.owner_id
    WHERE h.invited_id = ${userId}::uuid
      AND (c.user_id IS NULL OR c.cancelled_at IS NOT NULL OR c.deadline > clock_timestamp())
    ORDER BY g.name, g.id
  `;
}

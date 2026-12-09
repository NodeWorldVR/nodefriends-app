import { consumeActionBudget } from "../abuse/limits.server";
import { publishAlert } from "../notifications/repository.server";
import { createHash, randomBytes, randomUUID } from "node:crypto";
import { publicationId as uuid } from "../publications/audience";
import { nodeWorldPublicationIdentity } from "../publications/repository.server";
import type { Prisma } from "../generated/prisma/client.js";
import { addGroupMember, groupDatabase, type groupSession } from "./groups.server";
import { inviteExpiresAt, inviteToken, nodeWorldProfileId } from "./invitations";

type Session = NonNullable<Awaited<ReturnType<typeof groupSession>>>;
const hash = (token: string) => createHash("sha256").update(token, "ascii").digest("hex");
const eligibleGroup = { ready: true, closureOwnerId: null, visibility: "PRIVATE" } as const;

async function lockPrivate(tx: Prisma.TransactionClient, groupId: string) {
  if (!uuid.test(groupId)) return false;
  const [group] = await tx.$queryRaw<{ id: string }[]>`
    SELECT id FROM nodefriends_groups
    WHERE id = ${groupId}::uuid AND ready AND closure_owner_id IS NULL AND visibility = 'PRIVATE' FOR UPDATE
  `;
  return Boolean(group);
}

async function isManager(tx: Prisma.TransactionClient, groupId: string, userId: string) {
  return Boolean(await tx.nodeFriendsGroupMember.findFirst({
    where: { groupId, userId, role: "OWNER", group: eligibleGroup }, select: { groupId: true },
  }));
}

export async function getManagedInvitations(groupId: string, session: Session) {
  if (!uuid.test(groupId)) return null;
  const db = groupDatabase();
  const group = await db.nodeFriendsGroup.findFirst({
    where: { id: groupId, ...eligibleGroup, members: { some: { userId: session.viewer.userId, role: "OWNER" } } },
    select: { id: true, name: true, invitations: { select: { id: true, invitedUserId: true },
      orderBy: { createdAt: "desc" } }, inviteLinks: {
      where: { expiresAt: { gt: new Date() }, consumedAt: null, revokedAt: null },
      select: { id: true, createdAt: true, expiresAt: true }, orderBy: { createdAt: "desc" },
    } },
  });
  if (!group) return null;
  const invitations = [];
  for (let i = 0; i < group.invitations.length; i += 8) {
    invitations.push(...await Promise.all(group.invitations.slice(i, i + 8).map(async item => ({
      id: item.id,
      label: (await nodeWorldPublicationIdentity(session.auth.nodeWorldApi, session.viewer, item.invitedUserId)).label,
    }))));
  }
  return { id: group.id, name: group.name, invitations, links: group.inviteLinks.map(link => ({
    id: link.id, createdAt: link.createdAt.toISOString(), expiresAt: link.expiresAt.toISOString(),
  })) };
}

export async function sendNamedInvite(groupId: string, session: Session, profileLink: unknown) {
  const target = nodeWorldProfileId(profileLink);
  const viewer = session.viewer;
  const db = groupDatabase();
  if (!target || target === viewer.userId || !uuid.test(groupId)) return false;
  if (!await isManager(db, groupId, viewer.userId) ||
      !await db.nodeFriendsBetaInvite.findUnique({ where: { userId: target }, select: { userId: true } })) return false;
  const identity = await nodeWorldPublicationIdentity(session.auth.nodeWorldApi, viewer, target);
  if (identity.access === "blocked" || identity.access === "unverified") return false;
  return db.$transaction(async tx => {
    if (!await lockPrivate(tx, groupId) || !await isManager(tx, groupId, viewer.userId)) return false;
    if (await tx.nodeFriendsGroupMember.findUnique({ where: { groupId_userId: { groupId, userId: target } } })) return false;
    const id = randomUUID();
    const inserted = await tx.nodeFriendsGroupInvitation.createMany({ data: { id, groupId, invitedUserId: target }, skipDuplicates: true });
    if (inserted.count) {
      await consumeActionBudget(tx, viewer.userId, "group_invite");
      await publishAlert(tx, target, { kind: "group_invite", eventId: id, targetId: groupId, actorId: viewer.userId });
    }
    return true;
  });
}

export async function createInviteLink(groupId: string, userId: string) {
  const token = randomBytes(32).toString("base64url");
  return groupDatabase().$transaction(async tx => {
    if (!await lockPrivate(tx, groupId) || !await isManager(tx, groupId, userId)) return null;
    await consumeActionBudget(tx, userId, "group_invite");
    const { id } = await tx.nodeFriendsGroupInviteLink.create({
      data: { groupId, tokenHash: hash(token), expiresAt: inviteExpiresAt() }, select: { id: true },
    });
    return { token, id };
  });
}

export async function revokeGroupInvite(groupId: string, userId: string, id: unknown, link: boolean) {
  if (typeof id !== "string" || !uuid.test(id)) return false;
  return groupDatabase().$transaction(async tx => {
    if (!await lockPrivate(tx, groupId) || !await isManager(tx, groupId, userId)) return false;
    const result = link ? await tx.nodeFriendsGroupInviteLink.updateMany({
      where: { id, groupId, expiresAt: { gt: new Date() }, revokedAt: null, consumedAt: null },
      data: { revokedAt: new Date() },
    }) : await tx.nodeFriendsGroupInvitation.deleteMany({ where: { id, groupId } });
    return result.count === 1;
  });
}

export async function listIncomingInvites(userId: string) {
  return groupDatabase().nodeFriendsGroupInvitation.findMany({
    where: { invitedUserId: userId, group: eligibleGroup },
    select: { id: true, group: { select: { id: true, name: true } } }, orderBy: { createdAt: "desc" },
  });
}

async function admit(tx: Prisma.TransactionClient, groupId: string, userId: string) {
  await addGroupMember(tx, groupId, userId);
  await tx.nodeFriendsGroupInvitation.deleteMany({ where: { groupId, invitedUserId: userId } });
  await tx.nodeFriendsGroupRequest.deleteMany({ where: { groupId, userId } });
}

export async function resolveIncomingInvite(userId: string, id: unknown, accept: boolean) {
  if (typeof id !== "string" || !uuid.test(id)) return null;
  return groupDatabase().$transaction(async tx => {
    const row = await tx.nodeFriendsGroupInvitation.findFirst({
      where: { id, invitedUserId: userId }, select: { groupId: true },
    });
    if (!row || !await lockPrivate(tx, row.groupId)) return null;
    const removed = await tx.nodeFriendsGroupInvitation.deleteMany({ where: { id, invitedUserId: userId, groupId: row.groupId } });
    if (!removed.count) return null;
    if (accept) await admit(tx, row.groupId, userId);
    return row.groupId;
  });
}

export async function redeemInviteLink(userId: string, input: unknown) {
  const token = inviteToken(input);
  if (!token) return null;
  return groupDatabase().$transaction(async tx => {
    const row = await tx.nodeFriendsGroupInviteLink.findUnique({
      where: { tokenHash: hash(token) }, select: { id: true, groupId: true },
    });
    if (!row || !await lockPrivate(tx, row.groupId)) return null;
    const now = new Date();
    const available = { id: row.id, groupId: row.groupId, expiresAt: { gt: now }, consumedAt: null, revokedAt: null };
    if (await tx.nodeFriendsGroupMember.findUnique({ where: { groupId_userId: { groupId: row.groupId, userId } } })) {
      return (await tx.nodeFriendsGroupInviteLink.count({ where: available })) ? row.groupId : null;
    }
    const used = await tx.nodeFriendsGroupInviteLink.updateMany({ where: available, data: { consumedAt: now } });
    if (used.count !== 1) return null;
    await admit(tx, row.groupId, userId);
    return row.groupId;
  });
}

export async function inspectInviteLink(input: unknown) {
  const token = inviteToken(input);
  if (!token) return null;
  const row = await groupDatabase().nodeFriendsGroupInviteLink.findFirst({
    where: { tokenHash: hash(token), group: eligibleGroup, expiresAt: { gt: new Date() }, consumedAt: null, revokedAt: null },
    select: { group: { select: { name: true } } },
  });
  return row?.group.name ?? null;
}

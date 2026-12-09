import { closureState } from "../closure/state";
import { closedProfiles, lockClosureUsers } from "../closure/repository.server";
import { publishAlert } from "../notifications/repository.server";
import { randomUUID } from "node:crypto";
import sharp from "sharp";
import { getNodeFriendsDb } from "../sessions/prisma.server";
import { configuredMediaStorage } from "../media/storage.server";
import { inspectPhoto } from "../media/photo.server";
import { configuredAuth, getAuthRuntime } from "../sessions/runtime.server";
import { groupCoverUrl, type GroupVisibility } from "./groups";
import { publicationId as uuid } from "../publications/audience";
import { nodeWorldPublicationIdentity } from "../publications/repository.server";
import type { Prisma } from "../generated/prisma/client.js";

export const groupHeaders = { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow" };

export function groupDatabase() {
  const db = getNodeFriendsDb();
  if (!db) throw new Response("Groupes indisponibles.", { status: 503, headers: groupHeaders });
  return db;
}

export async function groupSession(request: Request) {
  const auth = configuredAuth() && getAuthRuntime();
  const viewer = auth && await auth.readNodeWorldIdentity(request);
  return auth && viewer ? { auth, viewer } : null;
}

export async function createGroup(owner: string, fields: { name: string; description: string; visibility: GroupVisibility }, photo?: NonNullable<Awaited<ReturnType<typeof inspectPhoto>>>) {
  const db = groupDatabase();
  const id = randomUUID();
  const storage = photo && configuredMediaStorage();
  if (photo && !storage) throw new Error("Stockage non configuré.");
  const coverKey = photo ? `nodefriends/groupes/${id}/couverture.webp` : null;
  const cover = photo ? await sharp(photo.body, { limitInputPixels: 40_000_000, failOn: "warning" }).timeout({ seconds: 60 })
    .rotate().resize({ width: 1600, height: 900, fit: "inside", withoutEnlargement: true }).webp().toBuffer() : null;
  await db.nodeFriendsGroup.create({
    data: { id, ...fields, ready: !cover, coverKey, members: { create: { userId: owner, role: "OWNER" } } }, select: { id: true },
  });
  // Un groupe dont l’image n’a pas fini d’être stockée ne figure pas dans l’annuaire.
  if (cover && storage && coverKey) {
    await storage.put(coverKey, cover, "image/webp", cover.byteLength);
    await db.nodeFriendsGroup.update({ where: { id }, data: { ready: true } });
  }
  return id;
}

const baseSelect = {
  id: true, name: true, description: true, visibility: true, coverKey: true, closureOwnerId: true,
  _count: { select: { members: true } },
} as const;

export async function groupDirectory(userId: string, mine: boolean, query: string, page: number) {
  const pageSize = 24;
  const groups = await groupDatabase().nodeFriendsGroup.findMany({
    where: {
      ready: true,
      ...(mine ? { members: { some: { userId } } } : {}),
      ...(query ? { name: { contains: query, mode: "insensitive" } } : {}),
    }, select: { ...baseSelect, members: { where: { userId }, select: { role: true } } },
    orderBy: [{ name: "asc" }, { id: "asc" }],
    skip: (page - 1) * pageSize, take: pageSize + 1,
  });
  return { groups: groups.slice(0, pageSize).map(group => ({
    id: group.id, name: group.name, visibility: group.visibility, description: group.description,
    cover: groupCoverUrl(group.id, Boolean(group.coverKey)), memberCount: group._count.members, role: group.members[0]?.role ?? null,
  })), more: groups.length > pageSize };
}

export async function groupDetail(id: string, session: NonNullable<Awaited<ReturnType<typeof groupSession>>>) {
  if (!uuid.test(id)) return null;
  const userId = session.viewer.userId;
  const db = groupDatabase();
  const group = await db.nodeFriendsGroup.findFirst({
    where: { id, ready: true },
    select: { ...baseSelect, members: { where: { userId }, select: { role: true } }, requests: { where: { userId }, select: { userId: true } } },
  });
  if (!group) return null;
  const role = group.members[0]?.role ?? null;
  const requests = role === "OWNER" && !group.closureOwnerId ? await db.nodeFriendsGroupRequest.findMany({
    where: { groupId: id }, orderBy: { createdAt: "asc" }, take: 30, select: { userId: true },
  }) : [];
  const candidates = role === "OWNER" && !group.closureOwnerId ? await db.nodeFriendsGroupMember.findMany({
    where: { groupId: id, role: "MEMBER" }, orderBy: { userId: "asc" }, select: { userId: true },
  }) : [];
  const closed = await closedProfiles(candidates.map(candidate => candidate.userId), db);
  const offer = role ? await db.nodeFriendsGroupHandoff.findFirst({
    where: { groupId: id, OR: [{ ownerId: userId }, { invitedId: userId }] },
  }) : null;
  const ownerClosure = offer && await db.nodeFriendsClosure.findUnique({ where: { userId: offer.ownerId } });
  const handoff = offer && closureState(ownerClosure || null, new Date()) !== "final" ? { forMe: offer.invitedId === userId } : null;
  const handoffCandidates = [];
  const available = candidates.filter(candidate => !closed.has(candidate.userId));
  const deadline = AbortSignal.timeout(4_000);
  const bounded: typeof fetch = (input, init) => fetch(input, { ...init,
    signal: init?.signal ? AbortSignal.any([deadline, init.signal]) : deadline });
  for (let index = 0; index < available.length && !deadline.aborted; index += 8) {
    const labels = await Promise.all(available.slice(index, index + 8).map(async candidate => ({
      candidate, person: await nodeWorldPublicationIdentity(session.auth.nodeWorldApi, session.viewer, candidate.userId, bounded),
    })));
    for (const { candidate, person } of labels) {
      if (person.access === "friend" || person.access === "other") handoffCandidates.push({ id: candidate.userId, label: person.label });
    }
  }
  return {
    readOnly: Boolean(group.closureOwnerId), handoff, handoffCandidates,
    id: group.id, name: group.name, description: group.description, visibility: group.visibility,
    cover: groupCoverUrl(group.id, Boolean(group.coverKey)), memberCount: group._count.members,
    role, requested: group.requests.length > 0,
    requests: await Promise.all(requests.map(async ({ userId }) => ({
      userId, label: (await nodeWorldPublicationIdentity(session.auth.nodeWorldApi, session.viewer, userId)).label,
    }))),
  };
}

export async function groupCoverKey(id: string) {
  if (!uuid.test(id)) return null;
  return (await groupDatabase().nodeFriendsGroup.findFirst({ where: { id, ready: true }, select: { coverKey: true } }))?.coverKey ?? null;
}

type MembershipIntent = "join" | "leave" | "cancel" | "approve" | "reject";
export function membershipIntent(value: unknown): MembershipIntent | null {
  return value === "join" || value === "leave" || value === "cancel" || value === "approve" || value === "reject" ? value : null;
}

export async function addGroupMember(tx: Prisma.TransactionClient, groupId: string, userId: string) {
  await tx.nodeFriendsGroupMember.upsert({
    where: { groupId_userId: { groupId, userId } }, create: { groupId, userId }, update: {},
  });
}

export async function changeMembership(id: string, actor: string, intent: MembershipIntent, target: string | null) {
  if (!uuid.test(id)) return false;
  return groupDatabase().$transaction(async tx => {
    await lockClosureUsers(tx, [actor]);
    if ((await closedProfiles([actor], tx)).size) return false;
    const [group] = await tx.$queryRaw<{ visibility: GroupVisibility }[]>`
      SELECT visibility FROM nodefriends_groups WHERE id = ${id}::uuid AND ready AND closure_owner_id IS NULL FOR UPDATE
    `;
    if (!group) return false;
    const where = { groupId_userId: { groupId: id, userId: actor } };
    const member = await tx.nodeFriendsGroupMember.findUnique({ where });
    if (intent === "join") {
      if (member) return true;
      if (group.visibility === "OPEN") await addGroupMember(tx, id, actor);
      else await tx.nodeFriendsGroupRequest.upsert({ where, create: { groupId: id, userId: actor }, update: {} });
      return true;
    }
    if (intent === "leave") {
      if (member?.role === "OWNER") return false;
      await tx.nodeFriendsGroupMember.deleteMany({ where: { groupId: id, userId: actor } });
      return true;
    }
    if (intent === "cancel") {
      await tx.nodeFriendsGroupRequest.deleteMany({ where: { groupId: id, userId: actor } });
      return true;
    }
    if (member?.role !== "OWNER" || group.visibility !== "PRIVATE" || !target || !uuid.test(target)) return false;
    const removed = await tx.nodeFriendsGroupRequest.deleteMany({ where: { groupId: id, userId: target } });
    if (!removed.count) return false;
    if (intent === "approve") {
      await addGroupMember(tx, id, target);
      await tx.nodeFriendsGroupInvitation.deleteMany({ where: { groupId: id, invitedUserId: target } });
    }
    await publishAlert(tx, target, { kind: intent === "approve" ? "group_approved" : "group_rejected",
      eventId: randomUUID(), targetId: id });
    return true;
  });
}

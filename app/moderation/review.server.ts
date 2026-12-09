import type { Prisma } from "../generated/prisma/client";
import { messengerSession } from "../messages/messenger.server";
import { publicationId as uuid } from "../publications/audience";
import { getNodeFriendsDb } from "../sessions/prisma.server";
import { platformModerationRole } from "./roles.server";
import { openReportData } from "./reports.server";
import { groupContentReportKinds, urgentReportReasons } from "./review";

const pageSize = 25;
const groupFilters = {
  closedAt: null, transferredAt: null,
  targetKind: { in: [...groupContentReportKinds] },
  reason: { notIn: [...urgentReportReasons] },
} satisfies Prisma.NodeFriendsReportWhereInput;

export const groupReviewFilter = (groupId: string): Prisma.NodeFriendsReportWhereInput => ({ groupId, ...groupFilters });
export const platformReviewFilter = (): Prisma.NodeFriendsReportWhereInput => ({
  closedAt: null,
  OR: [
    { groupId: null },
    { transferredAt: { not: null } },
    { targetKind: { notIn: [...groupContentReportKinds] } },
    { reason: { in: [...urgentReportReasons] } },
  ],
});

export async function reviewAccess(request: Request, groupId: string | undefined) {
  const session = await messengerSession(request);
  const db = getNodeFriendsDb();
  if (!session || !db) return null;
  const { viewer, auth } = session;
  if (groupId === undefined) {
    if (!await platformModerationRole(db, auth.nodeWorldApi, viewer)) return null;
    return { session, db, group: null, filter: platformReviewFilter() };
  }
  if (!uuid.test(groupId)) return null;
  const group = await db.nodeFriendsGroup.findFirst({
    where: { id: groupId, ready: true, members: { some: { userId: viewer.userId, role: "OWNER" } } },
    select: { id: true, name: true },
  });
  return group ? { session, db, group, filter: groupReviewFilter(group.id) } : null;
}

type ReviewAccess = NonNullable<Awaited<ReturnType<typeof reviewAccess>>>;

const summary = { id: true, targetKind: true, reason: true, createdAt: true, transferredAt: true } as const;

export async function reviewPage(access: ReviewAccess, before: string | null, caseId: string | null) {
  return access.db.$transaction(async tx => {
    // Réévaluer le propriétaire dans le même instantané que les dossiers, pas seulement la navigation.
    if (access.group && !await tx.nodeFriendsGroup.findFirst({
      where: { id: access.group.id, ready: true, members: { some: { userId: access.session.viewer.userId, role: "OWNER" } } },
      select: { id: true },
    })) return null;
    const cursor = before && uuid.test(before) ? await tx.nodeFriendsReport.findFirst({
      where: { ...access.filter, id: before }, select: { createdAt: true, id: true },
    }) : null;
    const rows = await tx.nodeFriendsReport.findMany({
      where: { AND: [access.filter, ...(cursor ? [{ OR: [
        { createdAt: { lt: cursor.createdAt } },
        { createdAt: cursor.createdAt, id: { lt: cursor.id } },
      ] }] : [])] },
      select: summary, orderBy: [{ createdAt: "desc" }, { id: "desc" }], take: pageSize + 1,
    });
    let selected = null;
    if (caseId) {
      if (!uuid.test(caseId)) return null;
      const row = await tx.nodeFriendsReport.findFirst({
        where: { ...access.filter, id: caseId },
        select: { ...summary, targetId: true, publicationId: true, groupId: true, mediaPosition: true, privateData: true },
      });
      if (!row) return null;
      const { privateData, ...safe } = row;
      const proof = privateData ? openReportData(row.id, privateData) : null;
      selected = { ...safe, details: proof?.details ?? "", messages: !access.group && row.targetKind === "message" ? proof?.messages ?? [] : [] };
    }
    const items = rows.slice(0, pageSize);
    return { items, selected, before: rows.length > pageSize ? items[items.length - 1].id : null };
  }, { isolationLevel: "RepeatableRead" });
}

export async function transferGroupReport(access: ReviewAccess, id: string) {
  if (!access.group || !uuid.test(id)) return false;
  const groupId = access.group.id;
  const actor = access.session.viewer.userId;
  return access.db.$transaction(async tx => {
    const [group] = await tx.$queryRaw<{ id: string }[]>`
      SELECT id FROM nodefriends_groups WHERE id = ${groupId}::uuid AND ready FOR UPDATE
    `;
    if (!group || !await tx.nodeFriendsGroupMember.findFirst({
      where: { groupId, userId: actor, role: "OWNER" }, select: { userId: true },
    })) return false;
    const result = await tx.nodeFriendsReport.updateMany({
      where: { id, ...groupReviewFilter(groupId) },
      data: { transferredAt: new Date(), transferredBy: actor },
    });
    return result.count === 1;
  });
}

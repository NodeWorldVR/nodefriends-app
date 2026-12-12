import { archiveModerationAction } from "./audit.server";
import { publishAlert } from "../notifications/repository.server";
import { appealDeadline } from "./appeals";
import type { Prisma } from "../generated/prisma/client";
import { messengerSession } from "../messages/messenger.server";
import { publicationId as uuid } from "../publications/audience";
import { getNodeFriendsDb } from "../sessions/prisma.server";
import { platformModerationRole } from "./roles.server";
import type { DecisionInput } from "./decisions";
import { openReportData } from "./reports.server";
import { evidenceRetentionMs } from "./reports";
import { groupContentReportKinds, urgentReportReasons } from "./review";

const pageSize = 25;
const groupFilters = {
  transferredAt: null,
  targetKind: { in: [...groupContentReportKinds] },
  reason: { notIn: [...urgentReportReasons] },
} satisfies Prisma.NodeFriendsReportWhereInput;

export const groupReviewFilter = (groupId: string): Prisma.NodeFriendsReportWhereInput => ({ groupId, ...groupFilters });
export const platformReviewFilter = (): Prisma.NodeFriendsReportWhereInput => ({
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
    const role = await platformModerationRole(db, auth.nodeWorldApi, viewer);
    if (!role) return null;
    return { session, db, group: null, role, filter: platformReviewFilter() };
  }
  if (!uuid.test(groupId)) return null;
  const group = await db.nodeFriendsGroup.findFirst({
    where: { id: groupId, ready: true, members: { some: { userId: viewer.userId, role: "OWNER" } } },
    select: { id: true, name: true },
  });
  return group ? { session, db, group, role: null, filter: groupReviewFilter(group.id) } : null;
}

export type ReviewAccess = NonNullable<Awaited<ReturnType<typeof reviewAccess>>>;

const summary = { id: true, targetKind: true, reason: true, createdAt: true, transferredAt: true } as const;

export async function reviewPage(access: ReviewAccess, before: string | null, caseId: string | null, processed = false, appeals = false) {
  return access.db.$transaction(async tx => {
    // Réévaluer le propriétaire dans le même instantané que les dossiers, pas seulement la navigation.
    if (access.group && !await tx.nodeFriendsGroup.findFirst({
      where: { id: access.group.id, ready: true, members: { some: { userId: access.session.viewer.userId, role: "OWNER" } } },
      select: { id: true },
    })) return null;
    if (appeals && access.group) return null;
    const detailScope = appeals ? { appealRequestedAt: { not: null } } : access.filter;
    const queue = appeals ? { appealRequestedAt: { not: null }, appealResolvedAt: null } :
      { ...access.filter, ...(processed ? { decidedAt: { not: null } } : { decidedAt: null, closedAt: null }) };

    const cursor = before && uuid.test(before) ? await tx.nodeFriendsReport.findFirst({
      where: { ...queue, id: before }, select: { createdAt: true, id: true },
    }) : null;
    const rows = await tx.nodeFriendsReport.findMany({
      where: { AND: [queue, ...(cursor ? [{ OR: [
        { createdAt: { lt: cursor.createdAt } },
        { createdAt: cursor.createdAt, id: { lt: cursor.id } },
      ] }] : [])] },
      select: summary, orderBy: [{ createdAt: "desc" }, { id: "desc" }], take: pageSize + 1,
    });
    let selected = null;
    if (caseId) {
      if (!uuid.test(caseId)) return null;
      const row = await tx.nodeFriendsReport.findFirst({
        where: { ...detailScope, id: caseId },
        select: { ...summary, targetId: true, publicationId: true, groupId: true, mediaPosition: true, targetMediaId: true, privateData: true, decision: true, decisionReason: true,
          suspendedUntil: true, liftedAt: true, decidedAt: true, liftReason: true, closedAt: true,
          appealOutcome: true, appealReason: true, appealRequestedAt: true, appealResolvedAt: true, appealBody: true,
          decidedBy: true, subjectId: true },
      });
      if (!row) return null;
      const { privateData, appealBody, appealReason, appealOutcome, appealRequestedAt, appealResolvedAt, decidedBy, subjectId, targetMediaId: _targetMediaId, ...safe } = row;
      const finalClosure = row.closedAt ?? (!appealRequestedAt && row.decidedAt &&
        (row.decision === "hide" || row.decision === "suspend") ? appealDeadline(row.decidedAt) : null);
      const proof = privateData && !(row.targetKind === "message" && finalClosure && Date.now() >= finalClosure.getTime() + evidenceRetentionMs)
        ? openReportData(row.id, privateData) : null;
      const target = await decisionTarget(tx, row, proof?.messages[0]?.senderId);
      const canReadAppeal = appeals && decidedBy !== access.session.viewer.userId && subjectId !== access.session.viewer.userId;
      selected = { ...safe, details: proof?.details ?? "",
        appealBody: canReadAppeal ? appealBody : null, appealReason: appeals ? appealReason : null,
        appealOutcome: appeals ? appealOutcome : null, appealRequestedAt: appeals ? appealRequestedAt : null,
        canResolveAppeal: canReadAppeal && !appealResolvedAt,
        canHide: Boolean(target?.publicationId && row.targetKind !== "profile"),
        canSuspend: !access.group && Boolean(target?.subject && target.subject !== access.session.viewer.userId),
        messages: !access.group && row.targetKind === "message"
          ? (proof?.messages ?? []).map(({ senderId: _, ...message }) => message) : [] };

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
    const now = new Date();
    const result = await tx.nodeFriendsReport.updateMany({
      where: { id, ...groupReviewFilter(groupId), decidedAt: null, closedAt: null },
      data: { transferredAt: now, transferredBy: actor },
    });
    if (result.count !== 1) return false;
    const source = await tx.nodeFriendsReport.findUniqueOrThrow({ where: { id } });
    await archiveModerationAction(tx, source, actor, "transfer", now);
    return true;
  });
}

type CaseTarget = {
  targetKind: string; targetId: string; publicationId: string | null; mediaPosition: number | null; targetMediaId: string | null; groupId: string | null;
};

async function decisionTarget(tx: Prisma.TransactionClient, report: CaseTarget, senderId?: string) {
  if (report.targetKind === "profile") return { subject: report.targetId, publicationId: null };
  if (report.targetKind === "message") return senderId && uuid.test(senderId) ? { subject: senderId, publicationId: null } : null;
  if (!report.publicationId || !["publication", "media", "comment"].includes(report.targetKind)) return null;
  const post = await tx.nodeFriendsPublication.findFirst({
    where: { id: report.publicationId, groupId: report.groupId, hiddenByReportId: null },
    select: { id: true, authorId: true },
  });
  if (!post) return null;
  if (report.targetKind === "comment") {
    const comment = await tx.nodeFriendsPublicationComment.findFirst({
      where: { id: report.targetId, publicationId: post.id, deletedAt: null, hiddenByReportId: null },
      select: { authorId: true },
    });
    return comment ? { subject: comment.authorId, publicationId: post.id } : null;
  }
  if (report.targetId !== post.id) return null;
  if (report.targetKind === "media") {
    const item = report.targetMediaId && await tx.nodeFriendsPublishedMedia.findFirst({
      where: { publicationId: post.id, mediaId: report.targetMediaId!, hiddenByReportId: null }, select: { position: true },
    });
    if (!item) return null;
  }
  return { subject: post.authorId, publicationId: post.id };
}

class StaleDecision extends Error {}

export async function applyReportDecision(access: ReviewAccess, id: string, input: DecisionInput, now = new Date()) {
  if (!uuid.test(id)) return false;
  const actor = access.session.viewer.userId;
  return access.db.$transaction(async tx => {
    if (access.group) {
      if (input.kind === "suspend" || input.kind === "lift") return false;
      const groupId = access.group.id;
      const [group] = await tx.$queryRaw<{ id: string }[]>`
        SELECT id FROM nodefriends_groups WHERE id = ${groupId}::uuid AND ready FOR UPDATE
      `;
      if (!group || !await tx.nodeFriendsGroupMember.findFirst({
        where: { groupId, userId: actor, role: "OWNER" }, select: { userId: true },
      })) return false;
    } else if (access.role === "nodefriends-moderator" && !await tx.nodeFriendsModerator.findUnique({
      where: { userId: actor }, select: { userId: true },
    })) return false;
    if (input.kind === "lift") {
      const lifted = await tx.nodeFriendsReport.updateMany({
        where: { id, decision: "suspend", liftedAt: null,
          AND: [access.filter, { OR: [{ suspendedUntil: null }, { suspendedUntil: { gt: now } }] }] },
        data: { liftedAt: now, liftedBy: actor, liftReason: input.reason },
      });
      if (lifted.count !== 1) return false;
      const report = await tx.nodeFriendsReport.findUniqueOrThrow({ where: { id } });
      await publishAlert(tx, report.subjectId, { kind: "moderation_lift", eventId: id, targetId: id });
      await archiveModerationAction(tx, report, actor, "lift", now, input.reason);
      return true;
    }
    const report = await tx.nodeFriendsReport.findFirst({
      where: { ...access.filter, id, decidedAt: null, closedAt: null },
    });
    if (!report) return false;
    const evidence = input.kind === "suspend" && report.targetKind === "message" && report.privateData
      ? openReportData(report.id, report.privateData)?.messages[0] : null;
    const target = input.kind === "dismiss" ? null : await decisionTarget(tx, report, evidence?.senderId);
    if (input.kind !== "dismiss" && !target) return false;
    if (input.kind === "hide" && !target?.publicationId) return false;
    if (input.kind === "suspend" && (!target?.subject || target.subject === actor || input.until && input.until <= now)) return false;
    const saved = await tx.nodeFriendsReport.updateMany({
      where: { ...access.filter, id, decidedAt: null, closedAt: null },
      data: { decision: input.kind, decidedAt: now, decidedBy: actor, decisionReason: input.reason,
        subjectId: target?.subject, suspendedUntil: input.until, ...(input.kind === "dismiss" ? { closedAt: now } : {}) },
    });
    if (saved.count !== 1) return false;
    await publishAlert(tx, target?.subject, { kind: "moderation_decision", eventId: id, targetId: id });
    await publishAlert(tx, report.reporterId, { kind: "report_resolved", eventId: id, targetId: id });
    if (input.kind === "hide") {
      const postId = target!.publicationId!;
      const [postLock] = await tx.$queryRaw<{ id: string }[]>`
        SELECT id FROM nodefriends_publications WHERE id = ${postId}::uuid
          AND group_id IS NOT DISTINCT FROM ${report.groupId}::uuid AND hidden_by_report_id IS NULL
        FOR UPDATE
      `;
      if (!postLock) throw new StaleDecision();
      if (report.targetKind === "publication") {
        await tx.nodeFriendsPublication.update({ where: { id: postId }, data: { hiddenByReportId: id } });
      }
      if (report.targetKind === "media") {
        const hidden = await tx.nodeFriendsPublishedMedia.updateMany({
          where: { publicationId: postId, mediaId: report.targetMediaId!, hiddenByReportId: null },
          data: { hiddenByReportId: id },
        });
        if (hidden.count !== 1) throw new StaleDecision();
      }
      if (report.targetKind === "comment") {
        const hidden = await tx.nodeFriendsPublicationComment.updateMany({
          where: { publicationId: postId, id: report.targetId, deletedAt: null, hiddenByReportId: null },
          data: { hiddenByReportId: id },
        });
        if (hidden.count !== 1) throw new StaleDecision();
      }
    }
    await archiveModerationAction(tx, report, actor, input.kind, now, input.reason);
    return true;
  }).catch((error: unknown) => {
    if (error instanceof StaleDecision) return false;
    throw error;
  });
}

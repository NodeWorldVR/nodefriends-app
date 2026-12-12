import { archiveModerationAction } from "./audit.server";
import { publishAlert } from "../notifications/repository.server";
import type { PrismaClient } from "../generated/prisma/client";
import { publicationId as uuid } from "../publications/audience";
import { purgeExpiredMessengerEvidence } from "./reports.server";
import { appealDeadline, appealWindowMs, eligibleAppeal } from "./appeals";
import type { ReviewAccess } from "./review.server";

export async function accountModeration(db: PrismaClient, subjectId: string, before: string | null, now = new Date()) {
  const pageSize = 25;
  const scope = { subjectId, decision: { in: ["hide", "suspend"] } };
  const cursor = before && uuid.test(before) ? await db.nodeFriendsReport.findFirst({
    where: { ...scope, id: before }, select: { id: true, decidedAt: true },
  }) : null;
  const rows = await db.nodeFriendsReport.findMany({
    where: { AND: [scope, { decidedAt: { not: null } }, ...(cursor?.decidedAt ? [{ OR: [
      { decidedAt: { lt: cursor.decidedAt } }, { decidedAt: cursor.decidedAt, id: { lt: cursor.id } },
    ] }] : [])] },
    select: { id: true, decision: true, decisionReason: true, decidedAt: true, targetKind: true,
      liftedAt: true, suspendedUntil: true, appealRequestedAt: true, appealResolvedAt: true,
      appealOutcome: true, appealReason: true, closedAt: true },
    orderBy: [{ decidedAt: "desc" }, { id: "desc" }],
    take: pageSize + 1,
  });
  const items = rows.slice(0, pageSize).map(({ closedAt, ...row }) => ({
    ...row, deadline: appealDeadline(row.decidedAt!),
    canAppeal: eligibleAppeal(row.decidedAt!, Boolean(row.appealRequestedAt), Boolean(closedAt), now),
  }));
  return { items, before: rows.length > pageSize ? items[items.length - 1].id : null };
}

export async function submitAppeal(db: PrismaClient, subjectId: string, id: string, text: string, now = new Date()) {
  if (!uuid.test(id)) return false;
  const r = await db.nodeFriendsReport.updateMany({
    where: { id, subjectId, decision: { in: ["hide", "suspend"] }, appealRequestedAt: null, closedAt: null,
      decidedAt: { gt: new Date(now.getTime() - appealWindowMs) } },
    data: { appealRequestedAt: now, appealBody: text },
  });
  return r.count === 1;
}

export async function resolveAppeal(access: ReviewAccess, id: string, outcome: "maintain" | "reverse", reason: string, now = new Date()) {
  if (access.group || !uuid.test(id)) return false;
  const reviewer = access.session.viewer.userId;
  return access.db.$transaction(async tx => {
    if (access.role === "nodefriends-moderator" && !await tx.nodeFriendsModerator.findUnique({
      where: { userId: reviewer }, select: { userId: true },
    })) return false;
    const where = {
      id, decision: { in: ["hide", "suspend"] }, appealRequestedAt: { not: null },
      appealResolvedAt: null, decidedBy: { not: reviewer }, subjectId: { not: reviewer }, closedAt: null,
    } as const;
    const report = await tx.nodeFriendsReport.findFirst({ where: { ...where, decision: { in: [...where.decision.in] } } });
    if (!report) return false;
    const resolved = await tx.nodeFriendsReport.updateMany({
      where: { ...where, decision: { in: [...where.decision.in] } },
      data: { appealResolvedAt: now, appealResolvedBy: reviewer, appealOutcome: outcome, appealReason: reason, closedAt: now,
        ...(outcome === "reverse" && report.decision === "suspend" && !report.liftedAt
          ? { liftedAt: now, liftedBy: reviewer, liftReason: reason } : {}) },
    });
    if (resolved.count !== 1) return false;
    await publishAlert(tx, report.subjectId, { kind: "moderation_appeal", eventId: id, targetId: id });
    await archiveModerationAction(tx, report, reviewer, outcome, now, reason);
    if (outcome !== "reverse" || report.decision !== "hide" || !report.publicationId) return true;
    const publicationId = report.publicationId;
    // Rétablir seulement le masquage de cette décision : aucune audience ni appartenance n’est modifiée.
    if (report.targetKind === "publication") {
      await tx.nodeFriendsPublication.updateMany({
        where: { id: publicationId, hiddenByReportId: id }, data: { hiddenByReportId: null },
      });
    } else if (report.targetKind === "media" && report.targetMediaId) {
      await tx.nodeFriendsPublishedMedia.updateMany({
        where: { publicationId, mediaId: report.targetMediaId, hiddenByReportId: id }, data: { hiddenByReportId: null },
      });
    } else if (report.targetKind === "comment") {
      await tx.nodeFriendsPublicationComment.updateMany({
        where: { publicationId, id: report.targetId, hiddenByReportId: id, deletedAt: null }, data: { hiddenByReportId: null },
      });
    }
    return true;
  });
}

export async function runModerationMaintenance(db: PrismaClient, now = new Date()) {
  const cutoff = new Date(now.getTime() - appealWindowMs);
  // En cas d’arrêt du serveur, dater la clôture à l’échéance réelle et non au redémarrage.
  const closed = await db.$executeRaw`
    UPDATE nodefriends_reports
    SET closed_at = to_timestamp(extract(epoch FROM decided_at) + 2592000)
    WHERE decision IN ('hide','suspend') AND decided_at <= ${cutoff}
      AND appeal_requested_at IS NULL AND closed_at IS NULL
  `;
  return { closed, purged: await purgeExpiredMessengerEvidence(now, db) };
}

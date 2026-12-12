import { randomUUID } from "node:crypto";
import type { Prisma, PrismaClient } from "../generated/prisma/client";
import { publicationId as uuid } from "../publications/audience";
import { appealDeadline } from "./appeals";
import { moderationAuditExpiry, type ModerationAuditAction } from "./audit";
import { openReportData, sealReport } from "./reports.server";
import { evidenceRetentionMs } from "./reports";

type Source = {
  id: string; targetKind: string; reason: string; privateData: string | null;
  closedAt: Date | null; appealRequestedAt: Date | null; decidedAt: Date | null; decision: string | null;
};

const binding = (id: string) => "moderation-audit:" + id;

export async function archiveModerationAction(tx: Prisma.TransactionClient, source: Source, actorId: string,
  action: ModerationAuditAction, occurredAt: Date, moderationReason?: string) {
  const id = randomUUID();
  const closed = source.closedAt ?? (!source.appealRequestedAt && source.decidedAt &&
    (source.decision === "hide" || source.decision === "suspend") ? appealDeadline(source.decidedAt) : null);
  const expired = source.targetKind === "message" && closed && occurredAt.getTime() >= closed.getTime() + evidenceRetentionMs;
  // Copier les pièces déjà jointes et encore lisibles, jamais la conversation ou la cible courante.
  const proof = source.privateData && !expired ? openReportData(source.id, source.privateData) : null;
  await tx.nodeFriendsModerationAudit.create({ data: {
    id, reportId: source.id, actorId, action, targetKind: source.targetKind, reasonCode: source.reason,
    occurredAt, expiresAt: moderationAuditExpiry(occurredAt),
    encryptedEvidence: proof || moderationReason ? sealReport(binding(id), {
      details: proof?.details ?? "", moderationReason, messages: proof && source.targetKind === "message"
        ? proof.messages.map(({ author, body, createdAt }) => ({ author, body, createdAt })) : [],
    }) : null,
  } });
}

const pageSize = 25;
const summary = { id: true, reportId: true, actorId: true, targetKind: true, reasonCode: true, action: true, occurredAt: true } as const;

export async function readModerationAudit(db: PrismaClient, before: string | null, entry: string | null, now = new Date()) {
  const scope = { expiresAt: { gt: now } };
  if ((entry && !uuid.test(entry)) || (before && !uuid.test(before))) return null;
  const [detail, cursor] = await Promise.all([
    entry ? db.nodeFriendsModerationAudit.findFirst({ where: { ...scope, id: entry }, select: { ...summary, encryptedEvidence: true } }) : null,
    before ? db.nodeFriendsModerationAudit.findFirst({ where: { ...scope, id: before }, select: { id: true, occurredAt: true } }) : null,
  ]);
  if ((entry && !detail) || (before && !cursor)) return null;
  const rows = await db.nodeFriendsModerationAudit.findMany({
    where: { ...scope, ...(cursor ? { OR: [
      { occurredAt: { lt: cursor.occurredAt } }, { occurredAt: cursor.occurredAt, id: { lt: cursor.id } },
    ] } : {}) },
    orderBy: [{ occurredAt: "desc" }, { id: "desc" }], take: pageSize + 1, select: summary,
  });
  const items = rows.slice(0, pageSize);
  const proof = detail?.encryptedEvidence ? openReportData(binding(detail.id), detail.encryptedEvidence) : null;
  return { items, before: rows.length > pageSize ? items[items.length - 1].id : null,
    proof: proof ? { details: proof.details, moderationReason: proof.moderationReason, messages: proof.messages.map(({ author, body, createdAt }) => ({ author, body, createdAt })) } : null,
  };
}

export function pruneModerationAudit(db: PrismaClient, now = new Date()) {
  return db.nodeFriendsModerationAudit.deleteMany({ where: { expiresAt: { lte: now } } });
}

import { canReadCommentCap } from "../publications/lifecycle";
import { closedProfiles } from "../closure/repository.server";
import { createCipheriv, createDecipheriv, createHmac, randomBytes, randomUUID, timingSafeEqual } from "node:crypto";
import { messengerApi, MessengerFailure, messengerSession } from "../messages/messenger.server";
import { mediaLabels } from "../publications/media";
import { authorizedPublication, lockReadablePublication, nodeWorldPublicationIdentity } from "../publications/repository.server";
import { readSessionKey } from "../sessions/cipher.server";
import { getNodeFriendsDb } from "../sessions/prisma.server";
import { evidenceRetentionMs, type ReportTarget } from "./reports";

export type ReportSession = NonNullable<Awaited<ReturnType<typeof messengerSession>>>;
type DraftInput = { submissionId: string; reason: string; details: string; context: string[] };
export type EvidenceMessage = { id: string; author: string; body: string; createdAt: string; senderId?: string };
export const reportHeaders = { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow", "Referrer-Policy": "no-referrer" };

function key(purpose: string) {
  return createHmac("sha256", readSessionKey(process.env.NODEFRIENDS_SESSION_KEY)).update("nodefriends-report-v1:" + purpose).digest();
}

export function sealReport(reportId: string, value: unknown) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key("storage"), iv);
  cipher.setAAD(Buffer.from(reportId));
  const body = Buffer.concat([cipher.update(JSON.stringify(value), "utf8"), cipher.final()]);
  return ["v1", iv.toString("base64url"), cipher.getAuthTag().toString("base64url"), body.toString("base64url")].join(".");
}

// Accès exclusivement depuis la revue après relecture de ses habilitations.
export function openReportData(reportId: string, value: string): { details: string; messages: EvidenceMessage[]; moderationReason?: string } | null {
  try {
    const [version, iv, tag, body, extra] = value.split(".");
    const nonce = Buffer.from(iv, "base64url");
    const auth = Buffer.from(tag, "base64url");
    if (version !== "v1" || extra !== undefined || nonce.length !== 12 || auth.length !== 16 || !body) return null;
    const decipher = createDecipheriv("aes-256-gcm", key("storage"), nonce);
    decipher.setAAD(Buffer.from(reportId));
    decipher.setAuthTag(auth);
    return JSON.parse(Buffer.concat([decipher.update(Buffer.from(body, "base64url")), decipher.final()]).toString("utf8"));
  } catch { return null; }
}

export function previewSignature(actor: string, target: ReportTarget, draft: DraftInput, evidence: EvidenceMessage[], sessionBinding: string) {
  return createHmac("sha256", key("preview")).update(JSON.stringify([actor, target, draft, evidence, sessionBinding])).digest("base64url");
}

export function matchesPreview(actual: unknown, expected: string) {
  return typeof actual === "string" && /^[A-Za-z0-9_-]{43}$/.test(actual) &&
    timingSafeEqual(Buffer.from(actual), Buffer.from(expected));
}

export async function resolveReportTarget(session: ReportSession, target: ReportTarget) {
  const db = getNodeFriendsDb();
  if (!db) return null;
  const { viewer, auth } = session;
  const basic = {
    publication: null as Awaited<ReturnType<typeof authorizedPublication>>,
    groupId: null as string | null, targetMediaId: null as string | null, label: "", back: "/fil",
    messages: [] as EvidenceMessage[],
  };
  if (target.kind === "message") {
    if (!target.peer || target.peer === viewer.userId) return null;
    const client = messengerApi(auth.nodeWorldApi, viewer.idToken);
    const history = await client.history(viewer.userId, target.peer, target.before).catch((error: unknown) => {
      if (error instanceof MessengerFailure && [401, 403, 404].includes(error.status)) return null;
      throw error;
    });
    if (!history?.thread || !history.messages.some(m => m.id === target.id)) return null;
    return { ...basic, back: "/messages?avec=" + target.peer + (target.before ? "&avant=" + target.before : ""),
      messages: history.messages.map(m => ({ id: m.id, author: m.sender.username, senderId: m.sender.id, body: m.body, createdAt: m.createdAt })) };
  }
  if (target.kind === "profile") {
    const identity = await nodeWorldPublicationIdentity(auth.nodeWorldApi, viewer, target.id);
    return identity.access === "friend" || identity.access === "other"
      ? { ...basic, label: identity.label, back: "/amis" } : null;
  }
  if (target.kind === "group") {
    const group = await db.nodeFriendsGroup.findFirst({ where: { id: target.id, ready: true }, select: { name: true, id: true } });
    return group ? { ...basic, groupId: group.id, label: group.name, back: "/groupes/" + group.id } : null;
  }
  const publication = await authorizedPublication(target.post ?? target.id, viewer, auth.nodeWorldApi);
  if (!publication || target.kind === "media" && target.revision !== undefined && target.revision !== publication.revision) return null;
  const back = "/publications/" + publication.id;
  let label = publication.author;
  let targetMediaId: string | null = null;
  if (target.kind === "comment") {
    const comment = await db.nodeFriendsPublicationComment.findFirst({
      where: { id: target.id, publicationId: publication.id, deletedAt: null, hiddenByReportId: null },
      select: { id: true, authorId: true, audienceCap: true },
    });
    if (!comment || !canReadCommentCap(comment.audienceCap, publication.access) || (await closedProfiles([comment.authorId], db)).size) return null;
    label = "";
  }
  if (target.kind === "media") {
    const media = await db.nodeFriendsPublishedMedia.findFirst({
      where: { publicationId: publication.id, position: target.position!, hiddenByReportId: null }, select: { kind: true, mediaId: true },
    });
    if (!media) return null;
    label = mediaLabels[media.kind] + " " + target.position;
    targetMediaId = media.mediaId;
  }
  return { ...basic, publication, groupId: publication.groupId, targetMediaId, label, back };
}

export function selectedEvidence(target: ReportTarget, context: string[], messages: EvidenceMessage[]) {
  if (target.kind !== "message") return [];
  const ids = [target.id, ...context];
  const found = ids.map(id => messages.find(m => m.id === id));
  return found.every(m => m !== undefined) ? found : null;
}

type ResolvedTarget = NonNullable<Awaited<ReturnType<typeof resolveReportTarget>>>;
export async function submitReport(session: ReportSession, target: ReportTarget, resolved: ResolvedTarget, input: DraftInput, evidence: EvidenceMessage[]) {
  const db = getNodeFriendsDb();
  if (!db) return false;
  const reporterId = session.viewer.userId;
  return db.$transaction(async tx => {
    const previous = await tx.nodeFriendsReport.findUnique({
      where: { reporterId_submissionId: { reporterId, submissionId: input.submissionId } },
      select: { targetKind: true, targetId: true, publicationId: true, mediaPosition: true, targetMediaId: true },
    });
    const sameTarget = (row: typeof previous) => Boolean(row && row.targetKind === target.kind && row.targetId === target.id &&
      row.publicationId === (resolved.publication?.id ?? null) && row.mediaPosition === target.position && row.targetMediaId === resolved.targetMediaId);
    if (previous) return sameTarget(previous);
    if (resolved.publication) {
      const current = await lockReadablePublication(tx, resolved.publication, reporterId, true);
      if (!current || target.kind === "media" && target.revision !== undefined && target.revision !== current.revision) return false;
    }
    if (target.kind === "comment") {
      const row = await tx.nodeFriendsPublicationComment.findFirst({
        where: { id: target.id, publicationId: resolved.publication!.id, deletedAt: null, hiddenByReportId: null },
        select: { audienceCap: true },
      });
      if (!row || !canReadCommentCap(row.audienceCap, resolved.publication!.access)) return false;
    }
    if (target.kind === "media" && (!resolved.targetMediaId || !await tx.nodeFriendsPublishedMedia.findFirst({
      where: { publicationId: resolved.publication!.id, position: target.position!, mediaId: resolved.targetMediaId, hiddenByReportId: null },
      select: { position: true },
    }))) return false;
    const id = randomUUID();
    const insert = await tx.nodeFriendsReport.createMany({ skipDuplicates: true, data: {
      id, reporterId, submissionId: input.submissionId, targetKind: target.kind, targetId: target.id,
      publicationId: resolved.publication?.id, mediaPosition: target.position, targetMediaId: resolved.targetMediaId, groupId: resolved.groupId, reason: input.reason,
      privateData: input.details || evidence.length ? sealReport(id, { details: input.details, messages: evidence }) : null,
    } });
    return insert.count === 1 || sameTarget(await tx.nodeFriendsReport.findUnique({
      where: { reporterId_submissionId: { reporterId, submissionId: input.submissionId } },
    }));
  });
}

// Branché sur le cycle des dossiers quand les décisions et recours seront livrés.
// La date utilisée est la clôture définitive, jamais la date du signalement initial.
export async function purgeExpiredMessengerEvidence(now = new Date(), db = getNodeFriendsDb()) {
  if (!db) return 0;
  const cutoff = new Date(now.getTime() - evidenceRetentionMs);
  return (await db.nodeFriendsReport.updateMany({
    where: { targetKind: "message", closedAt: { lte: cutoff }, privateData: { not: null } },
    data: { privateData: null },
  })).count;
}

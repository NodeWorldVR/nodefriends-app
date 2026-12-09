import { alternativeColumns, storedTracks, validateAlternativeKinds, type Alternatives } from "./alternatives";
import type { Prisma } from "../generated/prisma/client";
import { publicationId, type PublicationAudience } from "./audience";
import { isRestorable, restorationWindowMs } from "./lifecycle";
import { preparePublishedMedia, validatedMediaSelection } from "../media/published-media.server";
import { lockClosureUsers } from "../closure/repository.server";
import { closureState, sessionAfterClosure } from "../closure/state";
import { nodeFriendsAccessSuspended } from "../moderation/account-restriction.server";
import { getNodeFriendsDb } from "../sessions/prisma.server";

type Viewer = { userId: string; issuedAt: Date };
type Tx = Prisma.TransactionClient;
const db = () => {
  const value = getNodeFriendsDb();
  if (!value) throw new Error("Base NodeFriends indisponible.");
  return value;
};

async function allowsGroup(tx: Tx, groupId: string | null, owner: string) {
  if (!groupId) return true;
  const [group] = await tx.$queryRaw<{ id: string }[]>`
    SELECT id FROM nodefriends_groups WHERE id = ${groupId}::uuid AND ready AND closure_owner_id IS NULL FOR UPDATE
  `;
  return Boolean(group && await tx.nodeFriendsGroupMember.findUnique({ where: { groupId_userId: { groupId, userId: owner } }, select: { role: true } }));
}

export async function ownEditablePublication(id: string, userId: string) {
  if (!publicationId.test(id)) return null;
  return db().nodeFriendsPublication.findFirst({
    where: { id, authorId: userId, removedAt: null, hiddenByReportId: null,
      OR: [{ groupId: null }, { group: { ready: true, closureOwnerId: null, members: { some: { userId } } } }] },
    select: { id: true, body: true, audience: true, groupId: true, revision: true,
      group: { select: { id: true, name: true, visibility: true } },
      publishedMedia: { orderBy: { position: "asc" }, select: {
        position: true, mediaId: true, kind: true, mimeType: true, objectKey: true, sizeBytes: true, hiddenByReportId: true,
        altText: true, audioTranscript: true, captionTracks: true, captionLanguages: true,
      } },
    },
  });
}

async function lockOwnerPost(tx: Tx, viewer: Viewer, id: string, groupId: string | null) {
  await lockClosureUsers(tx, [viewer.userId]);
  const closure = await tx.nodeFriendsClosure.findUnique({ where: { userId: viewer.userId } });
  if (closureState(closure, new Date()) !== "active" || !sessionAfterClosure(closure, viewer.issuedAt) ||
      await nodeFriendsAccessSuspended(tx, viewer.userId) || !await allowsGroup(tx, groupId, viewer.userId)) return null;
  const [row] = await tx.$queryRaw<{ revision: number; removedAt: Date | null }[]>`
    SELECT revision, removed_at AS "removedAt" FROM nodefriends_publications
    WHERE id = ${id}::uuid AND author_id = ${viewer.userId}::uuid
      AND group_id IS NOT DISTINCT FROM ${groupId}::uuid AND hidden_by_report_id IS NULL FOR UPDATE
  `;
  return row ?? null;
}

type EditInput = { body: string; audience: PublicationAudience; mediaIds: string[]; revision: number; alternatives?: Alternatives };
export async function editPublication(viewer: Viewer, id: string, input: EditInput) {
  const current = await ownEditablePublication(id, viewer.userId);
  if (!current) return "absent";
  if (input.revision !== current.revision) return "conflict";
  const audience = current.groupId ? current.audience : input.audience;
  const sameAlternative = (item: typeof current.publishedMedia[number]) => {
    if (!input.alternatives) return true;
    const next = alternativeColumns(input.alternatives[item.mediaId]);
    return next.altText === item.altText && next.audioTranscript === item.audioTranscript &&
      JSON.stringify(next.captionTracks) === JSON.stringify(storedTracks(item.captionTracks).map(({ language, vtt }) => ({ language, vtt })));
  };
  const unchanged = current.body === input.body && current.audience === audience &&
    current.publishedMedia.length === input.mediaIds.length &&
    current.publishedMedia.every((item, index) => item.mediaId === input.mediaIds[index] && sameAlternative(item));
  if (unchanged) return "saved";

  const existing = new Map(current.publishedMedia.map(item => [item.mediaId, item]));
  const owned = await validatedMediaSelection(db().nodeFriendsMedia, viewer.userId, input.mediaIds);
  validateAlternativeKinds(owned, input.alternatives);
  const added = new Map((await preparePublishedMedia(viewer.userId, input.mediaIds.filter(media => !existing.has(media))))
    .map(item => [item.mediaId, item]));

  return db().$transaction(async tx => {
    const row = await lockOwnerPost(tx, viewer, id, current.groupId);
    if (!row || row.removedAt) return "absent";
    if (row.revision !== input.revision) return "conflict";
    await validatedMediaSelection(tx.nodeFriendsMedia, viewer.userId, input.mediaIds);
    // Les signalements portent sur l’identité stable du média, non sur une position réutilisable.
    const marks = await tx.nodeFriendsReport.findMany({
      where: { publicationId: id, targetKind: "media", decision: "hide", targetMediaId: { in: input.mediaIds },
        OR: [{ appealOutcome: null }, { appealOutcome: { not: "reverse" } }] },
      select: { id: true, targetMediaId: true }, orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    });
    const currentMarks = await tx.nodeFriendsPublishedMedia.findMany({
      where: { publicationId: id, hiddenByReportId: { not: null } }, select: { mediaId: true, hiddenByReportId: true },
    });
    const stillHidden = new Map<string | null, string | null>(currentMarks.map(mark => [mark.mediaId, mark.hiddenByReportId]));
    for (const mark of marks) stillHidden.set(mark.targetMediaId, mark.id);
    const attachments = input.mediaIds.map((mediaId, index) => {
      const old = existing.get(mediaId), next = old ?? added.get(mediaId)!;
      return { mediaId, position: index + 1, kind: next.kind, objectKey: next.objectKey,
        mimeType: next.mimeType, sizeBytes: next.sizeBytes, hiddenByReportId: stillHidden.get(mediaId) ?? null,
        ...(input.alternatives || !old ? alternativeColumns(input.alternatives?.[mediaId]) : {
          altText: old.altText, audioTranscript: old.audioTranscript, captionLanguages: old.captionLanguages,
          captionTracks: storedTracks(old.captionTracks).map(({ language, vtt }) => ({ language, vtt })),
        }) };
    });
    await tx.nodeFriendsPublishedMedia.deleteMany({ where: { publicationId: id } });
    if (attachments.length) await tx.nodeFriendsPublishedMedia.createMany({ data: attachments.map(item => ({ ...item, publicationId: id })) });
    await tx.nodeFriendsPublication.update({ where: { id },
      data: { body: input.body, audience, editedAt: new Date(), revision: { increment: 1 } } });
    return "saved";
  });
}

export async function setPublicationRemoved(viewer: Viewer, id: string, remove: boolean) {
  if (!publicationId.test(id)) return false;
  const target = await db().nodeFriendsPublication.findUnique({ where: { id, authorId: viewer.userId }, select: { groupId: true } });
  if (!target) return false;
  return db().$transaction(async tx => {
    const row = await lockOwnerPost(tx, viewer, id, target.groupId);
    const [clock] = await tx.$queryRaw<{ now: Date }[]>`SELECT clock_timestamp() AS now`;
    const now = clock.now;
    if (!row || (remove ? row.removedAt !== null : !isRestorable(row.removedAt, now))) return false;
    await tx.nodeFriendsPublication.update({ where: { id }, data: { removedAt: remove ? now : null, revision: { increment: 1 } } });
    return true;
  });
}

export async function publicationTrash(owner: string, now = new Date()) {
  const rows = await db().nodeFriendsPublication.findMany({
    where: { authorId: owner, hiddenByReportId: null,
      removedAt: { gt: new Date(now.getTime() - restorationWindowMs), lte: now },
      OR: [{ groupId: null }, { group: { ready: true, closureOwnerId: null, members: { some: { userId: owner } } } }] },
    orderBy: [{ removedAt: "desc" }, { id: "desc" }], select: { id: true, body: true, removedAt: true },
  });
  return rows.map(({ id, body, removedAt }) => ({
    id, body, deadline: new Date(removedAt!.getTime() + restorationWindowMs).toISOString(),
  }));
}

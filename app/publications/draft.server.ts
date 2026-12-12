import { queueMentions } from "../notifications/mentions.server";
import { alternativeColumns, storedAlternatives, validateAlternativeKinds, type Alternatives } from "./alternatives";
import { closedProfiles, lockClosureUsers } from "../closure/repository.server";
import { checkPublicationBudget, consumeActionBudget } from "../abuse/limits.server";
import { preparePublishedMedia, validatedMediaSelection } from "../media/published-media.server";
import { getNodeFriendsDb } from "../sessions/prisma.server";
import type { Prisma } from "../generated/prisma/client.js";
import { publicationId } from "./audience";
import type { parseDraftInput } from "./draft";

const selection = { id: true, body: true, audience: true, mediaIds: true, mediaAlternatives: true, updatedAt: true } as const;
type Draft = NonNullable<ReturnType<typeof parseDraftInput>> & { alternatives?: Alternatives; version: Date | null };
export class DraftMissing extends Error {}
export class DraftConflict extends Error {}
export class SubmissionScopeMismatch extends Error {}
export class NotGroupMember extends Error {}

export async function publishGroupForMember(authorId: string, id: string) {
  if (!publicationId.test(id)) return null;
  return getNodeFriendsDb()?.nodeFriendsGroup.findFirst({
    where: { id, ready: true, closureOwnerId: null, members: { some: { userId: authorId } } },
    select: { id: true, name: true, visibility: true },
  });
}

async function ensureGroupMembership(tx: Prisma.TransactionClient, groupId: string | null, authorId: string) {
  await lockClosureUsers(tx, [authorId]);
  if ((await closedProfiles([authorId], tx)).size) throw new NotGroupMember();
  if (!groupId) return;
  await tx.$queryRaw`SELECT id FROM nodefriends_groups WHERE id = ${groupId}::uuid FOR UPDATE`;
  const member = await tx.nodeFriendsGroupMember.findFirst({
    where: { groupId, userId: authorId, group: { ready: true, closureOwnerId: null } }, select: { userId: true },
  });
  if (!member) throw new NotGroupMember();
}

export async function getDraft(authorId: string, id: string, groupId: string | null = null) {
  return getNodeFriendsDb()?.nodeFriendsPublicationDraft.findFirst({
    where: { authorId, id, groupId }, select: selection,
  });
}

export async function saveDraft(authorId: string, input: Draft) {
  const db = getNodeFriendsDb();
  if (!db) throw new Error("Base indisponible.");
  return db.$transaction(async tx => {
    await ensureGroupMembership(tx, input.groupId, authorId);
    const scope = input.id ? { authorId, id: input.id, groupId: input.groupId } : null;
    if (scope) {
      const current = await tx.nodeFriendsPublicationDraft.findFirst({ where: scope, select: { updatedAt: true } });
      if (!current) throw new DraftMissing();
      requireDraftVersion(input.version, current.updatedAt);
    }
    const owned = await validatedMediaSelection(tx.nodeFriendsMedia, authorId, input.mediaIds);
    validateAlternativeKinds(owned, input.alternatives);
    const fields = { body: input.body, audience: input.audience, mediaIds: [...input.mediaIds], ...(input.alternatives ? { mediaAlternatives: input.alternatives } : {}) };
    if (!scope) {
      return tx.nodeFriendsPublicationDraft.create({
        data: { authorId, groupId: input.groupId, ...fields }, select: { id: true, updatedAt: true },
      });
    }
    const version = input.version!;
    const updatedAt = new Date(Math.max(Date.now(), version.getTime() + 1));
    const result = await tx.nodeFriendsPublicationDraft.updateMany({
      where: { ...scope, updatedAt: version }, data: { ...fields, updatedAt },
    });
    if (!result.count) throw new DraftConflict();
    return { id: scope.id, updatedAt };
  });
}

function requireDraftVersion(version: Date | null, current: Date) {
  if (!version || version.getTime() !== current.getTime()) throw new DraftConflict();
}

type PublicationTable = Prisma.TransactionClient["nodeFriendsPublication"];

async function committedAttempt(table: PublicationTable, authorId: string, submissionId: string | null, groupId: string | null) {
  if (!submissionId) return null;
  const found = await table.findUnique({
    where: { authorId_submissionId: { authorId, submissionId } }, select: { id: true, groupId: true },
  });
  // Un reçu n’est jamais transposable vers un autre espace de publication.
  if (found && found.groupId !== groupId) throw new SubmissionScopeMismatch();
  return found?.id ?? null;
}

export async function publishedDraft(authorId: string, id: string, groupId: string | null) {
  const db = getNodeFriendsDb();
  if (!db) return null;
  // La recherche reste dans le compte et l’espace demandés, même après consommation du brouillon.
  return (await db.nodeFriendsPublication.findFirst({
    where: { authorId, submissionId: id, groupId }, select: { id: true },
  }))?.id ?? null;
}

export async function publishPersonal(authorId: string, input: Draft, attempt?: string) {
  const db = getNodeFriendsDb();
  if (!db) throw new Error("Base indisponible.");
  const submissionId = input.id ?? attempt ?? null;
  if (input.groupId && !await publishGroupForMember(authorId, input.groupId)) throw new NotGroupMember();
  const existing = await committedAttempt(db.nodeFriendsPublication, authorId, submissionId, input.groupId);
  if (existing) return existing;
  const draft = input.id ? await getDraft(authorId, input.id, input.groupId) : null;
  if (input.id && !draft) {
    // Une demande concurrente a pu publier le brouillon entre les deux lectures.
    const committed = await committedAttempt(db.nodeFriendsPublication, authorId, submissionId, input.groupId);
    if (committed) return committed;
    throw new DraftMissing();
  }
  if (draft) requireDraftVersion(input.version, draft.updatedAt);
  const alternatives = input.alternatives ?? storedAlternatives(draft?.mediaAlternatives);
  if (input.mediaIds.length) await checkPublicationBudget(db, authorId);
  const prepared = (await preparePublishedMedia(authorId, input.mediaIds, alternatives)).map(item => ({ ...item, ...alternativeColumns(alternatives[item.mediaId]) }));
  return db.$transaction(async tx => {
    // Même verrou par auteur que les fermetures : le second envoi observe le reçu avant de consommer le quota.
    await ensureGroupMembership(tx, input.groupId, authorId);
    const committed = await committedAttempt(tx.nodeFriendsPublication, authorId, submissionId, input.groupId);
    if (committed) return committed;
    if (input.id && !(await tx.nodeFriendsPublicationDraft.deleteMany({
      where: { authorId, id: input.id, groupId: input.groupId, updatedAt: input.version! },
    })).count) throw new DraftConflict();
    await consumeActionBudget(tx, authorId, "publication");
    const { id } = await tx.nodeFriendsPublication.create({
      data: { authorId, submissionId, body: input.body, audience: input.audience, groupId: input.groupId, ...(prepared.length ? { publishedMedia: { createMany: { data: prepared } } } : {}) },
      select: { id: true },
    });
    await queueMentions(tx, { body: input.body, actorId: authorId, eventId: id, targetId: id, kind: "mention_post",
      groupId: input.groupId, friendsOnly: !input.groupId && input.audience === "FRIENDS" });
    return id;
  });
}

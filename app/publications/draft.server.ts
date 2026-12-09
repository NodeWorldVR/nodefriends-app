import { alternativeColumns, storedAlternatives, validateAlternativeKinds, type Alternatives } from "./alternatives";
import { closedProfiles, lockClosureUsers } from "../closure/repository.server";
import { checkPublicationBudget, consumeActionBudget } from "../abuse/limits.server";
import { preparePublishedMedia, validatedMediaSelection } from "../media/published-media.server";
import { getNodeFriendsDb } from "../sessions/prisma.server";
import type { Prisma } from "../generated/prisma/client.js";
import { publicationId } from "./audience";
import type { parseDraftInput } from "./draft";

const selection = { id: true, body: true, audience: true, mediaIds: true, mediaAlternatives: true } as const;
type Draft = NonNullable<ReturnType<typeof parseDraftInput>> & { alternatives?: Alternatives };
export class DraftMissing extends Error {}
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
    const owned = await validatedMediaSelection(tx.nodeFriendsMedia, authorId, input.mediaIds);
    validateAlternativeKinds(owned, input.alternatives);
    const fields = { body: input.body, audience: input.audience, mediaIds: [...input.mediaIds], ...(input.alternatives ? { mediaAlternatives: input.alternatives } : {}) };
    if (!input.id) {
      return (await tx.nodeFriendsPublicationDraft.create({
        data: { authorId, groupId: input.groupId, ...fields }, select: { id: true },
      })).id;
    }
    const result = await tx.nodeFriendsPublicationDraft.updateMany({ where: { authorId, id: input.id, groupId: input.groupId }, data: fields });
    if (!result.count) throw new DraftMissing();
    return input.id;
  });
}

export async function publishPersonal(authorId: string, input: Draft) {
  const db = getNodeFriendsDb();
  if (!db) throw new Error("Base indisponible.");
  // Avant d’écrire des copies, contrôler aussi le propriétaire d’un éventuel brouillon.
  if (input.groupId && !await publishGroupForMember(authorId, input.groupId)) throw new NotGroupMember();
  const draft = input.id ? await getDraft(authorId, input.id, input.groupId) : null;
  if (input.id && !draft) throw new DraftMissing();
  const alternatives = input.alternatives ?? storedAlternatives(draft?.mediaAlternatives);
  if (input.mediaIds.length) await checkPublicationBudget(db, authorId);
  const prepared = (await preparePublishedMedia(authorId, input.mediaIds, alternatives)).map(item => ({ ...item, ...alternativeColumns(alternatives[item.mediaId]) }));
  return db.$transaction(async tx => {
    await ensureGroupMembership(tx, input.groupId, authorId);
    if (input.id && !(await tx.nodeFriendsPublicationDraft.deleteMany({
      where: { authorId, id: input.id, groupId: input.groupId },
    })).count) throw new DraftMissing();
    await consumeActionBudget(tx, authorId, "publication");
    return (await tx.nodeFriendsPublication.create({
      data: { authorId, body: input.body, audience: input.audience, groupId: input.groupId, ...(prepared.length ? { publishedMedia: { createMany: { data: prepared } } } : {}) },
      select: { id: true },
    })).id;
  });
}

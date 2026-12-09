import { preparePublishedMedia, validatedMediaSelection } from "../media/published-media.server";
import { getNodeFriendsDb } from "../sessions/prisma.server";
import type { parseDraftInput } from "./draft";

const selection = { id: true, body: true, audience: true, mediaIds: true } as const;
type Draft = NonNullable<ReturnType<typeof parseDraftInput>>;
export class DraftMissing extends Error {}

export async function getDraft(authorId: string, id: string) {
  return getNodeFriendsDb()?.nodeFriendsPublicationDraft.findFirst({
    where: { authorId, id }, select: selection,
  });
}

export async function saveDraft(authorId: string, input: Draft) {
  const db = getNodeFriendsDb();
  if (!db) throw new Error("Base indisponible.");
  return db.$transaction(async tx => {
    await validatedMediaSelection(tx.nodeFriendsMedia, authorId, input.mediaIds);
    const fields = { body: input.body, audience: input.audience, mediaIds: [...input.mediaIds] };
    if (!input.id) {
      return (await tx.nodeFriendsPublicationDraft.create({
        data: { authorId, ...fields }, select: { id: true },
      })).id;
    }
    const result = await tx.nodeFriendsPublicationDraft.updateMany({ where: { authorId, id: input.id }, data: fields });
    if (!result.count) throw new DraftMissing();
    return input.id;
  });
}

export async function publishPersonal(authorId: string, input: Draft) {
  const db = getNodeFriendsDb();
  if (!db) throw new Error("Base indisponible.");
  // Avant d’écrire des copies, contrôler aussi le propriétaire d’un éventuel brouillon.
  if (input.id && !await getDraft(authorId, input.id)) throw new DraftMissing();
  const prepared = await preparePublishedMedia(authorId, input.mediaIds);
  return db.$transaction(async tx => {
    if (input.id && !(await tx.nodeFriendsPublicationDraft.deleteMany({
      where: { authorId, id: input.id },
    })).count) throw new DraftMissing();
    return (await tx.nodeFriendsPublication.create({
      data: { authorId, body: input.body, audience: input.audience, ...(prepared.length ? { publishedMedia: { createMany: { data: prepared } } } : {}) },
      select: { id: true },
    })).id;
  });
}

import { getNodeFriendsDb } from "../sessions/prisma.server";
import { publicationId, type PublicationAudience } from "./audience";
import { lockReadablePublication, nodeWorldPublicationIdentity, type PublicationViewer, type AuthorizedPublication } from "./repository.server";
import { canSeeSavedPublication } from "./saved";
import { canReadGroupPublication } from "../groups/groups";
import { publicationTime } from "../publication-preview-model";

function database() {
  const db = getNodeFriendsDb();
  if (!db) throw new Response("Enregistrés indisponibles.", { status: 503 });
  return db;
}

export async function savedIds(userId: string, ids: string[]) {
  if (!ids.length) return new Set<string>();
  const entries = await database().nodeFriendsSavedPublication.findMany({
    where: { userId, publicationId: { in: ids } }, select: { publicationId: true },
  });
  return new Set(entries.map(entry => entry.publicationId));
}

export async function removeSaved(userId: string, id: string) {
  await database().nodeFriendsSavedPublication.deleteMany({ where: { userId, publicationId: id } });
}

export async function savePublication(userId: string, post: AuthorizedPublication) {
  return database().$transaction(async tx => {
    if (!await lockReadablePublication(tx, post, userId, true)) return false;
    await tx.nodeFriendsSavedPublication.upsert({
      where: { userId_publicationId: { userId, publicationId: post.id } },
      create: { userId, publicationId: post.id }, update: {},
    });
    return true;
  });
}

const pageSize = 25;
export async function readSaved(viewer: PublicationViewer, api: URL, before: string | null) {
  const db = database();
  const cursorSelection = { publicationId: true, createdAt: true } as const;
  let cursor = before && publicationId.test(before) ? await db.nodeFriendsSavedPublication.findUnique({
    where: { userId_publicationId: { userId: viewer.userId, publicationId: before } }, select: cursorSelection,
  }) : null;
  const identities = new Map<string, Awaited<ReturnType<typeof nodeWorldPublicationIdentity>>>();
  const result: { id: string; author: string; body: string; audience: PublicationAudience; groupName: string | null; savedAt: string; timeLabel: string }[] = [];
  const now = Date.now();
  // Le droit est recalculé ; cacher une référence ne la supprime pas de la liste.
  for (;;) {
    const limit = pageSize + 1;
    const entries = await db.nodeFriendsSavedPublication.findMany({
      where: { userId: viewer.userId, publication: { hiddenByReportId: null, removedAt: null }, ...(cursor ? { OR: [
        { createdAt: { lt: cursor.createdAt } },
        { createdAt: cursor.createdAt, publicationId: { lt: cursor.publicationId } },
      ] } : {}) },
      orderBy: [{ createdAt: "desc" }, { publicationId: "desc" }], take: limit,
      select: { ...cursorSelection, userId: true, publication: { select: { authorId: true, body: true, audience: true, groupId: true, group: { select: {
        name: true, ready: true, visibility: true,
        members: { where: { userId: viewer.userId }, select: { role: true } },
      } } } } },
    });
    const authors = [...new Set(entries.map(entry => entry.publication.authorId))].filter(id => !identities.has(id));
    for (let i = 0; i < authors.length; i += 8) {
      await Promise.all(authors.slice(i, i + 8).map(async id => identities.set(id, await nodeWorldPublicationIdentity(api, viewer, id))));
    }
    for (const entry of entries) {
      const identity = identities.get(entry.publication.authorId)!;
      const group = entry.publication.group;
      if (entry.publication.groupId) {
        if (!group?.ready || !canReadGroupPublication(group.visibility, group.members[0]?.role ?? null, identity.access)) continue;
      } else if (!canSeeSavedPublication(entry.userId, viewer.userId, entry.publication.audience, identity.access)) continue;
      const savedAt = entry.createdAt.toISOString();
      result.push({
        id: entry.publicationId, author: identity.label, body: entry.publication.body,
        audience: entry.publication.audience, groupName: group?.name ?? null, savedAt, timeLabel: publicationTime(savedAt, now),
      });
      if (result.length > pageSize) break;
    }
    if (result.length > pageSize || entries.length < limit) break;
    cursor = entries[entries.length - 1];
  }
  return {
    items: result.slice(0, pageSize),
    previous: result.length > pageSize ? result[pageSize - 1].id : null,
  };
}

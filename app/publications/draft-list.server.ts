import type { Prisma } from "../generated/prisma/client.js";
import { getNodeFriendsDb } from "../sessions/prisma.server";
import { publicationId } from "./audience";
import { draftExcerpt, draftListPageSize, resumeDraftHref } from "./draft-list";

export class DraftPageNotFound extends Error {}

function ownVisibleDraft(authorId: string) {
  return {
    authorId, OR: [
      { groupId: null },
      { group: { is: { ready: true, closureOwnerId: null, members: { some: { userId: authorId } } } } },
    ],
  } satisfies Prisma.NodeFriendsPublicationDraftWhereInput;
}

export async function listOwnDrafts(authorId: string, before: string | null) {
  const db = getNodeFriendsDb();
  if (!db) throw new Error("Base indisponible.");
  const visibility = ownVisibleDraft(authorId);
  if (before && !publicationId.test(before)) throw new DraftPageNotFound();
  // Un curseur doit lui aussi appartenir au compte et à un espace encore autorisé.
  const anchor = before && await db.nodeFriendsPublicationDraft.findFirst({
    where: { AND: [visibility, { id: before.toLowerCase() }] },
    select: { id: true, updatedAt: true },
  });
  if (before && !anchor) throw new DraftPageNotFound();
  const items = await db.nodeFriendsPublicationDraft.findMany({
    where: anchor ? { AND: [visibility, { OR: [
      { updatedAt: { lt: anchor.updatedAt } },
      { updatedAt: anchor.updatedAt, id: { lt: anchor.id } },
    ] }] } : visibility,
    orderBy: [{ updatedAt: "desc" }, { id: "desc" }], take: draftListPageSize + 1,
    select: { id: true, body: true, mediaIds: true, audience: true, updatedAt: true, groupId: true, group: { select: { name: true } } },
  });
  const page = items.slice(0, draftListPageSize);
  return {
    entries: page.map(row => ({
      id: row.id, href: resumeDraftHref(row.id, row.groupId), excerpt: draftExcerpt(row.body),
      mediaCount: row.mediaIds.length, audience: row.audience, group: row.group?.name ?? null, updatedAt: row.updatedAt.toISOString(),
    })),
    next: items.length > draftListPageSize ? page.at(-1)?.id ?? null : null,
  };
}


export async function draftDeletionPreview(authorId: string, id: string) {
  if (!publicationId.test(id)) throw new DraftPageNotFound();
  const db = getNodeFriendsDb();
  if (!db) throw new Error("Base indisponible.");
  const found = await db.nodeFriendsPublicationDraft.findFirst({
    where: { AND: [ownVisibleDraft(authorId), { id: id.toLowerCase() }] },
    select: { id: true, body: true, updatedAt: true },
  });
  if (!found) throw new DraftPageNotFound();
  return { id: found.id, excerpt: draftExcerpt(found.body), version: found.updatedAt.toISOString() };
}

export async function removeOwnDraft(authorId: string, id: string, updatedAt: Date) {
  const db = getNodeFriendsDb();
  if (!db) throw new Error("Base indisponible.");
  // Une suppression ne touche que la ligne privée et uniquement la version confirmée.
  const result = await db.nodeFriendsPublicationDraft.deleteMany({
    where: { AND: [ownVisibleDraft(authorId), { id, updatedAt }] },
  });
  return result.count === 1;
}

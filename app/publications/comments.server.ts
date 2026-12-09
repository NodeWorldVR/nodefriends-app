import { canReadPersonalPublication, publicationId as isUUID } from "./audience";
import { canLikeComment, canReplyToComment, canWriteComment, type CommentPolicy } from "./comments";
import { authorizedPublication, genericAuthor, nodeWorldPublicationIdentity, type PublicationViewer } from "./repository.server";
import { getNodeFriendsDb } from "../sessions/prisma.server";
import type { Prisma } from "../generated/prisma/client.js";

function database() {
  const db = getNodeFriendsDb();
  if (!db) throw new Response("Commentaires indisponibles.", { status: 503 });
  return db;
}

type Allowed = NonNullable<Awaited<ReturnType<typeof authorizedPublication>>>;
const pageSize = 25;
const selectComment = { id: true, authorId: true, body: true, createdAt: true, editedAt: true, deletedAt: true } as const;

export async function readComments(
  id: string, search: URLSearchParams, viewer: PublicationViewer | null, api?: URL,
) {
  const db = database();
  async function page(parentId: string | null, before: string | null) {
    const cursor = before && isUUID.test(before) ? await db.nodeFriendsPublicationComment.findFirst({
      where: { id: before, publicationId: id, parentId }, select: { id: true, createdAt: true },
    }) : null;
    const rows = await db.nodeFriendsPublicationComment.findMany({
      where: { publicationId: id, parentId, ...(cursor ? { OR: [
        { createdAt: { lt: cursor.createdAt } },
        { createdAt: cursor.createdAt, id: { lt: cursor.id } },
      ] } : {}) },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      select: selectComment, take: pageSize + 1,
    });
    const items = rows.slice(0, pageSize);
    return { items, previous: rows.length > pageSize ? items[items.length - 1].id : null };
  }
  const roots = await page(null, search.get("commentaires"));
  const repliesFor = search.get("reponses");
  const threadPages = await Promise.all(roots.items.map(root =>
    page(root.id, repliesFor === root.id ? search.get("avant-reponse") : null)));
  const all = [...roots.items, ...threadPages.flatMap(thread => thread.items)].filter(row => !row.deletedAt);
  const authors = new Map<string, string>();
  if (viewer && api) {
    const ids = [...new Set(all.map(row => row.authorId))];
    const budget = AbortSignal.timeout(5_000);
    const boundedFetch: typeof fetch = (input, init) => fetch(input, {
      ...init, signal: init?.signal ? AbortSignal.any([budget, init.signal]) : budget,
    });
    for (let start = 0; start < ids.length && !budget.aborted; start += 10) {
      await Promise.all(ids.slice(start, start + 10).map(async authorId => {
        authors.set(authorId, (await nodeWorldPublicationIdentity(api, viewer, authorId, boundedFetch)).label);
      }));
    }
  }
  const counts = new Map<string, number>();
  const liked = new Set<string>();
  if (viewer && all.length) {
    const ids = all.map(comment => comment.id);
    const [totals, personal] = await db.$transaction([
      db.nodeFriendsPublicationCommentLike.groupBy({
        by: ["commentId"], where: { commentId: { in: ids } }, _count: { _all: true },
      }),
      db.nodeFriendsPublicationCommentLike.findMany({
        where: { commentId: { in: ids }, userId: viewer.userId }, select: { commentId: true },
      }),
    ], { isolationLevel: "RepeatableRead" });
    for (const row of totals) counts.set(row.commentId, row._count._all);
    for (const row of personal) liked.add(row.commentId);
  }
  function model(row: typeof all[number]) {
    const removed = Boolean(row.deletedAt);
    return {
      id: row.id, author: removed ? null : authors.get(row.authorId) || genericAuthor,
      body: removed ? null : row.body, createdAt: row.createdAt.toISOString(),
      edited: !removed && Boolean(row.editedAt), removed, canEdit: !removed && viewer?.userId === row.authorId,
      likes: viewer && !removed ? { count: counts.get(row.id) ?? 0, own: liked.has(row.id) } : null,
    };
  }
  return {
    items: roots.items.map((row, i) => ({ ...model(row), replies: threadPages[i].items.map(model), olderReplies: threadPages[i].previous })),
    previous: roots.previous,
  };
}

export async function updateCommentPolicy(publication: Allowed, authorId: string, commentPolicy: CommentPolicy) {
  const result = await database().nodeFriendsPublication.updateMany({
    where: { id: publication.id, authorId }, data: { commentPolicy },
  });
  return result.count === 1;
}

// Sérialise envois, retraits et changements locaux de politique/audience.
async function lockPost(tx: Prisma.TransactionClient, publication: Allowed) {
  const [existing] = await tx.$queryRaw<{ commentPolicy: Allowed["commentPolicy"]; audience: Allowed["audience"] }[]>`
    SELECT comment_policy AS "commentPolicy", audience
    FROM nodefriends_publications
    WHERE id = ${publication.id}::uuid AND author_id = ${publication.authorId}::uuid
    FOR UPDATE
  `;
  return existing;
}

export async function appendComment(publication: Allowed, authorId: string, body: string, parentId: string | null) {
  return database().$transaction(async tx => {
    const existing = await lockPost(tx, publication);
    if (!existing || !canWriteComment(existing.commentPolicy, existing.audience, publication.access)) return "forbidden";
    if (parentId) {
      const parent = await tx.nodeFriendsPublicationComment.findFirst({
        where: { id: parentId, publicationId: publication.id }, select: { parentId: true, deletedAt: true },
      });
      if (!parent || !canReplyToComment(parent)) return "unavailable";
    }
    await tx.nodeFriendsPublicationComment.create({ data: { publicationId: publication.id, authorId, body, parentId } });
    return "saved";
  });
}

export async function editOrRemoveComment(publication: Allowed, authorId: string, id: string, body: string | null) {
  return database().$transaction(async tx => {
    const existing = await lockPost(tx, publication);
    if (!existing || !canReadPersonalPublication(existing.audience, publication.access)) return false;
    const comment = await tx.nodeFriendsPublicationComment.findFirst({
      where: { id, publicationId: publication.id, authorId, deletedAt: null },
      select: { parentId: true, _count: { select: { replies: true } } },
    });
    if (!comment) return false;
    if (body !== null) {
      await tx.nodeFriendsPublicationComment.update({ where: { id }, data: { body, editedAt: new Date() } });
    } else if (comment._count.replies > 0) {
      await tx.nodeFriendsPublicationCommentLike.deleteMany({ where: { commentId: id } });
      await tx.nodeFriendsPublicationComment.update({ where: { id }, data: { body: "", editedAt: null, deletedAt: new Date() } });
    } else {
      await tx.nodeFriendsPublicationComment.delete({ where: { id } });
      if (comment.parentId) {
        await tx.nodeFriendsPublicationComment.deleteMany({
          where: { id: comment.parentId, publicationId: publication.id, deletedAt: { not: null }, replies: { none: {} } },
        });
      }
    }
    return true;
  });
}

export async function writeCommentLike(publication: Allowed, userId: string, commentId: string, liked: boolean) {
  return database().$transaction(async tx => {
    const existing = await lockPost(tx, publication);
    if (!existing) return false;
    const comment = await tx.nodeFriendsPublicationComment.findFirst({
      where: { id: commentId, publicationId: publication.id }, select: { deletedAt: true },
    });
    if (!comment || !canLikeComment(existing.audience, publication.access, Boolean(comment.deletedAt))) return false;
    if (liked) {
      await tx.nodeFriendsPublicationCommentLike.upsert({
        where: { commentId_userId: { commentId, userId } }, create: { commentId, userId }, update: {},
      });
    } else {
      await tx.nodeFriendsPublicationCommentLike.deleteMany({ where: { commentId, userId } });
    }
    return true;
  });
}

import { queueMentions } from "../notifications/mentions.server";
import { canReadCommentCap, newCommentCap } from "./lifecycle";
import { closedProfiles } from "../closure/repository.server";
import { consumeActionBudget } from "../abuse/limits.server";
import { publishAlert } from "../notifications/repository.server";
import { publicationId as isUUID, type ViewerAccess } from "./audience";
import { canReplyToComment, canWriteComment, type CommentPolicy } from "./comments";
import { genericAuthor, lockReadablePublication, nodeWorldPublicationIdentity, type AuthorizedPublication, type PublicationViewer } from "./repository.server";
import { getNodeFriendsDb } from "../sessions/prisma.server";

function database() {
  const db = getNodeFriendsDb();
  if (!db) throw new Response("Commentaires indisponibles.", { status: 503 });
  return db;
}

const pageSize = 25;
const selectComment = { id: true, authorId: true, body: true, createdAt: true, editedAt: true, deletedAt: true, hiddenByReportId: true } as const;

export async function readComments(
  id: string, search: URLSearchParams, viewer: PublicationViewer | null, api?: URL, readOnly = false, access: ViewerAccess = "guest",
) {
  const db = database();
  const scope = canReadCommentCap("FRIENDS", access) ? {} : { audienceCap: "PUBLIC" as const };
  async function page(parentId: string | null, before: string | null) {
    const cursor = before && isUUID.test(before) ? await db.nodeFriendsPublicationComment.findFirst({
      where: { id: before, publicationId: id, parentId, ...scope }, select: { id: true, createdAt: true },
    }) : null;
    const rows = await db.nodeFriendsPublicationComment.findMany({
      where: { publicationId: id, parentId, ...scope, ...(cursor ? { OR: [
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
  const allRows = [...roots.items, ...threadPages.flatMap(thread => thread.items)];
  const closed = await closedProfiles(allRows.map(row => row.authorId), db);
  const all = allRows.filter(row => !row.deletedAt && !row.hiddenByReportId && !closed.has(row.authorId));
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
  if (viewer && all.length && !readOnly) {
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
    const removed = Boolean(row.deletedAt || row.hiddenByReportId || closed.has(row.authorId));
    return {
      id: row.id, author: removed ? null : authors.get(row.authorId) || genericAuthor,
      body: removed ? null : row.body, createdAt: row.createdAt.toISOString(),
      edited: !removed && Boolean(row.editedAt), removed, canEdit: !removed && !readOnly && viewer?.userId === row.authorId,
      likes: viewer && !removed && !readOnly ? { count: counts.get(row.id) ?? 0, own: liked.has(row.id) } : null,
    };
  }
  return {
    items: roots.items.flatMap((row, i) => {
      const replies = threadPages[i].items.filter(reply => !closed.has(reply.authorId)).map(model);
      if (closed.has(row.authorId) && !replies.length && !threadPages[i].previous) return [];
      return [{ ...model(row), replies, olderReplies: threadPages[i].previous }];
    }),
    previous: roots.previous,
  };
}

export async function updateCommentPolicy(publication: AuthorizedPublication, authorId: string, commentPolicy: CommentPolicy) {
  return database().$transaction(async tx => {
    const readable = await lockReadablePublication(tx, publication, authorId);
    if (!readable || publication.authorId !== authorId || readable.membership === null) return false;
    await tx.nodeFriendsPublication.update({ where: { id: publication.id }, data: { commentPolicy } });
    return true;
  });
}

export async function appendComment(publication: AuthorizedPublication, authorId: string, body: string, parentId: string | null) {
  return database().$transaction(async tx => {
    const existing = await lockReadablePublication(tx, publication, authorId);
    if (!existing || !canWriteComment(existing.commentPolicy, existing.audience, publication.access, existing.membership === undefined ? undefined : existing.membership !== null)) return "forbidden";
    let parentAuthor: string | null = null;
    let audienceCap = newCommentCap(existing.audience, Boolean(publication.groupId));
    if (parentId) {
      const parent = await tx.nodeFriendsPublicationComment.findFirst({
        where: { id: parentId, publicationId: publication.id, hiddenByReportId: null }, select: { parentId: true, deletedAt: true, authorId: true, audienceCap: true },
      });
      if (!parent || !canReplyToComment(parent) || !canReadCommentCap(parent.audienceCap, publication.access) || (await closedProfiles([parent.authorId], tx)).size) return "unavailable";
      parentAuthor = parent.authorId;
      audienceCap = newCommentCap(existing.audience, Boolean(publication.groupId), parent.audienceCap);
    }
    await consumeActionBudget(tx, authorId, "comment");
    const { id } = await tx.nodeFriendsPublicationComment.create({ data: { publicationId: publication.id, authorId, body, parentId, audienceCap }, select: { id: true } });
    const event = { eventId: id, targetId: publication.id, actorId: authorId };
    await publishAlert(tx, parentAuthor, { ...event, kind: "reply" });
    if (publication.authorId !== parentAuthor) await publishAlert(tx, publication.authorId, { ...event, kind: "comment" });
    await queueMentions(tx, { ...event, body, actorId: authorId, kind: "mention_comment", groupId: publication.groupId,
      friendsOnly: audienceCap === "FRIENDS", alreadyAlerted: [parentAuthor, publication.authorId] });
    return "saved";
  });
}

export async function editOrRemoveComment(publication: AuthorizedPublication, authorId: string, id: string, body: string | null) {
  return database().$transaction(async tx => {
    const existing = await lockReadablePublication(tx, publication, authorId);
    if (!existing || (body !== null && existing.membership === null)) return false;
    const comment = await tx.nodeFriendsPublicationComment.findFirst({
      where: { id, publicationId: publication.id, authorId, deletedAt: null, hiddenByReportId: null },
      select: { parentId: true, audienceCap: true, _count: { select: { replies: true } } },
    });
    if (!comment || !canReadCommentCap(comment.audienceCap, publication.access)) return false;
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

export async function writeCommentLike(publication: AuthorizedPublication, userId: string, commentId: string, liked: boolean) {
  return database().$transaction(async tx => {
    const existing = await lockReadablePublication(tx, publication, userId);
    if (!existing) return false;
    const comment = await tx.nodeFriendsPublicationComment.findFirst({
      where: { id: commentId, publicationId: publication.id, hiddenByReportId: null }, select: { deletedAt: true, authorId: true, audienceCap: true },
    });
    if (!comment || comment.deletedAt || !canReadCommentCap(comment.audienceCap, publication.access) || (await closedProfiles([comment.authorId], tx)).size) return false;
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

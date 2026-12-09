import { publicationId as isUUID } from "./audience";
import { canWriteComment, type CommentPolicy } from "./comments";
import { authorizedPublication, genericAuthor, nodeWorldPublicationIdentity, type PublicationViewer } from "./repository.server";
import { getNodeFriendsDb } from "../sessions/prisma.server";

function database() {
  const db = getNodeFriendsDb();
  if (!db) throw new Response("Commentaires indisponibles.", { status: 503 });
  return db;
}

type Allowed = NonNullable<Awaited<ReturnType<typeof authorizedPublication>>>;
const pageSize = 25;

export async function readComments(id: string, before: string | null, viewer: PublicationViewer | null, api?: URL) {
  const db = database();
  const cursor = before && isUUID.test(before) ? await db.nodeFriendsPublicationComment.findFirst({
    where: { id: before, publicationId: id }, select: { id: true, createdAt: true },
  }) : null;
  const rows = await db.nodeFriendsPublicationComment.findMany({
    where: { publicationId: id, ...(cursor ? { OR: [
      { createdAt: { lt: cursor.createdAt } },
      { createdAt: cursor.createdAt, id: { lt: cursor.id } },
    ] } : {}) },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    select: { id: true, authorId: true, body: true, createdAt: true }, take: pageSize + 1,
  });
  const page = rows.slice(0, pageSize);
  const authors = viewer && api ? new Map(await Promise.all(
    [...new Set(page.map(row => row.authorId))].map(async authorId =>
      [authorId, (await nodeWorldPublicationIdentity(api, viewer, authorId)).label] as const),
  )) : new Map<string, string>();
  return {
    items: page.map(row => ({ id: row.id, author: authors.get(row.authorId) || genericAuthor,
      body: row.body, createdAt: row.createdAt.toISOString() })),
    previous: rows.length > pageSize ? page[page.length - 1].id : null,
  };
}

export async function updateCommentPolicy(publication: Allowed, authorId: string, commentPolicy: CommentPolicy) {
  const result = await database().nodeFriendsPublication.updateMany({
    where: { id: publication.id, authorId }, data: { commentPolicy },
  });
  return result.count === 1;
}

export async function appendComment(publication: Allowed, authorId: string, body: string) {
  return database().$transaction(async tx => {
    // Sérialise l’envoi et les changements de politique/audience de la publication.
    const [existing] = await tx.$queryRaw<{ commentPolicy: Allowed["commentPolicy"]; audience: Allowed["audience"] }[]>`
      SELECT comment_policy AS "commentPolicy", audience
      FROM nodefriends_publications
      WHERE id = ${publication.id}::uuid AND author_id = ${publication.authorId}::uuid
      FOR UPDATE
    `;
    if (!existing || !canWriteComment(existing.commentPolicy, existing.audience, publication.access)) return false;
    await tx.nodeFriendsPublicationComment.create({ data: { publicationId: publication.id, authorId, body } });
    return true;
  });
}

import type { Prisma } from "../generated/prisma/client.js";
import { getNodeFriendsDb } from "../sessions/prisma.server";
import { publicationId } from "../publications/audience";
import { publishedMediaUrl } from "../publications/media";
import { publicationTime } from "../publication-preview-model";

const size = 25;
const visibleMedia = { hiddenByReportId: null } as const;

async function readProfilePostPage(owner: string, mediaOnly: boolean, before: string | null, publicOnly: boolean) {
  const db = getNodeFriendsDb();
  if (!db) throw new Error("Base NodeFriends indisponible.");
  // La route n’utilise que l’identité de session (pas d’UUID proposé par le navigateur).
  // Même règle que sur le détail : groupe ouvert lisible, groupe privé réservé à ses membres.
  const scope = {
    authorId: owner, hiddenByReportId: null,
    ...(publicOnly ? { groupId: null, audience: "PUBLIC" } : { OR: [
      { groupId: null },
      { group: { ready: true, OR: [{ visibility: "OPEN" }, { members: { some: { userId: owner } } }] } },
    ] }),
    ...(mediaOnly ? { publishedMedia: { some: visibleMedia } } : {}),
  } satisfies Prisma.NodeFriendsPublicationWhereInput;
  const cursor = before && publicationId.test(before) ? await db.nodeFriendsPublication.findFirst({
    where: { id: before, ...scope }, select: { id: true, createdAt: true },
  }) : null;
  const rows = await db.nodeFriendsPublication.findMany({
    where: cursor ? { AND: [scope, { OR: [
      { createdAt: { lt: cursor.createdAt } },
      { createdAt: cursor.createdAt, id: { lt: cursor.id } },
    ] }] } : scope,
    orderBy: [{ createdAt: "desc" }, { id: "desc" }], take: size + 1,
    select: {
      id: true, body: true, audience: true, createdAt: true,
      group: { select: { id: true, name: true, visibility: true } },
      publishedMedia: { where: visibleMedia, orderBy: { position: "asc" }, select: { position: true, kind: true } },
    },
  });
  const now = Date.now();
  const items = rows.slice(0, size).map(({ publishedMedia, ...row }) => ({
    ...row, createdAt: row.createdAt.toISOString(), timeLabel: publicationTime(row.createdAt.toISOString(), now),
    media: publishedMedia.map(part => ({ ...part, url: publishedMediaUrl(row.id, part.position) })),
  }));
  return { items, previous: rows.length > size ? items[size - 1].id : null };
}

export const readOwnProfilePosts = (owner: string, mediaOnly: boolean, before: string | null) =>
  readProfilePostPage(owner, mediaOnly, before, false);
export const readPublicProfilePosts = (owner: string, before: string | null) =>
  readProfilePostPage(owner, false, before, true);

import type { Prisma } from "../generated/prisma/client.js";
import { getNodeFriendsDb } from "../sessions/prisma.server";
import { publicationId } from "../publications/audience";
import { mediaPresentationSelection, presentedMedia } from "../publications/media";
import { publicationTime } from "../publication-preview-model";

const size = 25;
const visibleMedia = { hiddenByReportId: null } as const;

async function readProfilePostPage(owner: string, mediaOnly: boolean, before: string | null, viewerId: string | null, friendsAudience: boolean) {
  const db = getNodeFriendsDb();
  if (!db) throw new Error("Base NodeFriends indisponible.");
  // Le lecteur provient de la session ; jamais de l’UUID du profil consulté.
  // Même règle que sur le détail : groupe ouvert lisible, groupe privé réservé à ses membres.
  const scope = {
    authorId: owner, hiddenByReportId: null, removedAt: null,
    ...(viewerId === null ? { groupId: null, audience: "PUBLIC" } : { OR: [
      { groupId: null, ...(!friendsAudience ? { audience: "PUBLIC" as const } : {}) },
      { group: { ready: true, OR: [{ visibility: "OPEN" }, { members: { some: { userId: viewerId } } }] } },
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
      id: true, body: true, audience: true, createdAt: true, editedAt: true,
      group: { select: { id: true, name: true, visibility: true, closureOwnerId: true } },
      publishedMedia: { where: visibleMedia, orderBy: { position: "asc" }, select: mediaPresentationSelection },
    },
  });
  const now = Date.now();
  const items = rows.slice(0, size).map(({ publishedMedia, editedAt, ...row }) => ({
    ...row, group: row.group ? { id: row.group.id, name: row.group.name, visibility: row.group.visibility, readOnly: Boolean(row.group.closureOwnerId) } : null,
    modified: Boolean(editedAt), createdAt: row.createdAt.toISOString(), timeLabel: publicationTime(row.createdAt.toISOString(), now),
    media: publishedMedia.map(part => presentedMedia(row.id, part)),
  }));
  return { items, previous: rows.length > size ? items[size - 1].id : null };
}

export const readOwnProfilePosts = (owner: string, mediaOnly: boolean, before: string | null) =>
  readProfilePostPage(owner, mediaOnly, before, owner, true);
export const readPublicProfilePosts = (owner: string, before: string | null) =>
  readProfilePostPage(owner, false, before, null, false);
export const readConnectedProfilePosts = (
  owner: string, viewerId: string, friendsAudience: boolean, mediaOnly: boolean, before: string | null,
) => readProfilePostPage(owner, mediaOnly, before, viewerId, friendsAudience);

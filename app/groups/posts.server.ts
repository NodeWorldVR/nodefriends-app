import { closedProfiles } from "../closure/repository.server";
import { publicationTime } from "../publication-preview-model";
import { publicationId } from "../publications/audience";
import { publishedMediaUrl } from "../publications/media";
import { nodeWorldPublicationIdentity } from "../publications/repository.server";
import { canReadGroupPublication, type GroupRole, type GroupVisibility } from "./groups";
import { groupDatabase, type groupSession } from "./groups.server";

type Session = NonNullable<Awaited<ReturnType<typeof groupSession>>>;
const pageSize = 25;

export async function listGroupPosts(group: { id: string; visibility: GroupVisibility; role: GroupRole | null }, session: Session, before: string | null) {
  const db = groupDatabase();
  const identities = new Map<string, Awaited<ReturnType<typeof nodeWorldPublicationIdentity>>>();
  let cursor = before && publicationId.test(before) ? await db.nodeFriendsPublication.findFirst({
    where: { id: before, groupId: group.id, hiddenByReportId: null, removedAt: null }, select: { id: true, createdAt: true },
  }) : null;
  const items = [];
  const now = Date.now();
  for (;;) {
    const rows = await db.nodeFriendsPublication.findMany({
      where: { groupId: group.id, hiddenByReportId: null, removedAt: null, ...(cursor ? { OR: [
        { createdAt: { lt: cursor.createdAt } },
        { createdAt: cursor.createdAt, id: { lt: cursor.id } },
      ] } : {}) },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }], take: pageSize + 1,
      select: { id: true, body: true, authorId: true, createdAt: true, editedAt: true,
        publishedMedia: { where: { hiddenByReportId: null }, orderBy: { position: "asc" }, select: { position: true, kind: true } } },
    });
    const closed = await closedProfiles(rows.map(row => row.authorId), db);
    const authors = [...new Set(rows.map(row => row.authorId))].filter(id => !identities.has(id));
    for (let i = 0; i < authors.length; i += 8) {
      await Promise.all(authors.slice(i, i + 8).map(async id => {
        identities.set(id, await nodeWorldPublicationIdentity(session.auth.nodeWorldApi, session.viewer, id));
      }));
    }
    for (const row of rows) {
      if (closed.has(row.authorId)) continue;
      const identity = identities.get(row.authorId)!;
      if (!canReadGroupPublication(group.visibility, group.role, identity.access)) continue;
      const isShort = row.publishedMedia.some(media => media.kind === "SHORT");
      items.push({
        id: row.id, body: row.body, author: identity.label, timeLabel: publicationTime(row.createdAt.toISOString(), now),
        createdAt: row.createdAt.toISOString(), isShort, modified: Boolean(row.editedAt),
        media: isShort ? [] : row.publishedMedia.map(media => ({ ...media, url: publishedMediaUrl(row.id, media.position) })),
      });
      if (items.length > pageSize) break;
    }
    if (items.length > pageSize || rows.length < pageSize + 1) break;
    cursor = rows[rows.length - 1];
  }
  return { items: items.slice(0, pageSize), previous: items.length > pageSize ? items[pageSize - 1].id : null };
}

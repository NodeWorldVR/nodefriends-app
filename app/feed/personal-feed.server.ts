import { nodeWorldFriends } from "../friends/nodeworld-friends.server";
import { publicationTime } from "../publication-preview-model";
import { publicationId } from "../publications/audience";
import { nodeWorldPublicationIdentity, type PublicationViewer } from "../publications/repository.server";
import { getNodeFriendsDb } from "../sessions/prisma.server";
import { publishedMediaUrl } from "../publications/media";
import { feedPageHref, personalFeedAuthors, type FeedMode } from "./modes";

const pageSize = 30;

export async function readPersonalFeed(session: PublicationViewer, api: URL, before: string | null, mode: FeedMode) {
  const db = getNodeFriendsDb();
  if (!db) throw new Error("Base indisponible.");
  const [friendList, profile] = await Promise.all([
    nodeWorldFriends(api, session.idToken).listConfirmed().catch(() => null),
    nodeWorldPublicationIdentity(api, session, session.userId),
  ]);
  const authors = personalFeedAuthors(session.userId, friendList ?? []);
  const labels = new Map((friendList ?? []).map(friend => [friend.id, friend.username]));
  const cursor = before && publicationId.test(before)
    ? await db.nodeFriendsPublication.findFirst({
      where: { id: before, authorId: { in: authors } }, select: { id: true, createdAt: true },
    }) : null;

  // Une relation en attente ne figure pas dans /friends. Un blocage supprime l’amitié côté NodeWorld.
  // Une publication Public hors de ce périmètre reste lisible par son lien, pas dans ce fil.
  const posts = await db.nodeFriendsPublication.findMany({
    where: {
      authorId: { in: authors },
      publishedMedia: mode === "shorts" ? { some: { kind: "SHORT" } }
        : { none: { kind: "SHORT" }, ...(mode === "galerie" ? { some: {} } : {}) },
      ...(cursor ? { OR: [
        { createdAt: { lt: cursor.createdAt } },
        { createdAt: cursor.createdAt, id: { lt: cursor.id } },
      ] } : {}),
    },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    select: { id: true, authorId: true, audience: true, body: true, createdAt: true, publishedMedia: { orderBy: { position: "asc" }, ...(mode === "galerie" ? { take: 1 } : {}), select: { position: true, kind: true } } },
    take: pageSize + 1,
  });
  const now = Date.now();
  return {
    friendsAvailable: friendList !== null,
    previousLink: posts.length > pageSize ? feedPageHref(mode, posts[pageSize - 1].id) : null,
    posts: posts.slice(0, pageSize).map(post => {
      const createdAt = post.createdAt.toISOString();
      return {
        id: post.id, body: post.body, audience: post.audience, createdAt,
        media: post.publishedMedia.map(entry => ({ ...entry, url: publishedMediaUrl(post.id, entry.position) })),
        author: post.authorId === session.userId ? profile.label : labels.get(post.authorId) ?? "Membre NodeFriends",
        timeLabel: publicationTime(createdAt, now),
      };
    }),
  };
}

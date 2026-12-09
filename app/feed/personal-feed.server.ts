import { nodeWorldFriends } from "../friends/nodeworld-friends.server";
import { publicationTime } from "../publication-preview-model";
import { publicationId } from "../publications/audience";
import { genericAuthor, nodeWorldPublicationIdentity, type PublicationViewer } from "../publications/repository.server";
import { getNodeFriendsDb } from "../sessions/prisma.server";
import { publishedMediaUrl } from "../publications/media";
import { canSeeRepost, newestFirst } from "../publications/sharing";
import { feedPageHref, personalFeedAuthors, type FeedMode } from "./modes";

const pageSize = 30;
const selection = {
  id: true, authorId: true, audience: true, body: true, createdAt: true,
  publishedMedia: { orderBy: { position: "asc" as const }, select: { position: true, kind: true } },
} as const;
const orderBy = [{ createdAt: "desc" as const }, { id: "desc" as const }];
type Cursor = { id: string; createdAt: Date };

function after(cursor: Cursor | null) {
  return cursor ? { OR: [
    { createdAt: { lt: cursor.createdAt } },
    { createdAt: cursor.createdAt, id: { lt: cursor.id } },
  ] } : {};
}

export async function readPersonalFeed(session: PublicationViewer, api: URL, before: string | null, mode: FeedMode) {
  const db = getNodeFriendsDb();
  if (!db) throw new Error("Base indisponible.");
  const [friendList, profile] = await Promise.all([
    nodeWorldFriends(api, session.idToken).listConfirmed().catch(() => null),
    nodeWorldPublicationIdentity(api, session, session.userId),
  ]);
  const authors = personalFeedAuthors(session.userId, friendList ?? []);
  const labels = new Map((friendList ?? []).map(friend => [friend.id, friend.username]));
  const authorLabel = (id: string) => id === session.userId ? profile.label : labels.get(id) ?? genericAuthor;
  const cursorSelection = { id: true, createdAt: true } as const;
  const cursor = before && publicationId.test(before)
    ? await db.nodeFriendsPublication.findFirst({ where: { id: before, authorId: { in: authors } }, select: cursorSelection }) ??
      (mode === "classique" ? await db.nodeFriendsPublicationRepost.findFirst({
        where: { id: before, authorId: { in: authors } }, select: cursorSelection,
      }) : null)
    : null;
  const now = Date.now();

  if (mode !== "classique") {
    const posts = await db.nodeFriendsPublication.findMany({
      where: {
        authorId: { in: authors }, ...after(cursor),
        publishedMedia: mode === "shorts" ? { some: { kind: "SHORT" } } : { none: { kind: "SHORT" }, some: {} },
      },
      orderBy,
      select: { ...selection, publishedMedia: { ...selection.publishedMedia, ...(mode === "galerie" ? { take: 1 } : {}) } },
      take: pageSize + 1,
    });
    return {
      friendsAvailable: friendList !== null,
      previousLink: posts.length > pageSize ? feedPageHref(mode, posts[pageSize - 1].id) : null,
      posts: posts.slice(0, pageSize).map(post => ({
        id: post.id, body: post.body, audience: post.audience, createdAt: post.createdAt.toISOString(),
        author: authorLabel(post.authorId), timeLabel: publicationTime(post.createdAt.toISOString(), now),
        media: post.publishedMedia.map(entry => ({ ...entry, url: publishedMediaUrl(post.id, entry.position) })),
        repost: null,
      })),
    };
  }

  type Entry = {
    id: string; author: string; body: string; audience: "PUBLIC" | "FRIENDS"; createdAt: string; timeLabel: string;
    media: Array<{ position: number; kind: "PHOTO" | "MUSIC" | "VIDEO" | "SHORT"; url: string }>;
    repost: { originalId: string; author: string; body: string; isShort: boolean } | null;
  };
  const posts: Entry[] = [];
  const identities = new Map<string, Awaited<ReturnType<typeof nodeWorldPublicationIdentity>>>();
  const authorsSet = new Set(authors);
  let pageCursor = cursor;
  // Un repartage est limité au réseau de son auteur ET aux droits de l’original.
  // Chercher une page entière de lignes visibles, sans révéler les lignes écartées dans le curseur.
  for (;;) {
    const limit = pageSize + 1;
    const knownDenied = [...identities].filter(([, entry]) => entry.access === "blocked" || entry.access === "unverified").map(([id]) => id);
    const [regular, reposts] = await Promise.all([
      db.nodeFriendsPublication.findMany({
        where: { authorId: { in: authors }, publishedMedia: { none: { kind: "SHORT" } }, ...after(pageCursor) },
        select: selection, orderBy, take: limit,
      }),
      db.nodeFriendsPublicationRepost.findMany({
        where: {
          authorId: { in: authors }, ...after(pageCursor),
          original: {
            authorId: { notIn: knownDenied },
            OR: [{ audience: "PUBLIC" }, { authorId: { in: authors } }],
          },
        },
        select: { id: true, authorId: true, body: true, createdAt: true, original: { select: selection } },
        orderBy, take: limit,
      }),
    ]);
    const batch = [...regular, ...reposts].sort(newestFirst).slice(0, limit);
    const unknownAuthors = [...new Set(batch.flatMap(row => {
      if (!("original" in row)) return [];
      const id = row.original.authorId;
      return authorsSet.has(id) || identities.has(id) ? [] : [id];
    }))];
    for (let i = 0; i < unknownAuthors.length; i += 8) {
      await Promise.all(unknownAuthors.slice(i, i + 8).map(async id => {
        identities.set(id, await nodeWorldPublicationIdentity(api, session, id));
      }));
    }
    for (const row of batch) {
      const createdAt = row.createdAt.toISOString();
      const entry = { id: row.id, author: authorLabel(row.authorId), body: row.body, createdAt, timeLabel: publicationTime(createdAt, now) };
      if ("original" in row) {
        const original = row.original;
        const identity = identities.get(original.authorId);
        const access = original.authorId === session.userId ? "author" : authorsSet.has(original.authorId) ? "friend" : identity?.access ?? "unverified";
        if (!canSeeRepost(authorsSet.has(row.authorId), original.audience, access)) continue;
        const isShort = original.publishedMedia.some(media => media.kind === "SHORT");
        posts.push({
          ...entry, audience: original.audience,
          media: isShort ? [] : original.publishedMedia.map(media => ({ ...media, url: publishedMediaUrl(original.id, media.position) })),
          repost: { originalId: original.id, author: identity?.label ?? authorLabel(original.authorId), body: original.body, isShort },
        });
      } else {
        posts.push({ ...entry, audience: row.audience, repost: null,
          media: row.publishedMedia.map(media => ({ ...media, url: publishedMediaUrl(row.id, media.position) })) });
      }
      if (posts.length > pageSize) break;
    }
    if (posts.length > pageSize || batch.length < limit) break;
    pageCursor = batch[batch.length - 1];
  }
  return {
    friendsAvailable: friendList !== null,
    previousLink: posts.length > pageSize ? feedPageHref(mode, posts[pageSize - 1].id) : null,
    posts: posts.slice(0, pageSize),
  };
}

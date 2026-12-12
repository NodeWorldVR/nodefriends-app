import { reconcileBlockedFollows } from "../follows/repository.server";
import { closedProfiles } from "../closure/repository.server";
import { nodeWorldFriends } from "../friends/nodeworld-friends.server";
import { publicationTime } from "../publication-preview-model";
import { canReadPersonalPublication, publicationId } from "../publications/audience";
import { genericAuthor, nodeWorldPublicationIdentity, type PublicationViewer } from "../publications/repository.server";
import { getNodeFriendsDb } from "../sessions/prisma.server";
import { mediaPresentationSelection, presentedMedia, type PublishedMedia } from "../publications/media";
import { canSeeRepost, newestFirst } from "../publications/sharing";
import { canReadGroupPublication } from "../groups/groups";
import { feedPageHref, personalFeedAuthors, type FeedMode } from "./modes";

import { feedPageSize } from "./updates";
const selection = {
  id: true, authorId: true, audience: true, body: true, createdAt: true, editedAt: true,
  group: { select: { id: true, visibility: true, name: true, closureOwnerId: true } },
  publishedMedia: { where: { hiddenByReportId: null }, orderBy: { position: "asc" as const }, select: mediaPresentationSelection },
} as const;
const orderBy = [{ createdAt: "desc" as const }, { id: "desc" as const }];
type Cursor = { id: string; createdAt: Date };

function after(cursor: Cursor | null) {
  return cursor ? { OR: [
    { createdAt: { lt: cursor.createdAt } },
    { createdAt: cursor.createdAt, id: { lt: cursor.id } },
  ] } : {};
}

export async function feedSnapshotTime() {
  const db = getNodeFriendsDb();
  if (!db) throw new Error("Base indisponible.");
  const [row] = await db.$queryRaw<{ seenAt: Date }[]>`SELECT CURRENT_TIMESTAMP(3) AS "seenAt"`;
  return row.seenAt.getTime();
}

export async function readPersonalFeed(session: PublicationViewer, api: URL, before: string | null, mode: FeedMode,
  probe?: { since: Date; exclude: readonly string[]; signal: AbortSignal }) {
  const db = getNodeFriendsDb();
  if (!db) throw new Error("Base indisponible.");
  const probeSignal = probe?.signal;
  const fetcher: typeof fetch = probeSignal ? (input, init) => fetch(input, { ...init,
    signal: init?.signal ? AbortSignal.any([probeSignal, init.signal]) : probeSignal,
  }) : fetch;
  const [friendList, profile] = await Promise.all([
    nodeWorldFriends(api, session.idToken, fetcher).listConfirmed().catch(() => null),
    nodeWorldPublicationIdentity(api, session, session.userId, fetcher),
  ]);
  probeSignal?.throwIfAborted();
  const authors = personalFeedAuthors(session.userId, friendList ?? []);
  if (!probe) await reconcileBlockedFollows(session, api);
  const follows = (await db.nodeFriendsFollow.findMany({
    where: { followerId: session.userId, acceptedAt: { not: null }, followedId: { notIn: authors } },
    select: { followedId: true },
  })).map(row => row.followedId);
  const followedSet = new Set(follows);
  const friendSummaries = new Map((friendList ?? []).map(friend => [friend.id, friend]));
  const authorLabel = (id: string) => id === session.userId ? profile.label : friendSummaries.get(id)?.username ?? genericAuthor;
  const cursorSelection = { id: true, createdAt: true } as const;
  const source = { hiddenByReportId: null, removedAt: null, OR: [
    { groupId: null, authorId: { in: authors } },
    { groupId: null, audience: "PUBLIC" as const, authorId: { in: follows } },
    { group: { ready: true, members: { some: { userId: session.userId } } } },
  ] };
  const cursor = before && publicationId.test(before)
    ? await db.nodeFriendsPublication.findFirst({ where: { id: before, ...source }, select: cursorSelection }) ??
      (mode === "classique" ? await db.nodeFriendsPublicationRepost.findFirst({
        where: { id: before, authorId: { in: authors }, original: { groupId: null, hiddenByReportId: null, removedAt: null } }, select: cursorSelection,
      }) : null)
    : null;
  const now = Date.now();
  const bounds = probe ? { createdAt: { gte: probe.since }, id: { notIn: [...probe.exclude] } } : {};
  const pageSize = probe ? 1 : feedPageSize;
  const format = mode === "shorts" ? { some: { kind: "SHORT" as const, hiddenByReportId: null } }
    : { none: { kind: "SHORT" as const }, ...(mode === "galerie" ? { some: { hiddenByReportId: null } } : {}) };
  type Entry = {
    id: string; author: string; avatar?: string | null; body: string; audience: "PUBLIC" | "FRIENDS"; createdAt: string; timeLabel: string; modified: boolean;
    media: PublishedMedia[];
    repost: { originalId: string; author: string; body: string; isShort: boolean } | null;
    group: { id: string; name: string; visibility: "OPEN" | "PRIVATE"; readOnly: boolean } | null;
  };
  const posts: Entry[] = [];
  const identities = new Map<string, Awaited<ReturnType<typeof nodeWorldPublicationIdentity>>>();
  const authorsSet = new Set(authors);
  let pageCursor = cursor;
  // Un repartage est limité au réseau de son auteur ET aux droits de l’original.
  // Chercher une page entière de lignes visibles, sans révéler les lignes écartées dans le curseur.
  for (;;) {
    probeSignal?.throwIfAborted();
    const limit = probe ? 16 : pageSize + 1;
    const knownDenied = [...identities].filter(([, entry]) => entry.access === "blocked" || entry.access === "unverified").map(([id]) => id);
    const [regular, reposts] = await Promise.all([
      db.nodeFriendsPublication.findMany({
        where: { AND: [source, after(pageCursor)], ...bounds, publishedMedia: format },
        select: { ...selection, publishedMedia: { ...selection.publishedMedia, ...(mode === "galerie" ? { take: 1 } : {}) } },
        orderBy, take: limit,
      }),
      mode === "classique" ? db.nodeFriendsPublicationRepost.findMany({
        where: {
          authorId: { in: authors }, ...after(pageCursor), ...bounds,
          original: {
            groupId: null, hiddenByReportId: null, removedAt: null, authorId: { notIn: knownDenied },
            OR: [{ audience: "PUBLIC" }, { authorId: { in: authors } }],
          },
        },
        select: { id: true, authorId: true, body: true, createdAt: true, original: { select: selection } },
        orderBy, take: limit,
      }) : Promise.resolve([]),
    ]);
    const batch = [...regular, ...reposts].sort(newestFirst).slice(0, limit);
    const closed = await closedProfiles(batch.flatMap(row => "original" in row ? [row.authorId, row.original.authorId] : [row.authorId]), db);
    const unknownAuthors = [...new Set(batch.flatMap(row => {
      const id = "original" in row ? row.original.authorId : row.group || followedSet.has(row.authorId) ? row.authorId : null;
      if (!id) return [];
      return authorsSet.has(id) || identities.has(id) ? [] : [id];
    }))];
    for (let i = 0; i < unknownAuthors.length; i += 8) {
      await Promise.all(unknownAuthors.slice(i, i + 8).map(async id => {
        identities.set(id, await nodeWorldPublicationIdentity(api, session, id, fetcher));
      }));
    }
    probeSignal?.throwIfAborted();
    for (const row of batch) {
      if (closed.has(row.authorId) || ("original" in row && closed.has(row.original.authorId))) continue;
      const createdAt = row.createdAt.toISOString();
      const entry = { id: row.id, author: authorLabel(row.authorId), avatar: friendSummaries.get(row.authorId)?.profileImageUrl ?? null, body: row.body, createdAt, timeLabel: publicationTime(createdAt, now), modified: "original" in row ? Boolean(row.original.editedAt) : Boolean(row.editedAt) };
      if ("original" in row) {
        const original = row.original;
        const identity = identities.get(original.authorId);
        const access = original.authorId === session.userId ? "author" : authorsSet.has(original.authorId) ? "friend" : identity?.access ?? "unverified";
        if (!canSeeRepost(authorsSet.has(row.authorId), original.audience, access)) continue;
        const isShort = original.publishedMedia.some(media => media.kind === "SHORT");
        posts.push({
          ...entry, audience: original.audience, group: null,
          media: isShort ? [] : original.publishedMedia.map(media => presentedMedia(original.id, media)),
          repost: { originalId: original.id, author: identity?.label ?? authorLabel(original.authorId), body: original.body, isShort },
        });
      } else {
        const identity = identities.get(row.authorId);
        if (row.group) {
          const access = row.authorId === session.userId ? "author" : authorsSet.has(row.authorId) ? "friend" : identity?.access ?? "unverified";
          if (!canReadGroupPublication(row.group.visibility, "MEMBER", access)) continue;
        } else if (followedSet.has(row.authorId) &&
          !canReadPersonalPublication(row.audience, identity?.access ?? "unverified")) continue;
        posts.push({ ...entry, author: identity?.label ?? entry.author, audience: row.audience, group: row.group ? { id: row.group.id, name: row.group.name, visibility: row.group.visibility, readOnly: Boolean(row.group.closureOwnerId) } : null, repost: null,
          media: row.publishedMedia.map(media => presentedMedia(row.id, media)) });
      }
      if (posts.length > pageSize || (probe && posts.length)) break;
    }
    if (posts.length > pageSize || (probe && posts.length) || batch.length < limit) break;
    pageCursor = batch[batch.length - 1];
  }
  return {
    friendsAvailable: friendList !== null,
    previousLink: posts.length > pageSize ? feedPageHref(mode, posts[pageSize - 1].id) : null,
    posts: posts.slice(0, pageSize),
  };
}

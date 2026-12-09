import { lockReadablePublication, type AuthorizedPublication } from "./repository.server";
import { getNodeFriendsDb } from "../sessions/prisma.server";
import type { ReactionKind, ReactionSummary } from "./reactions";

function database() {
  const db = getNodeFriendsDb();
  if (!db) throw new Response("Réactions indisponibles.", { status: 503 });
  return db;
}

export async function readReactionSummaries(publicationIds: string[], userId: string) {
  const summaries = new Map<string, ReactionSummary>();
  if (!publicationIds.length) return summaries;
  const db = database();
  const [counts, mine] = await db.$transaction([
    db.nodeFriendsPublicationReaction.groupBy({
      by: ["publicationId"], where: { publicationId: { in: publicationIds } }, _count: { _all: true },
    }),
    db.nodeFriendsPublicationReaction.findMany({
      where: { userId, publicationId: { in: publicationIds } }, select: { publicationId: true, kind: true },
    }),
  ], { isolationLevel: "RepeatableRead" });
  const own = new Map(mine.map(row => [row.publicationId, row.kind]));
  for (const row of counts) summaries.set(row.publicationId, { total: row._count._all, own: own.get(row.publicationId) ?? null });
  return summaries;
}

export async function writeReaction(post: AuthorizedPublication, userId: string, kind: ReactionKind | null) {
  return database().$transaction(async tx => {
    if (!await lockReadablePublication(tx, post, userId)) return false;
    const publicationId = post.id;
    if (!kind) {
      await tx.nodeFriendsPublicationReaction.deleteMany({ where: { publicationId, userId } });
    } else {
      await tx.nodeFriendsPublicationReaction.upsert({
        where: { publicationId_userId: { publicationId, userId } },
        create: { publicationId, userId, kind },
        update: { kind },
      });
    }
    return true;
  });
}

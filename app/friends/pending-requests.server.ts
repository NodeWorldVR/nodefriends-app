import type { PrismaClient } from "../generated/prisma/client.js";
import { NodeWorldFriendsError } from "./nodeworld-friends.server";

type ReplayResult = "sent" | "stopped" | "skipped" | "held";

export function replayDisposition(error: unknown): "wait" | "reject" | "unconfirmed" {
  if (!(error instanceof NodeWorldFriendsError)) return "unconfirmed";
  if (error.waitlisted || error.status === 401 || error.status === 429) return "wait";
  if (error.status >= 400 && error.status < 500) return "reject";
  return "unconfirmed";
}

export function pendingFriendRequests(db: PrismaClient) {
  const table = db.nodeFriendsPendingFriendRequest;
  return {
    list(userId: string) {
      return table.findMany({
        where: { userId },
        select: { recipientUsername: true, state: true },
        orderBy: [{ createdAt: "asc" }, { recipientUsername: "asc" }],
      });
    },
    async save(userId: string, recipientUsername: string) {
      await table.createMany({ data: { userId, recipientUsername }, skipDuplicates: true });
    },
    async clear(userId: string, recipientUsername: string) {
      return (await table.deleteMany({ where: { userId, recipientUsername } })).count > 0;
    },
    async replay(userId: string, send: (username: string) => Promise<unknown>) {
      const queued = await table.findMany({
        where: { userId, state: "WAITING" },
        select: { recipientUsername: true },
        orderBy: [{ createdAt: "asc" }, { recipientUsername: "asc" }],
      });
      let sent = 0;
      for (const { recipientUsername } of queued) {
        const outcome = await db.$transaction(async (tx): Promise<ReplayResult> => {
          // Un seul onglet peut transmettre cette demande ; pas de verrou sur une autre personne.
          const locked = await tx.$queryRaw<{ recipient_username: string }[]>`
            SELECT recipient_username FROM nodefriends_pending_friend_requests
            WHERE user_id = ${userId}::uuid AND recipient_username = ${recipientUsername} AND state = 'WAITING'
            FOR UPDATE SKIP LOCKED
          `;
          if (locked.length !== 1) return "skipped";
          const where = { userId_recipientUsername: { userId, recipientUsername } };
          try {
            await send(recipientUsername);
          } catch (error) {
            const disposition = replayDisposition(error);
            if (disposition === "wait") return "stopped";
            await tx.nodeFriendsPendingFriendRequest.update({
              where, data: { state: disposition === "reject" ? "REJECTED" : "UNCONFIRMED" },
            });
            return "held";
          }
          await tx.nodeFriendsPendingFriendRequest.delete({ where });
          return "sent";
        }, { timeout: 10_000 });
        if (outcome === "sent") sent++;
        if (outcome === "stopped") break;
      }
      return sent;
    },
  };
}

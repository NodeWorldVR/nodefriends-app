import type { Prisma } from "../generated/prisma/client";
import { getNodeFriendsDb } from "../sessions/prisma.server";
import { queuedRequestAfterBlock, type BlockParty } from "./pending-block";

type PendingRow = { userId: string; username: string };

export async function reconcilePendingBlock(
  actor: BlockParty, target: BlockParty, confirm: () => Promise<boolean>,
) {
  const db = getNodeFriendsDb();
  if (!db) throw new Error("Demandes locales indisponibles.");
  return db.$transaction(async tx => {
    // Même verrou de ligne que le rejeu de la demande. Les deux sens sont verrouillés
    // dans le même ordre, y compris si les deux membres se bloquent en même temps.
    const queued = await tx.$queryRaw<PendingRow[]>`
      SELECT user_id::text AS "userId", recipient_username AS username
      FROM nodefriends_pending_friend_requests
      WHERE state IN ('WAITING', 'PAUSED_BLOCK') AND (
        (user_id = ${actor.id}::uuid AND lower(recipient_username) = lower(${target.username}))
        OR (user_id = ${target.id}::uuid AND lower(recipient_username) = lower(${actor.username}))
      )
      ORDER BY user_id, recipient_username FOR UPDATE
    `;
    const confirmed = await confirm();
    await updateLockedRequests(tx, queued, actor, target, confirmed);
    return confirmed;
  }, { maxWait: 5_000, timeout: 18_000 });
}

async function updateLockedRequests(tx: Prisma.TransactionClient, rows: PendingRow[], actor: BlockParty, target: BlockParty, confirmed: boolean) {
  for (const row of rows) {
    const where = { userId: row.userId, recipientUsername: row.username };
    const canonical = row.userId === actor.id.toLowerCase() ? target.username : actor.username;
    if (queuedRequestAfterBlock(row.username, canonical, confirmed) === "cancel") {
      await tx.nodeFriendsPendingFriendRequest.deleteMany({ where });
    } else {
      await tx.nodeFriendsPendingFriendRequest.updateMany({ where: { ...where, state: "WAITING" }, data: { state: "PAUSED_BLOCK" } });
    }
  }
}

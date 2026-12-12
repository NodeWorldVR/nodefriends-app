import { randomUUID } from "node:crypto";
import type { Prisma } from "../generated/prisma/client";
import { kinds, type AlertEvent } from "./events";

export async function publishAlert(tx: Prisma.TransactionClient, recipient: string | null | undefined, event: AlertEvent) {
  if (!recipient || event.actorId === recipient) return false;
  const category = kinds[event.kind][0];
  const count = await tx.$executeRaw`
    INSERT INTO nodefriends_notifications (id, recipient_id, kind, event_id, target_id, actor_id)
    SELECT ${randomUUID()}::uuid, ${recipient}::uuid, ${event.kind}, ${event.eventId}::uuid,
           ${event.targetId}::uuid, ${event.actorId ?? null}::uuid
    WHERE NOT EXISTS (
      SELECT 1 FROM nodefriends_notification_preferences
      WHERE user_id = ${recipient}::uuid AND category = ${category} AND NOT enabled
    )
    ON CONFLICT (recipient_id, kind, event_id) DO NOTHING
  `;
  return count === 1;
}

import { actionLimits, ActionLimitReached, limitWait, type LimitedAction } from "./limits";
import type { Prisma } from "../generated/prisma/client";

async function checkLimit(db: Prisma.TransactionClient, actor: string, kind: LimitedAction) {
  const { seconds, maximum } = actionLimits[kind];
  const [clock] = await db.$queryRaw<{ now: Date }[]>`SELECT clock_timestamp()::timestamptz(3) as now`;
  const start = new Date(clock.now.getTime() - seconds * 1000);
  const recent = await db.nodeFriendsActionUsage.findMany({
    where: { userId: actor, kind, occurredAt: { gt: start } },
    orderBy: [{ occurredAt: "desc" }, { id: "desc" }], take: maximum,
    select: { occurredAt: true },
  });
  const wait = limitWait(kind, recent.length, recent.at(-1)?.occurredAt, clock.now);
  if (wait) throw new ActionLimitReached(kind, wait);
  return clock.now;
}

// Évite la préparation de médias quand la limite est déjà atteinte.
// Le contrôle décisif, après préparation, reste atomique.
export async function checkPublicationBudget(db: Prisma.TransactionClient, actor: string) {
  await checkLimit(db, actor, "publication");
}

export async function consumeActionBudget(tx: Prisma.TransactionClient, actor: string, kind: LimitedAction) {
  const key = "nodefriends:rate:" + kind + ":" + actor;
  await tx.$queryRaw`SELECT 1::integer AS locked FROM pg_advisory_xact_lock(hashtextextended(${key}::text, 0))`;
  const occurredAt = await checkLimit(tx, actor, kind);
  await tx.nodeFriendsActionUsage.create({ data: { userId: actor, kind, occurredAt }, select: { id: true } });
}

export async function purgeExpiredActionUsage(db: Prisma.TransactionClient) {
  return db.$executeRaw`
    DELETE FROM nodefriends_action_usage
    WHERE occurred_at <= clock_timestamp() - interval '1 hour'
  `;
}

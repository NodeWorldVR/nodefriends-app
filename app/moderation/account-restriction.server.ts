import type { PrismaClient } from "../generated/prisma/client";

export function activeSuspensions(db: Pick<PrismaClient, "nodeFriendsReport">, subjectId: string, now = new Date()) {
  return db.nodeFriendsReport.findMany({
    where: { subjectId, decision: "suspend", liftedAt: null, OR: [{ suspendedUntil: null }, { suspendedUntil: { gt: now } }] },
    select: { decisionReason: true, decidedAt: true, suspendedUntil: true },
    orderBy: { decidedAt: "desc" },
  });
}

export async function nodeFriendsAccessSuspended(db: Pick<PrismaClient, "nodeFriendsReport">, subjectId: string, now = new Date()) {
  return Boolean(await db.nodeFriendsReport.findFirst({
    where: { subjectId, decision: "suspend", liftedAt: null, OR: [{ suspendedUntil: null }, { suspendedUntil: { gt: now } }] },
    select: { id: true },
  }));
}

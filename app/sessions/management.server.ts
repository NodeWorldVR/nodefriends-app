import type { PrismaClient } from "../generated/prisma/client.js";
import { sessionsPageSize, sessionTarget } from "./management";

const activeFor = (userId: string, now: Date) => ({
  userId, renewableUntil: { gt: now }, credentialCiphertext: { not: null },
});
const sessionOpened = { issuedAt: true } as const;

export async function listManagedSessions(db: PrismaClient, userId: string, currentHash: string, page: number, now = new Date()) {
  const scope = activeFor(userId, now);
  const [current, rows] = await db.$transaction([
    db.nodeFriendsSession.findFirst({ where: { ...scope, tokenHash: currentHash }, select: sessionOpened }),
    db.nodeFriendsSession.findMany({
      where: { ...scope, tokenHash: { not: currentHash } },
      select: { managementId: true, ...sessionOpened },
      orderBy: [{ issuedAt: "desc" }, { managementId: "desc" }],
      skip: (page - 1) * sessionsPageSize, take: sessionsPageSize + 1,
    }),
  ]);
  if (!current) return null;
  return { current, others: rows.slice(0, sessionsPageSize), more: rows.length > sessionsPageSize, page } as const;
}

export async function revokeManagedSession(db: PrismaClient, userId: string, currentHash: string, requested: unknown) {
  const id = sessionTarget(requested);
  if (!id) return false;
  return db.$transaction(async tx => {
    // Même ordre de verrouillage si deux sessions tentent de se fermer l’une l’autre.
    // Ne jamais verrouiller une session d’un autre titulaire, ni transmettre son existence.
    const rows = await tx.$queryRaw<{ tokenHash: string; managementId: string; active: boolean }[]>`
      SELECT token_hash AS "tokenHash", management_id AS "managementId",
        (renewable_until > clock_timestamp() AND credential_ciphertext IS NOT NULL) IS TRUE AS active
      FROM nodefriends_sessions
      WHERE user_id = ${userId}::uuid AND (token_hash = ${currentHash} OR management_id = ${id}::uuid)
      ORDER BY token_hash FOR UPDATE
    `;
    if (!rows.some(row => row.active && row.tokenHash === currentHash) ||
        !rows.some(row => row.active && row.managementId === id && row.tokenHash !== currentHash)) return false;
    const { count } = await tx.nodeFriendsSession.deleteMany({
      where: { ...activeFor(userId, new Date()), managementId: id, tokenHash: { not: currentHash } },
    });
    return count === 1;
  });
}

// Identité déjà authentifiée à l’ouverture du flux ; vérifie uniquement la session locale,
// sans renouveler Cognito ni faire d’appel Messenger pour chaque signal reçu.
export async function managedSessionStillOpen(db: PrismaClient, userId: string, tokenHash: string) {
  return Boolean(await db.nodeFriendsSession.findFirst({
    where: { ...activeFor(userId, new Date()), tokenHash }, select: { issuedAt: true },
  }));
}

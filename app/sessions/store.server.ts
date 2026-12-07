import { createHash, randomBytes } from "node:crypto";
import { Prisma, type PrismaClient } from "../generated/prisma/client.js";
import type { CognitoAuthorizationTransaction } from "../cognito-oidc.server";

const opaquePattern = /^[A-Za-z0-9_-]{43}$/;
const newToken = () => randomBytes(32).toString("base64url");
const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

function requireFutureExpiry(expiresAt: Date, now: Date) {
  if (!Number.isFinite(expiresAt.getTime()) || expiresAt <= now) {
    throw new Error("Une expiration future doit être fournie.");
  }
}

export function createNodeFriendsSessionStore(
  prisma: Pick<PrismaClient, "nodeFriendsSession" | "nodeFriendsOidcTransaction">,
  getNow: () => Date = () => new Date(),
) {
  return {
    async issueSession(userId: string, expiresAt: Date) {
      requireFutureExpiry(expiresAt, getNow());
      const token = newToken();
      await prisma.nodeFriendsSession.create({ data: { tokenHash: hashToken(token), userId, expiresAt } });
      return token;
    },

    async readSession(token: string | null | undefined) {
      if (!token || !opaquePattern.test(token)) return null;
      return prisma.nodeFriendsSession.findFirst({
        where: { tokenHash: hashToken(token), expiresAt: { gt: getNow() } },
        select: { userId: true, expiresAt: true },
      });
    },

    async revokeSession(token: string | null | undefined) {
      if (!token || !opaquePattern.test(token)) return;
      await prisma.nodeFriendsSession.deleteMany({ where: { tokenHash: hashToken(token) } });
    },

    async beginTransaction(transaction: CognitoAuthorizationTransaction, expiresAt: Date, returnPath?: string) {
      requireFutureExpiry(expiresAt, getNow());
      if (!transaction.state || !transaction.nonce || !transaction.codeVerifier) {
        throw new Error("Transaction OIDC incomplète.");
      }
      const token = newToken();
      await prisma.nodeFriendsOidcTransaction.create({
        data: { ...transaction, expiresAt, returnPath, tokenHash: hashToken(token) },
      });
      return token;
    },

    async consumeTransaction(token: string | null | undefined): Promise<(CognitoAuthorizationTransaction & { returnPath?: string }) | null> {
      if (!token || !opaquePattern.test(token)) return null;
      try {
        const { returnPath, ...transaction } = await prisma.nodeFriendsOidcTransaction.delete({
          where: { tokenHash: hashToken(token), expiresAt: { gt: getNow() } },
          select: { state: true, nonce: true, codeVerifier: true, returnPath: true },
        });
        return returnPath ? { ...transaction, returnPath } : transaction;
      } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") return null;
        throw error;
      }
    },
  };
}

import { createHash, randomBytes } from "node:crypto";
import type { Configuration } from "openid-client";
import type { PrismaClient } from "../generated/prisma/client.js";
import { openSession, sealSession } from "./cipher.server";
import { renewCognitoSessionIfNeeded, type CognitoSessionTokens } from "./cognito-renewal.server";

const opaquePattern = /^[A-Za-z0-9_-]{43}$/;
const hash = (token: string) => createHash("sha256").update(token).digest("hex");

export function createRenewableSessionStore(db: PrismaClient, key: Buffer, now = () => new Date()) {
  async function readSession(token: string | null, oidc: () => Promise<Configuration>, includeIdentity = false) {
    if (!token || !opaquePattern.test(token)) return null;
    const tokenHash = hash(token);
    return db.$transaction(async tx => {
      // Sérialise le renouvellement et sa rotation, y compris entre deux instances.
      await tx.$queryRaw`SELECT token_hash FROM nodefriends_sessions WHERE token_hash = ${tokenHash} FOR UPDATE`;
      const row = await tx.nodeFriendsSession.findUnique({ where: { tokenHash } });
      if (!row?.credentialCiphertext || !row.renewableUntil) return null;
      const { userId } = row;
      if (row.renewableUntil <= now() || !await tx.nodeFriendsBetaInvite.findUnique({ where: { userId } })) {
        await tx.nodeFriendsSession.delete({ where: { tokenHash } });
        return null;
      }
      const binding = tokenHash + ":" + userId;
      if (row.expiresAt > now()) {
        return { userId, idToken: includeIdentity ? openSession(key, binding, row.credentialCiphertext).idToken : undefined };
      }
      const old = openSession(key, binding, row.credentialCiphertext);
      const result = await renewCognitoSessionIfNeeded(await oidc(), old, now());
      if (result.kind === "sign-in-required" || result.kind === "signed-out") {
        await tx.nodeFriendsSession.delete({ where: { tokenHash } });
        return null;
      }
      await tx.nodeFriendsSession.update({ where: { tokenHash }, data: {
        expiresAt: result.tokens.idTokenExpiresAt, credentialCiphertext: sealSession(key, binding, result.tokens),
      } });
      return { userId, idToken: includeIdentity ? result.tokens.idToken : undefined };
    }, { timeout: 20_000 });
  }

  return {
    async issue(userId: string, tokens: CognitoSessionTokens, renewableUntil: Date) {
      if (!tokens.refreshToken || !Number.isFinite(renewableUntil.getTime()) || renewableUntil <= now() ||
          !Number.isFinite(tokens.idTokenExpiresAt.getTime()) || tokens.idTokenExpiresAt <= now()) {
        throw new Error("Aucune durée de renouvellement valide pour cette session.");
      }
      const token = randomBytes(32).toString("base64url");
      const tokenHash = hash(token);
      const credentialCiphertext = sealSession(key, tokenHash + ":" + userId, tokens);
      await db.nodeFriendsSession.create({ data: {
        tokenHash, userId, credentialCiphertext, renewableUntil, expiresAt: tokens.idTokenExpiresAt,
      } });
      return token;
    },

    async read(token: string | null, oidc: () => Promise<Configuration>) {
      const session = await readSession(token, oidc);
      return session ? { userId: session.userId } : null;
    },

    async readIdentity(token: string | null, oidc: () => Promise<Configuration>) {
      const session = await readSession(token, oidc, true);
      return session?.idToken ? { userId: session.userId, idToken: session.idToken } : null;
    },
  };
}

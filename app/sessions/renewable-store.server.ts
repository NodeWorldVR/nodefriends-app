import { createHash, randomBytes } from "node:crypto";
import type { Configuration } from "openid-client";
import type { PrismaClient } from "../generated/prisma/client.js";
import { openSession, sealSession } from "./cipher.server";
import { renewCognitoSessionIfNeeded, type CognitoSessionTokens } from "./cognito-renewal.server";

const opaquePattern = /^[A-Za-z0-9_-]{43}$/;
const hash = (token: string) => createHash("sha256").update(token).digest("hex");
export const sessionHashForToken = (token: string | null) => token && opaquePattern.test(token) ? hash(token) : null;

export function createRenewableSessionStore(db: PrismaClient, key: Buffer, now = () => new Date()) {
  async function readSession(hash: string | null, oidc: () => Promise<Configuration>, includeIdentity = false, expectedOwner?: string) {
    if (!hash || !/^[a-f0-9]{64}$/.test(hash)) return null;
    const tokenHash = hash;
    return db.$transaction(async tx => {
      // Sérialise le renouvellement et sa rotation, y compris entre deux instances.
      await tx.$queryRaw`SELECT token_hash FROM nodefriends_sessions WHERE token_hash = ${tokenHash} FOR UPDATE`;
      const row = await tx.nodeFriendsSession.findUnique({ where: { tokenHash } });
      if (!row?.credentialCiphertext || !row.renewableUntil || (expectedOwner && row.userId !== expectedOwner)) return null;
      const { userId } = row;
      if (row.renewableUntil <= now() || !await tx.nodeFriendsBetaInvite.findUnique({ where: { userId } })) {
        await tx.nodeFriendsSession.delete({ where: { tokenHash } });
        return null;
      }
      const binding = tokenHash + ":" + userId;
      if (row.expiresAt > now()) {
        return { userId, issuedAt: row.issuedAt, idToken: includeIdentity ? openSession(key, binding, row.credentialCiphertext).idToken : undefined };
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
      return { userId, issuedAt: row.issuedAt, idToken: includeIdentity ? result.tokens.idToken : undefined };
    }, { timeout: 20_000 });
  }

  async function issueSession(userId: string, tokens: CognitoSessionTokens, renewableUntil: Date, memberDestination?: string) {
    if (!tokens.refreshToken || !Number.isFinite(renewableUntil.getTime()) || renewableUntil <= now() ||
        !Number.isFinite(tokens.idTokenExpiresAt.getTime()) || tokens.idTokenExpiresAt <= now()) {
      throw new Error("Aucune durée de renouvellement valide pour cette session.");
    }
    const token = randomBytes(32).toString("base64url");
    const tokenHash = hash(token);
    const credentialCiphertext = sealSession(key, tokenHash + ":" + userId, tokens);
    const data = { tokenHash, userId, credentialCiphertext, renewableUntil, expiresAt: tokens.idTokenExpiresAt };
    if (memberDestination === undefined) {
      await db.nodeFriendsSession.create({ data });
      return { token, firstLogin: false };
    }
    return db.$transaction(async tx => {
      const { count } = await tx.nodeFriendsFirstLogin.createMany({ data: { userId }, skipDuplicates: true });
      await tx.nodeFriendsSession.create({ data: { ...data, welcomeDestination: count ? memberDestination : null } });
      return { token, firstLogin: count === 1 };
    });
  }

  return {
    async issue(userId: string, tokens: CognitoSessionTokens, renewableUntil: Date) {
      return (await issueSession(userId, tokens, renewableUntil)).token;
    },
    issueFromLogin: issueSession,

    async read(token: string | null, oidc: () => Promise<Configuration>) {
      const session = await readSession(sessionHashForToken(token), oidc);
      return session ? { userId: session.userId } : null;
    },

    // Pour la tâche serveur, jamais comme moyen d’authentification HTTP.
    async readExportIdentity(tokenHash: string, owner: string, oidc: () => Promise<Configuration>) {
      const session = await readSession(tokenHash, oidc, true, owner);
      return session?.idToken ?? null;
    },

    async readIdentity(token: string | null, oidc: () => Promise<Configuration>) {
      const session = await readSession(sessionHashForToken(token), oidc, true);
      return session?.idToken ? { userId: session.userId, issuedAt: session.issuedAt, idToken: session.idToken } : null;
    },
  };
}

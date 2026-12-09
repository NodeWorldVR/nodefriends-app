import { startExportWorker } from "../exports/worker.server";
import { startModerationMaintenance } from "../moderation/maintenance.server";
import { activeSuspensions, nodeFriendsAccessSuspended } from "../moderation/account-restriction.server";
import { accountStatusPath } from "../moderation/decisions";
import { nodeWorldAdmin } from "../moderation/roles.server";
import { moderatorManagementPath } from "../moderation/paths";
import { authorizedPublication } from "../publications/repository.server";
import { pendingFriendRequests } from "../friends/pending-requests.server";
import type { Configuration } from "openid-client";
import { discoverCognitoOidc, exchangeNodeWorldSession, readCognitoOidcSettings } from "../cognito-oidc.server";
import { createBetaInviteStore, readNodeWorldApiUrl } from "./beta-access.server";
import { readSessionKey } from "./cipher.server";
import { nodeFriendsSessionCookie, readOpaqueCookie } from "./cookies.server";
import { createAuthHandlers } from "./http.server";
import { getNodeFriendsDb } from "./prisma.server";
import { createRenewableSessionStore } from "./renewable-store.server";
import { FEED_PATH } from "./return-path";
import { createNodeFriendsSessionStore } from "./store.server";

function seconds(name: string) {
  const value = process.env[name];
  if (!value || !/^[1-9][0-9]*$/.test(value) || !Number.isSafeInteger(Number(value)) ||
      Number(value) > Math.floor((8.64e15 - Date.now()) / 1_000)) throw new Error(name + " manquant ou invalide.");
  return Number(value);
}

function settings() {
  const oidcSettings = readCognitoOidcSettings();
  const apiBase = readNodeWorldApiUrl();
  const database = process.env.NODEFRIENDS_DATABASE_URL?.trim();
  if (!oidcSettings || !apiBase || !database) return null;
  const path = oidcSettings.redirectUri.pathname.replace(/\/+$/, "")?.toLowerCase() || "/";
  if (["/", FEED_PATH, "/amis", "/bibliotheque-medias", "/publications/creer", "/auth/start", "/auth/logout", accountStatusPath, moderatorManagementPath].includes(path)) throw new Error("URL de retour OIDC réservée.");
  return {
    oidcSettings, apiBase, database,
    key: readSessionKey(process.env.NODEFRIENDS_SESSION_KEY),
    transactionSeconds: seconds("NODEFRIENDS_OIDC_TRANSACTION_SECONDS"),
    refreshValiditySeconds: seconds("COGNITO_REFRESH_TOKEN_VALIDITY_SECONDS"),
  };
}

export function configuredAuth() {
  try {
    return settings() !== null;
  } catch {
    return false;
  }
}

type AuthRuntime = ReturnType<typeof createAuthHandlers> & {
  readNodeWorldIdentity(request: Request): Promise<{ userId: string; idToken: string } | null>;
  readModerationSubject(request: Request): Promise<string | null>;
  readSuspensions(request: Request): Promise<Awaited<ReturnType<typeof activeSuspensions>>>;
  nodeWorldApi: URL;
  pendingFriends: ReturnType<typeof pendingFriendRequests>;
  sameOrigin(request: Request): boolean;
};
let runtime: AuthRuntime | undefined;
export function getAuthRuntime() {
  if (runtime) return runtime;
  const config = settings();
  if (!config) return null;
  const db = getNodeFriendsDb();
  if (!db) return null;
  startModerationMaintenance();
  const transactionStore = createNodeFriendsSessionStore(db);
  const renewable = createRenewableSessionStore(db, config.key);
  let discovery: Promise<Configuration> | undefined;
  const oidc = () => (discovery ??= discoverCognitoOidc(config.oidcSettings)
    .then(value => { value.timeout = 5; return value; })
    .catch(error => { discovery = undefined; throw error; }));
  const identity = async (request: Request) => renewable.readIdentity(
    await readOpaqueCookie(nodeFriendsSessionCookie, request.headers.get("Cookie")), oidc,
  );
  const handlers = createAuthHandlers({
    redirectUri: config.oidcSettings.redirectUri,
    transactionSeconds: config.transactionSeconds,
    refreshValiditySeconds: config.refreshValiditySeconds,
    oidc,
    transactionStore,
    exchange: (oidcConfig, callback, pending) => exchangeNodeWorldSession(oidcConfig, config.oidcSettings.redirectUri, callback, pending, config.apiBase),
    isInvited: userId => createBetaInviteStore(db).isInvited(userId),
    issue: renewable.issue,
    accountStatus: async userId => await nodeFriendsAccessSuspended(db, userId) ? accountStatusPath : null,
    read: renewable.read,
    async canRead(userId, path, idToken) {
      if (path === moderatorManagementPath) return nodeWorldAdmin(config.apiBase, idToken);
      if (path === "/groupes/invitation" || path === "/messages" || path === "/parametres/notifications" || path === "/notifications" || path === "/parametres/confidentialite" || path === "/parametres/compte") return true;
      if (path === FEED_PATH || path === "/amis" || path === "/bibliotheque-medias" || path === "/publications/creer") return true;
      const match = /^\/publications\/([a-f0-9-]+)$/i.exec(path);
      if (!match) return false;
      try {
        return Boolean(await authorizedPublication(match[1], { userId, idToken }, config.apiBase));
      } catch {
        return false;
      }
    },
  });
  runtime = {
    ...handlers,
    async readNodeWorldIdentity(request) {
      const current = await identity(request);
      return current && !await nodeFriendsAccessSuspended(db, current.userId) ? current : null;
    },
    async readModerationSubject(request) {
      return (await identity(request))?.userId ?? null;
    },
    async readSuspensions(request) {
      const current = await identity(request);
      return current ? activeSuspensions(db, current.userId) : [];
    },
    nodeWorldApi: config.apiBase,
    pendingFriends: pendingFriendRequests(db),
    sameOrigin: request => request.headers.get("Origin") === config.oidcSettings.redirectUri.origin,
  };
  startExportWorker(db, config.apiBase, async (owner, tokenHash) =>
    await nodeFriendsAccessSuspended(db, owner) ? null : renewable.readExportIdentity(tokenHash, owner, oidc),
  );
  return runtime;
}

if (process.env.NODE_ENV === "production") {
  setImmediate(() => { if (configuredAuth()) getAuthRuntime(); }).unref();
}


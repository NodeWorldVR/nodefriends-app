import { redirect } from "react-router";
import type { Configuration } from "openid-client";
import { startCognitoAuthorization, type CognitoAuthorizationTransaction } from "../cognito-oidc.server";
import type { CognitoSessionTokens } from "./cognito-renewal.server";
import type { NodeWorldProfile } from "./beta-access.server";
import { clearOpaqueCookie, nodeFriendsOidcCookie, nodeFriendsSessionCookie, readOpaqueCookie } from "./cookies.server";
import { FEED_PATH, WELCOME_PATH, postLoginDestination, safeReturnPath } from "./return-path";

type Pending = CognitoAuthorizationTransaction & { returnPath?: string };
type Runtime = {
  redirectUri: URL;
  transactionSeconds: number;
  refreshValiditySeconds: number;
  oidc: () => Promise<Configuration>;
  transactionStore: {
    beginTransaction(transaction: CognitoAuthorizationTransaction, expiry: Date, returnPath?: string): Promise<string>;
    consumeTransaction(token: string | null): Promise<Pending | null>;
    revokeSession(token: string | null): Promise<void>;
  };
  exchange: (configuration: Configuration, callback: URL, pending: Pending) => Promise<{ profile: NodeWorldProfile; tokens: CognitoSessionTokens }>;
  isInvited: (userId: string) => Promise<boolean>;
  syncPublicProfile?: (userId: string, idToken: string) => Promise<void>;
  issue: (userId: string, tokens: CognitoSessionTokens, renewableUntil: Date, memberDestination?: string) => Promise<{ token: string; firstLogin: boolean }>;
  read: (token: string | null, oidc: () => Promise<Configuration>) => Promise<{ userId: string } | null>;
  canRead: (userId: string, pathname: string, idToken: string) => boolean | Promise<boolean>;
  accountStatus?: (userId: string) => Promise<string | null>;
  now?: () => Date;
};

const privateHeaders = () => new Headers({
  "Cache-Control": "no-store",
  "Referrer-Policy": "no-referrer",
});

export function createAuthHandlers(runtime: Runtime) {
  const now = runtime.now ?? (() => new Date());

  return {
    resolveReturnPath: (requested: string, viewer: { userId: string; idToken: string }) =>
      postLoginDestination(requested, path => runtime.canRead(viewer.userId, path, viewer.idToken)),
    async start(request: Request) {
      const current = new URL(request.url);
      const target = safeReturnPath(current.searchParams.get("next")) ?? undefined;
      try {
        const { authorizationUrl, transaction } = await startCognitoAuthorization(
          await runtime.oidc(), runtime.redirectUri,
        );
        const expires = new Date(now().getTime() + runtime.transactionSeconds * 1_000);
        const token = await runtime.transactionStore.beginTransaction(transaction, expires, target);
        const headers = privateHeaders();
        headers.set("Set-Cookie", await nodeFriendsOidcCookie.serialize(token, { expires }));
        return redirect(authorizationUrl.href, { headers });
      } catch {
        return new Response("Connexion temporairement indisponible.", { status: 503, headers: privateHeaders() });
      }
    },
    async callback(request: Request) {
      const current = new URL(request.url);
      const headers = privateHeaders();
      if (current.pathname !== runtime.redirectUri.pathname) return new Response("Page introuvable.", { status: 404, headers });
      headers.append("Set-Cookie", await clearOpaqueCookie(nodeFriendsOidcCookie));
      try {
        const token = await readOpaqueCookie(nodeFriendsOidcCookie, request.headers.get("Cookie"));
        const pending = await runtime.transactionStore.consumeTransaction(token);
        if (!pending) return new Response("Connexion à relancer.", { status: 400, headers });
        const callback = new URL(runtime.redirectUri);
        callback.search = current.search;
        const { profile, tokens } = await runtime.exchange(await runtime.oidc(), callback, pending);
        if (profile.kind !== "resolved") {
          return new Response("La connexion n’a pas donné accès à NodeFriends.", { status: 403, headers });
        }
        // L'admission et l'authentification sont distinctes.
        if (!await runtime.isInvited(profile.userId)) {
          return new Response("La connexion n’a pas donné accès à NodeFriends.", { status: 403, headers });
        }
        const renewableUntil = new Date(now().getTime() + runtime.refreshValiditySeconds * 1_000);
        const restriction = await runtime.accountStatus?.(profile.userId);
        const destination = restriction ?? await postLoginDestination(pending.returnPath, path => runtime.canRead(profile.userId, path, tokens.idToken));
        const old = await readOpaqueCookie(nodeFriendsSessionCookie, request.headers.get("Cookie"));
        if (old) await runtime.transactionStore.revokeSession(old);
        const { token: sessionToken, firstLogin } = await runtime.issue(profile.userId, tokens, renewableUntil, restriction ? undefined : destination);
        headers.append("Set-Cookie", await nodeFriendsSessionCookie.serialize(sessionToken, { expires: renewableUntil }));
        if (!restriction) await runtime.syncPublicProfile?.(profile.userId, tokens.idToken).catch(() => {});
        return redirect(firstLogin ? WELCOME_PATH : destination, { headers });
      } catch {
        return new Response("Connexion non confirmée. Réessaie depuis l’accueil.", { status: 502, headers });
      }
    },
    async protectedFeed(request: Request) {
      try {
        const session = await runtime.read(
          await readOpaqueCookie(nodeFriendsSessionCookie, request.headers.get("Cookie")), runtime.oidc,
        );
        if (session) {
          const restriction = await runtime.accountStatus?.(session.userId);
          return restriction ? redirect(restriction, { headers: privateHeaders() }) : undefined;
        }
        // La visite d'une page réservée n'enclenche pas de connexion après déconnexion.
        const headers = privateHeaders();
        headers.set("Set-Cookie", await clearOpaqueCookie(nodeFriendsSessionCookie));
        return redirect("/?next=" + encodeURIComponent(safeReturnPath(new URL(request.url).pathname + new URL(request.url).search) ?? FEED_PATH), { headers });
      } catch {
        return new Response("Vérification de la session temporairement indisponible.", { status: 503, headers: privateHeaders() });
      }
    },
    async logout(request: Request) {
      const headers = privateHeaders();
      if (request.method !== "POST" || request.headers.get("Origin") !== runtime.redirectUri.origin) {
        return new Response("Déconnexion refusée.", { status: 403, headers });
      }
      try {
        const cookie = request.headers.get("Cookie");
        await runtime.transactionStore.revokeSession(await readOpaqueCookie(nodeFriendsSessionCookie, cookie));
        await runtime.transactionStore.consumeTransaction(await readOpaqueCookie(nodeFriendsOidcCookie, cookie));
        headers.append("Set-Cookie", await clearOpaqueCookie(nodeFriendsSessionCookie));
        headers.append("Set-Cookie", await clearOpaqueCookie(nodeFriendsOidcCookie));
        return redirect("/", { status: 303, headers });
      } catch {
        return new Response("Impossible de confirmer la déconnexion.", { status: 503, headers });
      }
    },
  };
}

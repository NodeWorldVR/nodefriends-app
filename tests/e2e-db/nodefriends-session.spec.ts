import { generateKeyPairSync, randomUUID, sign } from "node:crypto";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { expect, test } from "@playwright/test";
import { createNodeFriendsDb } from "../../app/sessions/prisma.server";
import { Configuration, None, allowInsecureRequests, customFetch, enableNonRepudiationChecks } from "openid-client";
import { createAuthHandlers } from "../../app/sessions/http.server";
import { createRenewableSessionStore } from "../../app/sessions/renewable-store.server";
import { createBetaInviteStore, issueInvitedSession, resolveNodeWorldProfile } from "../../app/sessions/beta-access.server";
import { createNodeFriendsSessionStore } from "../../app/sessions/store.server";
import { clearOpaqueCookie, nodeFriendsSessionCookie, readOpaqueCookie } from "../../app/sessions/cookies.server";

function isolatedTestDatabaseUrl(): string {
  const address = new URL(process.env.NODEFRIENDS_TEST_DATABASE_URL ?? "postgresql://no-test-database.invalid");
  if (address.protocol !== "postgresql:" || !["127.0.0.1", "localhost"].includes(address.hostname)
    || !/^\/nodefriends_test_[a-z0-9_]+$/.test(address.pathname) || address.search || address.hash) {
    throw new Error("Fournir NODEFRIENDS_TEST_DATABASE_URL pour une base jetable locale nodefriends_test_*.");
  }
  return address.href;
}

test("T-16.02 · session opaque, révocation locale et aucune table de comptes", async ({ page, context }) => {
  const db = createNodeFriendsDb(isolatedTestDatabaseUrl());
  const store = createNodeFriendsSessionStore(db);
  const externalNodeWorldId = randomUUID();
  const expiresAt = new Date(Date.now() + 120_000); // durée de fixture, pas une décision produit.
  let issuedToken: string | undefined;
  const server = createServer(async (req, res) => {
    try {
      res.setHeader("Content-Type", "text/plain; charset=utf-8");
      const token = await readOpaqueCookie(nodeFriendsSessionCookie, req.headers.cookie ?? null);
      if (req.url === "/issue") {
        issuedToken = await store.issueSession(externalNodeWorldId, expiresAt);
        res.setHeader("Set-Cookie", await nodeFriendsSessionCookie.serialize(issuedToken, { expires: expiresAt }));
      }
      if (req.url === "/revoke") {
        await store.revokeSession(token);
        res.setHeader("Set-Cookie", await clearOpaqueCookie(nodeFriendsSessionCookie));
      }
      const session = await store.readSession(req.url === "/issue" ? issuedToken : token);
      res.end(session ? "Session NodeFriends reconnue" : "Aucune session NodeFriends");
    } catch {
      res.writeHead(500).end("Erreur dans le banc de test");
    }
  });

  await new Promise<void>((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });
  const base = "http://127.0.0.1:" + (server.address() as AddressInfo).port;
  try {
    await context.addCookies([{ name: "fixture_nodeworld", value: "intact", url: base }]);
    await page.goto(base + "/issue");
    await expect(page.locator("body")).toHaveText("Session NodeFriends reconnue");

    const cookies = await context.cookies(base);
    const browserSession = cookies.find(cookie => cookie.name === "__Host-nodefriends_session");
    expect(browserSession).toMatchObject({ httpOnly: true, secure: true });
    expect(browserSession?.value).not.toContain(externalNodeWorldId);
    expect(await page.evaluate(() => document.cookie)).not.toContain("__Host-nodefriends_session");

    const row = await db.nodeFriendsSession.findFirstOrThrow({ where: { userId: externalNodeWorldId } });
    expect(row.tokenHash).toMatch(/^[a-f0-9]{64}$/);
    expect(row.tokenHash).not.toBe(issuedToken);
    expect(await db.$queryRaw`SELECT to_regclass('public.users')::text AS relation`).toEqual([{ relation: null }]);

    await page.goto(base + "/inspect");
    await expect(page.locator("body")).toHaveText("Session NodeFriends reconnue");
    await page.goto(base + "/revoke");
    await expect(page.locator("body")).toHaveText("Aucune session NodeFriends");
    expect(await store.readSession(issuedToken)).toBeNull();
    expect(await context.cookies(base)).toEqual(expect.arrayContaining([expect.objectContaining({ name: "fixture_nodeworld", value: "intact" })]));
  } finally {
    await new Promise<void>(resolve => server.close(() => resolve()));
    await db.$disconnect();
  }
});

test("T-16.02 · consommation atomique d'une transaction et expiration", async () => {
  const db = createNodeFriendsDb(isolatedTestDatabaseUrl());
  let now = new Date();
  const store = createNodeFriendsSessionStore(db, () => now);
  try {
    const expected = { state: "state-fixture", nonce: "nonce-fixture", codeVerifier: "verifier-fixture" };
    const expiresAt = new Date(now.getTime() + 1_000);
    const token = await store.beginTransaction(expected, expiresAt);
    const results = await Promise.all([store.consumeTransaction(token), store.consumeTransaction(token)]);
    expect(results).toEqual(expect.arrayContaining([expected, null]));

    const second = await store.beginTransaction(expected, expiresAt);
    const session = await store.issueSession(randomUUID(), expiresAt);
    now = expiresAt;
    expect(await store.consumeTransaction(second)).toBeNull();
    expect(await store.readSession(session)).toBeNull();
    await expect(store.issueSession(randomUUID(), expiresAt)).rejects.toThrow("Une expiration future doit être fournie.");
  } finally {
    await db.$disconnect();
  }
});

test("T-16.02 · seul l’invité entre, sans modifier l’attente VR", async ({ page }) => {
  const db = createNodeFriendsDb(isolatedTestDatabaseUrl());
  const invitedId = randomUUID();
  const otherId = randomUUID();
  const fixture = {
    invited: { onboardingRequired: false, waitlisted: true, channels: [], user: { id: invitedId } },
    other: { onboardingRequired: false, waitlisted: true, channels: [], user: { id: otherId } },
  };
  const expectedFixture = structuredClone(fixture);
  const getProfile: typeof fetch = async (input, init) => {
    if (String(input) !== "https://nodeworld.example/profiles/me" || init?.method !== "GET") return new Response(null, { status: 405 });
    const token = new Headers(init.headers).get("authorization");
    if (token === "Bearer invite-fictif") return Response.json(fixture.invited);
    if (token === "Bearer autre-fictif") return Response.json(fixture.other);
    return new Response(null, { status: 401 });
  };
  const invitations = createBetaInviteStore(db);
  const sessions = createNodeFriendsSessionStore(db);
  const server = createServer(async (req, res) => {
    try {
      const fixtureToken = req.url === "/invited" ? "invite-fictif" : "autre-fictif";
      const profile = await resolveNodeWorldProfile(new URL("https://nodeworld.example"), fixtureToken, getProfile);
      const result = await issueInvitedSession(profile, invitations, sessions, new Date(Date.now() + 60_000));
      if (result.kind === "admitted") {
        res.setHeader("Set-Cookie", await nodeFriendsSessionCookie.serialize(result.token));
      }
      res.writeHead(result.kind === "admitted" ? 200 : 403, { "Content-Type": "text/plain; charset=utf-8" });
      res.end(result.kind === "admitted" ? "Bêta accessible" : "Accès bêta refusé");
    } catch {
      res.writeHead(500).end("Erreur dans le banc de test");
    }
  });

  await db.nodeFriendsBetaInvite.create({ data: { userId: invitedId } });
  await new Promise<void>((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });
  const base = "http://127.0.0.1:" + (server.address() as AddressInfo).port;
  try {
    expect((await page.goto(base + "/other"))?.status()).toBe(403);
    await expect(page.locator("body")).toHaveText("Accès bêta refusé");
    expect(await page.context().cookies(base)).toHaveLength(0);
    expect((await page.goto(base + "/invited"))?.status()).toBe(200);
    await expect(page.locator("body")).toHaveText("Bêta accessible");
    expect(await page.context().cookies(base)).toEqual(expect.arrayContaining([
      expect.objectContaining({ name: "__Host-nodefriends_session", httpOnly: true }),
    ]));
    expect(await db.nodeFriendsSession.count({ where: { userId: otherId } })).toBe(0);
    expect(await db.nodeFriendsSession.count({ where: { userId: invitedId } })).toBe(1);
    expect(fixture).toEqual(expectedFixture);
  } finally {
    await new Promise<void>(resolve => server.close(() => resolve()));
    await db.$disconnect();
  }
});

test("T-16.02 · retour autorisé, repli sur le fil et déconnexion sans reconnexion automatique", async ({ page }) => {
  const db = createNodeFriendsDb(isolatedTestDatabaseUrl());
  const userId = randomUUID();
  await db.nodeFriendsBetaInvite.create({ data: { userId } });
  const store = createNodeFriendsSessionStore(db);
  const renewable = createRenewableSessionStore(db, Buffer.alloc(32, 1));
  let origin = "";
  let authorizationRequests = 0;
  const notInvited = randomUUID();
  let loginMode: "invited" | "notInvited" | "unresolved" = "invited";
  let handlers: ReturnType<typeof createAuthHandlers>;
  const server = createServer(async (req, res) => {
    try {
      const url = new URL(req.url ?? "/", origin);
      const request = new Request(url, { method: req.method, headers: new Headers(req.headers as Record<string, string>) });
      let answer: Response | void;
      switch (url.pathname) {
        case "/auth/start": answer = await handlers.start(request); break;
        case "/auth/logout": answer = await handlers.logout(request); break;
        case "/auth/callback": answer = await handlers.callback(request); break;
        case "/bienvenue":
        case "/fil":
        case "/post/permis":
          answer = await handlers.protectedFeed(request) ?? new Response("Destination " + url.pathname);
          break;
        case "/authorize": {
          authorizationRequests++;
          const callback = new URL(origin + "/auth/callback");
          callback.searchParams.set("state", url.searchParams.get("state") ?? "");
          callback.searchParams.set("code", "fixture");
          answer = Response.redirect(callback);
          break;
        }
        default: answer = new Response("Accueil");
      }
      res.statusCode = answer.status;
      for (const [name, value] of answer.headers) {
        if (name !== "set-cookie") res.setHeader(name, value);
      }
      const cookies = answer.headers.getSetCookie();
      if (cookies.length) res.setHeader("Set-Cookie", cookies);
      res.end(await answer.text());
    } catch {
      res.writeHead(500).end("Erreur de fixture");
    }
  });
  await new Promise<void>((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });
  origin = "http://127.0.0.1:" + (server.address() as AddressInfo).port;
  const config = new Configuration({
    issuer: origin, authorization_endpoint: origin + "/authorize", response_types_supported: ["code"],
  }, "fixture", { token_endpoint_auth_method: "none" }, None());
  allowInsecureRequests(config); // uniquement la boucle locale du test.
  handlers = createAuthHandlers({
    redirectUri: new URL(origin + "/auth/callback"),
    transactionSeconds: 30, refreshValiditySeconds: 120,
    oidc: async () => config,
    transactionStore: store,
    exchange: async (_config, callback, pending) => {
      if (callback.searchParams.get("state") !== pending.state || callback.searchParams.get("code") !== "fixture") throw new Error();
      return { profile: loginMode === "unresolved" ? { kind: "api-denied" } :
        { kind: "resolved", userId: loginMode === "notInvited" ? notInvited : userId }, tokens: {
        issuer: origin, subject: "fixture", idToken: "fixture-id-token",
        refreshToken: "fixture-refresh-token", idTokenExpiresAt: new Date(Date.now() + 60_000),
      } };
    },
    isInvited: id => createBetaInviteStore(db).isInvited(id),
    issue: renewable.issueFromLogin,
    read: renewable.read,
    canRead: (_id, path) => path === "/post/permis",
  });

  try {
    await test.step("CA-16.4 · un compte introuvable et un compte non invité donnent le même refus", async () => {
      let neutral: string | undefined;
      for (const mode of ["unresolved", "notInvited"] as const) {
        loginMode = mode;
        const reply = await page.goto(origin + "/auth/start?next=%2Fpost%2Fpermis");
        expect(reply?.status()).toBe(403);
        expect(reply?.headers()["cache-control"]).toContain("no-store");
        const message = await page.locator("body").innerText();
        expect(message).toContain("Réessaie depuis l’accueil.");
        if (neutral) expect(message).toBe(neutral);
        neutral = message;
        expect((await page.context().cookies(origin)).some(cookie => cookie.name === "__Host-nodefriends_session")).toBe(false);
      }
      expect(await db.nodeFriendsSession.count({ where: { userId: notInvited } })).toBe(0);
      loginMode = "invited";
    });

    await page.goto(origin + "/auth/start?next=%2Fpost%2Fpermis%3Ftest%3D1");
    await expect(page).toHaveURL(origin + "/bienvenue");
    const rows = await db.nodeFriendsSession.findMany({ where: { userId } });
    expect(rows).toHaveLength(1);
    expect(rows[0].credentialCiphertext).not.toContain("fixture-refresh-token");
    expect(rows[0].welcomeDestination).toBe("/post/permis?test=1");
    expect(await db.nodeFriendsFirstLogin.count({ where: { userId } })).toBe(1);
    // Même si le premier écran est abandonné, la connexion suivante n’y revient pas.
    await page.goto(origin + "/auth/start?next=%2Fpost%2Fpermis%3Ftest%3D2");
    await expect(page).toHaveURL(origin + "/post/permis?test=2");
    await page.goto(origin + "/auth/start?next=%2Fpost%2Finterdit");
    await expect(page).toHaveURL(origin + "/fil");

    const foreign = await page.context().request.post(origin + "/auth/logout", { headers: { Origin: "https://example.test" } });
    expect(foreign.status()).toBe(403);
    const logout = await page.context().request.post(origin + "/auth/logout", { headers: { Origin: origin }, maxRedirects: 0 });
    expect(logout.status()).toBe(303);
    expect(await db.nodeFriendsSession.count({ where: { userId } })).toBe(0);
    await page.goto(origin + "/fil");
    await expect(page).toHaveURL(origin + "/?next=%2Ffil");
    await page.reload();
    await expect(page.locator("body")).toHaveText("Accueil");
    expect(authorizationRequests).toBe(5);
  } finally {
    await new Promise<void>(resolve => server.close(() => resolve()));
    await db.$disconnect();
  }
});

test("T-16.02 · renouvelle une seule fois après expiration et ne dépasse pas la validité Cognito configurée", async () => {
  const db = createNodeFriendsDb(isolatedTestDatabaseUrl());
  const userId = randomUUID();
  await db.nodeFriendsBetaInvite.create({ data: { userId } });
  let now = new Date();
  const issuer = "https://cognito.example";
  const clientId = "fixture";
  const keyPair = generateKeyPairSync("rsa", { modulusLength: 2048 });
  const publicKey = { ...keyPair.publicKey.export({ format: "jwk" }), kid: "fixture", alg: "RS256", use: "sig" };
  const config = new Configuration({
    issuer, token_endpoint: issuer + "/token", jwks_uri: issuer + "/jwks",
    response_types_supported: ["code"], id_token_signing_alg_values_supported: ["RS256"],
  }, clientId, { token_endpoint_auth_method: "none" }, None());
  enableNonRepudiationChecks(config);
  let renewals = 0;
  config[customFetch] = async (target, options) => {
    if (String(target) === issuer + "/jwks") return Response.json({ keys: [publicKey] });
    expect(String(target)).toBe(issuer + "/token");
    const fields = new URLSearchParams(String(options.body));
    expect(fields.get("grant_type")).toBe("refresh_token");
    expect(fields.get("refresh_token")).toBe("fixture-refresh");
    renewals++;
    const epoch = Math.floor(Date.now() / 1000);
    const encode = (field: object) => Buffer.from(JSON.stringify(field)).toString("base64url");
    const data = [
      encode({ alg: "RS256", kid: "fixture" }),
      encode({ iss: issuer, aud: clientId, sub: "fixture", iat: epoch, exp: epoch + 60 }),
    ].join(".");
    const signature = sign("RSA-SHA256", Buffer.from(data), keyPair.privateKey).toString("base64url");
    return Response.json({
      token_type: "Bearer", access_token: "fixture-access", id_token: data + "." + signature,
      expires_in: 60, refresh_token: "fixture-rotated",
    });
  };
  const bound = new Date(now.getTime() + 120_000);
  const store = createRenewableSessionStore(db, Buffer.alloc(32, 2), () => now);
  try {
    const expires = new Date(now.getTime() + 1_000);
    const token = await store.issue(userId, {
      issuer, subject: "fixture", idToken: "fixture-original", refreshToken: "fixture-refresh", idTokenExpiresAt: expires,
    }, bound);
    now = expires;
    const getProvider = async () => config;
    expect(await Promise.all([store.read(token, getProvider), store.read(token, getProvider)])).toEqual([{ userId }, { userId }]);
    expect(renewals).toBe(1);
    const row = await db.nodeFriendsSession.findFirstOrThrow({ where: { userId } });
    expect(row.credentialCiphertext).not.toContain("fixture-rotated");
    expect(row.renewableUntil).toEqual(bound);
    now = bound;
    expect(await store.read(token, getProvider)).toBeNull();
    expect(renewals).toBe(1);
  } finally {
    await db.$disconnect();
  }
});

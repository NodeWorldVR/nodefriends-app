import { randomUUID } from "node:crypto";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { expect, test } from "@playwright/test";
import { createNodeFriendsDb } from "../../app/sessions/prisma.server";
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

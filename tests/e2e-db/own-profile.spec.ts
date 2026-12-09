import { fork } from "node:child_process";
import { once } from "node:events";
import { expect, test } from "@playwright/test";
import sharp from "sharp";
import { nodeFriendsSessionCookie } from "../../app/sessions/cookies.server";
import { createNodeFriendsDb } from "../../app/sessions/prisma.server";
import { createRenewableSessionStore } from "../../app/sessions/renewable-store.server";

test("T-10.01 · profil personnel, données locales et identité NodeWorld", async ({ browser }) => {
  const database = new URL(process.env.NODEFRIENDS_TEST_DATABASE_URL ?? "postgresql://no-test-database.invalid");
  if (database.protocol !== "postgresql:" || !["127.0.0.1", "localhost"].includes(database.hostname) ||
    !/^\/nodefriends_test_[a-z0-9_]+$/.test(database.pathname) || database.search || database.hash) {
    throw new Error("Un PostgreSQL jetable local nodefriends_test_* est requis.");
  }
  const key = Buffer.alloc(32, 90);
  const child = fork("tests/fixtures/friends-ssr.mjs", [], {
    stdio: ["ignore", "inherit", "inherit", "ipc"],
    env: { ...process.env, NODE_ENV: "production", NODEFRIENDS_PROFILE_FIXTURE: "1",
      NODEFRIENDS_DATABASE_URL: database.href, NODEFRIENDS_SESSION_KEY: key.toString("base64url"),
      NODEFRIENDS_OIDC_TRANSACTION_SECONDS: "60", COGNITO_REFRESH_TOKEN_VALIDITY_SECONDS: "600",
      COGNITO_CLIENT_AUTH_METHOD: "none", COGNITO_CLIENT_SECRET: "", COGNITO_ISSUER: "https://nodeworld.example/issuer",
      COGNITO_WEB_CLIENT_ID: "groups-local", NODEWORLD_API_URL: "https://nodeworld.example/",
    },
  });
  const db = createNodeFriendsDb(database.href);
  const contexts: Awaited<ReturnType<typeof browser.newContext>>[] = [];
  const childExit = once(child, "exit");
  try {
    const [ready] = await Promise.race([
      once(child, "message"), childExit.then(([exitCode]) => { throw new Error("SSR arrêté : " + exitCode); }),
    ]);
    const { port, people, profileCoverKey } = ready as { profileCoverKey: string; port: number; people: Record<"alice" | "bob" | "attente", { id: string }> };
    const base = `https://127.0.0.1:${port}`;
    const store = createRenewableSessionStore(db, key);
    const guest = await browser.newContext({ ignoreHTTPSErrors: true });
    contexts.push(guest);
  
    async function member(name: "alice" | "bob" | "attente") {
      const { id } = people[name];
      await db.nodeFriendsBetaInvite.upsert({ where: { userId: id }, create: { userId: id }, update: {} });
      const cookie = await store.issue(id, {
        issuer: "https://nodeworld.example/issuer", subject: name,
        idToken: "friend-fixture-" + name, refreshToken: "local-only",
        idTokenExpiresAt: new Date(Date.now() + 120_000),
      }, new Date(Date.now() + 180_000));
      const context = await browser.newContext({ ignoreHTTPSErrors: true,
        ...(name === "bob" ? { viewport: { width: 393, height: 852 }, isMobile: true, hasTouch: true } : {}),
      });
      contexts.push(context);
      const header = await nodeFriendsSessionCookie.serialize(cookie);
      const value = header.split(";", 1)[0].slice(nodeFriendsSessionCookie.name.length + 1);
      await context.addCookies([{ name: nodeFriendsSessionCookie.name, value, url: base, secure: true, httpOnly: true }]);
      return context.newPage();
    }
    const alice = await member("alice");
    const bob = await member("bob");
    const waiting = await member("attente");
    expect(profileCoverKey).toMatch(/^nodefriends\/profils\//);
    await db.nodeFriendsProfileDetails.create({
      data: { userId: people.alice.id, displayName: "Alice côté NodeFriends", bio: "Une bio réservée", city: "Nice", interests: ["VR", "Cinéma"], coverKey: profileCoverKey },
    });
    const avatar = await sharp({ create: { width: 4, height: 4, channels: 3, background: "red" } }).webp().toBuffer();
    await alice.route("https://nodeworld.example/static/test-avatar.webp", route =>
      route.fulfill({ contentType: "image/webp", body: avatar }));
    const missingIdentity = await guest.request.get(base + "/profil", { maxRedirects: 0 });
    expect(missingIdentity.status()).toBe(302);
    expect(missingIdentity.headers().location).toBe("/?next=%2Fprofil");
    expect((await guest.request.get(base + "/profil/couverture")).status()).toBe(404);

    await alice.goto(base + "/fil");
    await alice.locator(".member-rail").getByRole("link", { name: "Profil", exact: true }).click();
    await expect(alice).toHaveURL(base + "/profil");
    await expect(alice.getByRole("heading", { name: "Alice côté NodeFriends" })).toBeVisible();
    await expect(alice.getByText("@alice")).toBeVisible();
    await expect(alice.locator(".own-avatar img")).toHaveAttribute("src", "https://nodeworld.example/static/test-avatar.webp");
    await expect(alice.getByRole("region", { name: "À propos" })).toContainText("Une bio réservée");
    await expect(alice.getByRole("region", { name: "À propos" })).toContainText("Nice");
    await expect(alice.getByRole("region", { name: "À propos" })).toContainText("VR, Cinéma");
    await expect(alice.getByText("Membre depuis janvier 2024")).toBeVisible();
    expect((await alice.content()).includes("private-profile@test.invalid")).toBe(false);
    expect((await alice.content()).includes(profileCoverKey)).toBe(false);
    const cover = await alice.request.get(base + "/profil/couverture");
    expect(cover.status()).toBe(200);
    expect(cover.headers()["cache-control"]).toContain("no-store");
    expect((await sharp(await cover.body()).metadata()).format).toBe("webp");

    await bob.goto(base + "/fil");
    await bob.locator(".member-bottom").getByRole("link", { name: "Profil", exact: true }).click();
    await expect(bob.getByRole("heading", { name: "bob", exact: true })).toBeVisible();
    await expect(bob.getByText("Membre depuis mars 2025")).toBeVisible();
    await expect(bob.getByText("Une bio réservée")).toHaveCount(0);
    expect((await bob.request.get(base + "/profil/couverture")).status()).toBe(404);

    await waiting.goto(base + "/profil");
    await expect(waiting.getByText("@attente")).toBeVisible();
    await expect(waiting.getByText(/Membre depuis/)).toHaveCount(0);
    expect((await waiting.request.get(base + "/profil/couverture")).status()).toBe(404);
  } finally {
    await Promise.all(contexts.map(context => context.close()));
    child.kill();
    await childExit;
    await db.$disconnect();
  }
});

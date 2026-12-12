import { randomUUID } from "node:crypto";
import { fork } from "node:child_process";
import { once } from "node:events";
import { expect, test } from "@playwright/test";
import { createNodeFriendsDb } from "../../app/sessions/prisma.server";
import { nodeFriendsSessionCookie } from "../../app/sessions/cookies.server";
import { revokeManagedSession } from "../../app/sessions/management.server";
import { createRenewableSessionStore, sessionHashForToken } from "../../app/sessions/renewable-store.server";

test("T-11.02 · gérer et fermer ses autres sessions NodeFriends", async ({ browser }) => {
  const database = new URL(process.env.NODEFRIENDS_TEST_DATABASE_URL ?? "postgresql://no-test-database.invalid");
  if (database.protocol !== "postgresql:" || !["127.0.0.1", "localhost"].includes(database.hostname) ||
    !/^\/nodefriends_test_[a-z0-9_]+$/.test(database.pathname) || database.search || database.hash) {
    throw new Error("Un PostgreSQL jetable local nodefriends_test_* est requis.");
  }
  const key = Buffer.alloc(32, 113);
  const child = fork("tests/fixtures/friends-ssr.mjs", [], {
    stdio: ["ignore", "inherit", "inherit", "ipc"],
    env: { ...process.env, NODE_ENV: "production", NODEFRIENDS_DM_FIXTURE: "1", NODEFRIENDS_ACCOUNT_IDENTITY_FIXTURE: "1",
      NODEFRIENDS_DATABASE_URL: database.href, NODEFRIENDS_SESSION_KEY: key.toString("base64url"),
      NODEFRIENDS_OIDC_TRANSACTION_SECONDS: "60", COGNITO_REFRESH_TOKEN_VALIDITY_SECONDS: "600",
      COGNITO_CLIENT_AUTH_METHOD: "none", COGNITO_CLIENT_SECRET: "", COGNITO_ISSUER: "https://nodeworld.example/issuer",
      COGNITO_WEB_CLIENT_ID: "welcome-local", NODEWORLD_API_URL: "https://nodeworld.example/" },
  });
  const db = createNodeFriendsDb(database.href);
  const contexts: Awaited<ReturnType<typeof browser.newContext>>[] = [];
  const childExit = once(child, "exit");
  let users: string[] = [];
  try {
    const [ready] = await Promise.race([
      once(child, "message"), childExit.then(([exitCode]) => { throw new Error("SSR arrêté : " + exitCode); }),
    ]);
    const { port, people } = ready as { port: number; people: Record<"alice" | "bob" | "attente", { id: string }> };
    const base = `https://127.0.0.1:${port}`;
    const store = createRenewableSessionStore(db, key);
    users = Object.values(people).map(person => person.id);
    await db.nodeFriendsBetaInvite.createMany({ data: users.map(userId => ({ userId })) });

    const account = base + "/parametres/compte";
    async function issue(name: keyof typeof people, mobile = false) {
      const token = await store.issue(people[name].id, {
        issuer: "https://nodeworld.example/issuer", subject: name,
        idToken: "friend-fixture-" + name, refreshToken: "local-only",
        idTokenExpiresAt: new Date(Date.now() + 120_000),
      }, new Date(Date.now() + 180_000));
      const hash = sessionHashForToken(token)!;
      const { managementId } = await db.nodeFriendsSession.findUniqueOrThrow({ where: { tokenHash: hash }, select: { managementId: true } });
      const context = await browser.newContext({ ignoreHTTPSErrors: true,
        ...(mobile ? { viewport: { width: 393, height: 852 }, isMobile: true, hasTouch: true } : {}),
      });
      contexts.push(context);
      const cookie = (await nodeFriendsSessionCookie.serialize(token)).split(";", 1)[0].split("=")[1];
      await context.addCookies([{ name: nodeFriendsSessionCookie.name, value: cookie, url: base, secure: true, httpOnly: true }]);
      return { tab: await context.newPage(), managementId, token, hash };
    }
    const owner = await issue("alice"), otherDevice = await issue("alice", true), outsider = await issue("bob");
    const dm = async (op: string) => {
      const pending = once(child, "message");
      child.send({ dm: { op, from: "bob", to: "alice" } });
      return (await pending)[0] as { recipientSockets?: number };
    };
    const close = (tab: typeof owner.tab, session: string, origin = base) => tab.request.post(account, {
      form: { intent: "revoke-session", session }, headers: { Origin: origin }, maxRedirects: 0,
    });
    const section = owner.tab.getByRole("region", { name: "Sessions NodeFriends" });
    const response = await owner.tab.goto(account);
    expect(response?.headers()["cache-control"]).toContain("no-store");
    await expect(section.getByText("Cette session", { exact: true })).toBeVisible();
    await expect(section.getByRole("listitem")).toHaveCount(1);
    const html = await response!.text();
    await test.step("T-11.01 · identifiants privés du compte commun, sans donnée supplémentaire", async () => {
      const identity = owner.tab.getByRole("region", { name: "Compte NodeWorld VR" });
      await expect(identity.getByText("alice@example.test", { exact: true })).toBeVisible();
      await expect(identity.getByText("alice", { exact: true })).toBeVisible();
      expect(html).not.toContain("1998-05-04");
      expect(html).not.toContain("marqueur-profil-non-affiché");
      await outsider.tab.goto(account);
      const outsiderIdentity = outsider.tab.getByRole("region", { name: "Compte NodeWorld VR" });
      await expect(outsiderIdentity.getByText("Non renseignée", { exact: true })).toBeVisible();
      await expect(outsiderIdentity.getByText("alice@example.test", { exact: true })).toHaveCount(0);
      await outsider.tab.goto("about:blank");

      for (const accountIdentityMode of ["wrong", "unavailable", "normal"]) {
        const updated = once(child, "message");
        child.send({ accountIdentityMode });
        await updated;
        await owner.tab.reload();
        if (accountIdentityMode === "normal") await expect(identity.getByText("alice@example.test", { exact: true })).toBeVisible();
        else {
          await expect(identity.getByText(/identifiants du compte commun sont momentanément indisponibles/)).toBeVisible();
          await expect(identity.getByText("bob", { exact: true })).toHaveCount(0);
        }
        await expect(section.getByText("Cette session", { exact: true })).toBeVisible();
      }
    });
    for (const privateValue of [owner.token, otherDevice.token, owner.hash, otherDevice.hash, outsider.managementId, "local-only"])
      expect(html).not.toContain(privateValue);
    await otherDevice.tab.goto(account);
    await expect.poll(async () => (await dm("snapshot")).recipientSockets).toBe(2);

    for (const target of [owner.managementId, randomUUID()])
      expect((await close(owner.tab, target)).status()).toBe(404);
    expect((await close(outsider.tab, otherDevice.managementId)).status()).toBe(404);
    expect([400, 403]).toContain((await close(owner.tab, otherDevice.managementId, "https://autre-site.invalid")).status());
    expect(await db.nodeFriendsSession.count({ where: { managementId: { in: [owner.managementId, otherDevice.managementId, outsider.managementId] } } })).toBe(3);

    await section.getByRole("button", { name: /Fermer la session ouverte/ }).click();
    await expect(section.getByRole("status")).toHaveText("Session NodeFriends fermée.");
    await expect(section.getByText("Aucune autre session NodeFriends.")).toBeVisible();
    // Un signal Messenger synthétique ferme aussi le flux déjà ouvert de la session révoquée.
    await dm("block");
    await expect.poll(async () => (await dm("snapshot")).recipientSockets).toBe(1);
    expect((await otherDevice.tab.request.get(base + "/messages/evenements")).status()).toBe(401);
    expect((await otherDevice.tab.request.get(account, { maxRedirects: 0 })).status()).toBe(302);
    expect((await owner.tab.request.get(account)).status()).toBe(200);
    expect((await outsider.tab.request.get(account)).status()).toBe(200);
    expect((await close(owner.tab, otherDevice.managementId)).status()).toBe(404);

    await test.step("un titulaire peut consulter et fermer des sessions au-delà de la première page", async () => {
      for (let i = 0; i < 21; i++) {
        await store.issue(people.alice.id, {
          issuer: "https://nodeworld.example/issuer", subject: "alice",
          idToken: "friend-fixture-alice", refreshToken: "local-only",
          idTokenExpiresAt: new Date(Date.now() + 120_000),
        }, new Date(Date.now() + 180_000));
      }
      await owner.tab.reload();
      await expect(section.getByRole("listitem")).toHaveCount(20);
      await section.getByRole("link", { name: "Page suivante" }).click();
      await expect(owner.tab).toHaveURL(account + "?sessions=2#sessions-nodefriends");
      await expect(section.getByRole("listitem")).toHaveCount(1);
      await expect(section.getByText("Cette session", { exact: true })).toBeVisible();
      await section.getByRole("button", { name: /Fermer la session ouverte/ }).click();
      await expect(section.getByRole("status")).toHaveText("Session NodeFriends fermée.");
      await expect(section.getByRole("listitem")).toHaveCount(0);
    });

    const otherBob = await issue("bob");
    const concurrent = await Promise.all([
      revokeManagedSession(db, people.bob.id, outsider.hash, otherBob.managementId),
      revokeManagedSession(db, people.bob.id, otherBob.hash, outsider.managementId),
    ]);
    expect(concurrent.filter(Boolean)).toHaveLength(1);
    expect(await db.nodeFriendsSession.count({ where: { managementId: { in: [outsider.managementId, otherBob.managementId] } } })).toBe(1);
  } finally {
    for (const context of contexts) await context.close();
    if (users.length) {
      await db.nodeFriendsSession.deleteMany({ where: { userId: { in: users } } });
      await db.nodeFriendsBetaInvite.deleteMany({ where: { userId: { in: users } } });
    }
    if (child.connected) child.disconnect();
    await childExit;
    await db.$disconnect();
  }
});

import { fork } from "node:child_process";
import { once } from "node:events";
import { expect, test } from "@playwright/test";
import { nodeFriendsSessionCookie } from "../../app/sessions/cookies.server";
import { createNodeFriendsDb } from "../../app/sessions/prisma.server";
import { createRenewableSessionStore } from "../../app/sessions/renewable-store.server";

test("T-38.01 · écran privé, ajout local et retrait du droit", async ({ browser }) => {
  const database = new URL(process.env.NODEFRIENDS_TEST_DATABASE_URL ?? "postgresql://no-test-database.invalid");
  if (database.protocol !== "postgresql:" || !["127.0.0.1", "localhost"].includes(database.hostname) ||
    !/^\/nodefriends_test_[a-z0-9_]+$/.test(database.pathname) || database.search || database.hash) {
    throw new Error("Un PostgreSQL jetable local nodefriends_test_* est requis.");
  }
  const key = Buffer.alloc(32, 23);
  const child = fork("tests/fixtures/friends-ssr.mjs", [], {
    stdio: ["ignore", "inherit", "inherit", "ipc"],
    env: { ...process.env, NODE_ENV: "production", NODEFRIENDS_MODERATION_FIXTURE: "1",
      NODEFRIENDS_DATABASE_URL: database.href, NODEFRIENDS_SESSION_KEY: key.toString("base64url"),
      NODEFRIENDS_OIDC_TRANSACTION_SECONDS: "60", COGNITO_REFRESH_TOKEN_VALIDITY_SECONDS: "600",
      COGNITO_CLIENT_AUTH_METHOD: "none", COGNITO_CLIENT_SECRET: "", COGNITO_ISSUER: "https://nodeworld.example/issuer",
      COGNITO_WEB_CLIENT_ID: "moderation-local", NODEWORLD_API_URL: "https://nodeworld.example/",
    },
  });
  const db = createNodeFriendsDb(database.href);
  const store = createRenewableSessionStore(db, key);
  const contexts: Awaited<ReturnType<typeof browser.newContext>>[] = [];
  const childExit = once(child, "exit");
  try {
    const [ready] = await Promise.race([
      once(child, "message"), childExit.then(([code]) => { throw new Error("SSR arrêté : " + code); }),
    ]);
    const { port, people } = ready as { port: number; people: Record<"alice" | "bob" | "attente", { id: string }> };
    const base = `https://127.0.0.1:${port}`;
    const settings = base + "/parametres/compte";
    const manage = base + "/parametres/moderateurs";
    async function member(name?: "alice" | "bob") {
      const ctx = await browser.newContext({ ignoreHTTPSErrors: true });
      contexts.push(ctx);
      if (name) {
        const { id } = people[name];
        await db.nodeFriendsBetaInvite.create({ data: { userId: id } });
        const cookie = await store.issue(id, {
          issuer: "https://nodeworld.example/issuer", subject: name, idToken: "friend-fixture-" + name,
          refreshToken: "local-only", idTokenExpiresAt: new Date(Date.now() + 120_000),
        }, new Date(Date.now() + 180_000));
        const header = await nodeFriendsSessionCookie.serialize(cookie);
        const value = header.split(";", 1)[0].slice(nodeFriendsSessionCookie.name.length + 1);
        await ctx.addCookies([{ name: nodeFriendsSessionCookie.name, value, url: base, secure: true, httpOnly: true }]);
      }
      return ctx.newPage();
    }
    const admin = await member("alice");
    const bob = await member("bob");
    const guest = await member();
    expect((await guest.request.get(manage)).status()).toBe(404);

    await bob.goto(base + "/groupes/creer");
    await bob.getByLabel("Nom du groupe").fill("Groupe test de modération");
    await bob.getByLabel("Visibilité du groupe").selectOption("OPEN");
    await bob.getByRole("button", { name: "Créer le groupe" }).click();
    await expect(bob.getByText("Tu es responsable de ce groupe.")).toBeVisible();
    await bob.goto(settings);
    await expect(bob.getByRole("link", { name: "Gérer les modérateurs" })).toHaveCount(0);
    expect((await bob.request.get(manage)).status()).toBe(404);

    await admin.goto(settings);
    await admin.getByRole("link", { name: "Gérer les modérateurs" }).click();
    await expect(admin.getByRole("heading", { name: "Modérateurs NodeFriends" })).toBeVisible();
    expect((await admin.request.get(manage)).headers()["cache-control"]).toContain("no-store");
    await admin.getByLabel("Identifiant de compte NodeWorld (UUID)").fill(people.bob.id);
    await admin.getByRole("button", { name: "Ajouter le modérateur" }).click();
    await expect(admin.getByRole("status")).toHaveText("Droit local enregistré.");
    expect(await db.nodeFriendsModerator.findUnique({ where: { userId: people.bob.id } })).not.toBeNull();

    expect((await bob.request.post(manage, { headers: { Origin: base }, form: { intent: "grant", userId: people.attente.id } })).status()).toBe(404);
    expect((await admin.request.post(manage, { headers: { Origin: "https://external.example" }, form: { intent: "revoke", userId: people.bob.id } })).status()).toBeGreaterThanOrEqual(400);
    expect((await admin.request.post(manage, { form: { intent: "revoke", userId: people.bob.id } })).status()).toBe(404);
    expect(await db.nodeFriendsModerator.findUnique({ where: { userId: people.bob.id } })).not.toBeNull();
    expect(await db.nodeFriendsModerator.findUnique({ where: { userId: people.attente.id } })).toBeNull();

    await admin.getByRole("button", { name: "Retirer le droit local" }).click();
    await expect(admin.getByText("Aucun modérateur local.")).toBeVisible();
    expect(await db.nodeFriendsModerator.findUnique({ where: { userId: people.bob.id } })).toBeNull();

    const update = once(child, "message");
    child.send("remove-admin");
    await update;
    await admin.getByLabel("Identifiant de compte NodeWorld (UUID)").fill(people.bob.id);
    await admin.getByRole("button", { name: "Ajouter le modérateur" }).click();
    await expect(admin.getByText("Page introuvable.")).toBeVisible();
    expect(await db.nodeFriendsModerator.findUnique({ where: { userId: people.bob.id } })).toBeNull();
    expect((await admin.request.get(manage)).status()).toBe(404);
  } finally {
    await Promise.all(contexts.map(ctx => ctx.close()));
    await db.$disconnect();
    if (child.connected) child.disconnect();
    await childExit;
  }
});

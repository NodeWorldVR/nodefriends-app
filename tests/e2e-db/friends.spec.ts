import { fork } from "node:child_process";
import { once } from "node:events";
import { expect, test } from "@playwright/test";
import { nodeFriendsSessionCookie } from "../../app/sessions/cookies.server";
import { createNodeFriendsDb } from "../../app/sessions/prisma.server";
import { createRenewableSessionStore } from "../../app/sessions/renewable-store.server";

const key = Buffer.alloc(32, 87);

test("T-19.02 · envoyer, annuler, accepter et retirer une amitié dans les mêmes listes", async ({ browser }) => {
  const database = new URL(process.env.NODEFRIENDS_TEST_DATABASE_URL ?? "postgresql://no-test-database.invalid");
  if (database.protocol !== "postgresql:" || !["127.0.0.1", "localhost"].includes(database.hostname) ||
    !/^\/nodefriends_test_[a-z0-9_]+$/.test(database.pathname) || database.search || database.hash) {
    throw new Error("Un PostgreSQL jetable local nodefriends_test_* est requis.");
  }
  const child = fork("tests/fixtures/friends-ssr.mjs", [], {
    stdio: ["ignore", "inherit", "inherit", "ipc"],
    env: { ...process.env, NODE_ENV: "production",
      NODEFRIENDS_DATABASE_URL: database.href,
      NODEFRIENDS_SESSION_KEY: key.toString("base64url"),
      NODEFRIENDS_OIDC_TRANSACTION_SECONDS: "60", COGNITO_REFRESH_TOKEN_VALIDITY_SECONDS: "600",
      COGNITO_CLIENT_AUTH_METHOD: "none", COGNITO_CLIENT_SECRET: "",
      COGNITO_ISSUER: "https://nodeworld.example/issuer",
      COGNITO_WEB_CLIENT_ID: "friends-local", NODEWORLD_API_URL: "https://nodeworld.example/",
    },
  });
  const db = createNodeFriendsDb(database.href);
  const contexts: Awaited<ReturnType<typeof browser.newContext>>[] = [];
  const childExit = once(child, "exit");
  try {
    const [ready] = await Promise.race([
      once(child, "message"),
      childExit.then(([exitCode]) => { throw new Error("SSR arrêté avant écoute : " + exitCode); }),
    ]);
    const { port, people } = ready as { port: number; people: Record<"alice" | "bob" | "attente", { id: string }> };
    const base = `https://127.0.0.1:${port}`;
    const store = createRenewableSessionStore(db, key);

    const guest = await browser.newContext({ ignoreHTTPSErrors: true });
    contexts.push(guest);
    const response = await guest.request.get(base + "/amis", { maxRedirects: 0 });
    expect(response.status()).toBe(302);
    expect(response.headers().location).toBe("/?next=%2Famis");
    expect(await response.text()).not.toContain("Demande d’amitié");

    async function member(name: "alice" | "bob" | "attente") {
      const { id } = people[name];
      await db.nodeFriendsBetaInvite.create({ data: { userId: id } });
      const cookie = await store.issue(id, {
        issuer: "https://nodeworld.example/issuer", subject: name,
        idToken: "friend-fixture-" + name, refreshToken: "local-only",
        idTokenExpiresAt: new Date(Date.now() + 120_000),
      }, new Date(Date.now() + 180_000));
      // Le certificat éphémère ne concerne que le serveur HTTPS de recette sur loopback.
      const context = await browser.newContext({ ignoreHTTPSErrors: true });
      contexts.push(context);
      const header = await nodeFriendsSessionCookie.serialize(cookie);
      const value = header.split(";", 1)[0].slice(nodeFriendsSessionCookie.name.length + 1);
      await context.addCookies([{ name: nodeFriendsSessionCookie.name, value, url: base, secure: true, httpOnly: true }]);
      const page = await context.newPage();
      const result = await page.goto(base + "/amis");
      expect(page.url()).toBe(base + "/amis");
      expect(result?.headers()["cache-control"]).toContain("no-store");
      expect(await result?.text()).not.toContain("friend-fixture-" + name);
      return page;
    }
    const alice = await member("alice");
    const bob = await member("bob");

    const awaitList = (page: typeof alice, section: string) => page.getByRole("region", { name: section });
    const send = async (page: typeof alice, username: string) => {
      await page.getByLabel("Pseudo NodeWorld").fill(username);
      await page.getByRole("button", { name: "Envoyer la demande" }).click();
    };

    await send(alice, "bob");
    await expect(alice.getByRole("status")).toHaveText("Demande d’amitié envoyée.");
    await expect(awaitList(alice, "Demandes envoyées")).toContainText("@bob");
    await send(alice, "bob");
    await expect(alice.getByRole("alert")).toBeVisible();
    await expect(awaitList(alice, "Demandes envoyées").getByText("@bob", { exact: true })).toHaveCount(1);

    await bob.reload();
    await expect(awaitList(bob, "Demandes d’amis")).toContainText("@alice");
    await alice.getByRole("button", { name: "Annuler la demande" }).click();
    await expect(alice.getByRole("status")).toHaveText("Demande annulée.");
    await bob.getByRole("button", { name: "Accepter" }).click();
    await expect(bob.getByRole("alert")).toBeVisible();
    await expect(awaitList(bob, "Mes amis")).not.toContainText("@alice");

    await send(alice, "bob");
    await expect(alice.getByRole("status")).toHaveText("Demande d’amitié envoyée.");
    await bob.reload();
    await bob.getByRole("button", { name: "Refuser" }).click();
    await expect(bob.getByRole("status")).toHaveText("Demande refusée.");
    await expect(awaitList(bob, "Mes amis")).not.toContainText("@alice");

    await send(alice, "bob");
    await expect(alice.getByRole("status")).toHaveText("Demande d’amitié envoyée.");
    await bob.reload();
    await bob.getByRole("button", { name: "Accepter" }).click();
    await expect(bob.getByRole("status")).toHaveText("Vous êtes maintenant amis.");
    await expect(awaitList(bob, "Mes amis")).toContainText("@alice");
    await bob.getByRole("button", { name: "Retirer cet ami" }).click();
    await expect(bob.getByRole("status")).toHaveText("Ami retiré.");
    await alice.reload();
    await send(alice, "bob");
    await expect(alice.getByRole("status")).toHaveText("Demande d’amitié envoyée.");
    await bob.reload();
    await send(bob, "alice");
    await expect(bob.getByRole("status")).toHaveText("Vous êtes maintenant amis.");
    await expect(awaitList(bob, "Mes amis")).toContainText("@alice");
    await alice.reload();
    await expect(awaitList(alice, "Mes amis")).toContainText("@bob");
    await alice.getByRole("button", { name: "Retirer cet ami" }).click();
    await expect(alice.getByRole("status")).toHaveText("Ami retiré.");
    await bob.reload();
    await expect(awaitList(bob, "Mes amis")).not.toContainText("@alice");

    const waitlisted = await member("attente");
    await expect(waitlisted.getByRole("status")).toContainText("Ton accès à NodeFriends ne change pas.");
    await expect(waitlisted.getByRole("button", { name: "Envoyer la demande" })).toHaveCount(0);
    await waitlisted.getByRole("link", { name: /Fil d’actualité/ }).click();
    await expect(waitlisted.getByRole("heading", { name: "Fil d’actualité" })).toBeVisible();

    const rejected = await alice.request.post(base + "/amis", { headers: { Origin: "https://other.example" }, form: { intent: "send", username: "bob" } });
    // React Router rejette l’origin étrangère avant l’action ; sans Origin, l’action refuse elle-même.
    expect(rejected.status()).toBe(400);
    const missingOrigin = await alice.request.post(base + "/amis", { form: { intent: "send", username: "bob" } });
    expect(missingOrigin.status()).toBe(403);
    await bob.reload();
    await expect(awaitList(bob, "Demandes d’amis")).toHaveText(/Aucune demande reçue/);
  } finally {
    await Promise.all(contexts.map(context => context.close()));
    if (child.connected) child.disconnect();
    await childExit;
    await db.$disconnect();
  }
});

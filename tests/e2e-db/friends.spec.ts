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
      const context = await browser.newContext({
        ignoreHTTPSErrors: true,
        ...(name === "alice" ? { viewport: { width: 393, height: 852 }, isMobile: true, hasTouch: true } : {}),
      });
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

    // T-02.01 : la navigation réellement visible dépend de la largeur.
    const navigation = (page: typeof alice) => page.getByRole("navigation", { name: "Navigation principale" });
    await expect(navigation(alice)).toHaveCount(1);
    await expect(alice.locator(".member-rail")).toBeHidden();
    await expect(alice.locator(".member-bottom")).toBeVisible();
    await expect(navigation(alice).getByRole("link", { name: "Amis" })).toHaveAttribute("aria-current", "page");
    const bottom = (await alice.locator(".member-bottom").boundingBox())!;
    expect(bottom.y + bottom.height).toBeCloseTo(alice.viewportSize()!.height, 0);
    expect(await alice.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(alice.viewportSize()!.width);
    await expect(navigation(bob)).toHaveCount(1);
    await expect(bob.locator(".member-bottom")).toBeHidden();
    const rail = (await bob.locator(".member-rail").boundingBox())!;
    expect(rail.y + rail.height).toBeCloseTo(bob.viewportSize()!.height, 0);

    const awaitList = (page: typeof alice, section: string) => page.getByRole("region", { name: section });
    const send = async (page: typeof alice, username: string) => {
      await page.getByLabel("Pseudo NodeWorld").fill(username);
      await Promise.all([
        page.waitForResponse(response => response.request().method() === "POST"
          && new URL(response.url()).pathname.startsWith("/amis")),
        page.getByRole("button", { name: "Envoyer la demande" }).click(),
      ]);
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

    await send(alice, "comptebloque");
    await expect(alice.getByRole("alert")).toBeVisible();
    expect(await db.nodeFriendsPendingFriendRequest.count({ where: { userId: people.alice.id } })).toBe(0);
    await send(alice, "pseudo_inconnu");
    await expect(alice.getByRole("alert")).toBeVisible();
    expect(await db.nodeFriendsPendingFriendRequest.count({ where: { userId: people.alice.id } })).toBe(0);

    const waiting = await member("attente");
    const queueLabel = "Demandes conservées sur NodeFriends";
    const queue = awaitList(waiting, queueLabel);
    await send(waiting, "bob");
    await expect(waiting.getByRole("status")).toContainText("n’a pas encore été envoyée");
    await expect(queue).toContainText("@bob");
    await expect(awaitList(waiting, "Demandes envoyées")).toHaveCount(0);
    await waiting.reload();
    await expect(queue).toContainText("@bob");
    await send(waiting, "bob");
    await expect(waiting.getByRole("alert")).toContainText("existe déjà");
    expect(await db.nodeFriendsPendingFriendRequest.count({ where: { userId: people.attente.id } })).toBe(1);

    await send(waiting, "alice");
    await queue.getByRole("listitem").filter({ hasText: "@alice" }).getByRole("button", { name: "Annuler l’envoi" }).click();
    await expect(queue).not.toContainText("@alice");
    await bob.reload();
    await expect(awaitList(bob, "Demandes d’amis")).not.toContainText("@attente");

    const admitted = once(child, "message");
    child.send("admit");
    expect(await admitted).toEqual(["admitted"]);
    const secondTab = await waiting.context().newPage();
    await Promise.all([waiting.reload(), secondTab.goto(base + "/amis")]);
    await expect(awaitList(waiting, "Demandes envoyées")).toContainText("@bob");
    await expect(queue).toHaveCount(0);
    await bob.reload();
    await expect(awaitList(bob, "Demandes d’amis").getByText("@attente", { exact: true })).toHaveCount(1);
    const stats = once(child, "message");
    child.send("stats");
    expect(await stats).toEqual([{ acceptedWaitlistSends: 1 }]);
    expect(await db.nodeFriendsPendingFriendRequest.count({ where: { userId: people.attente.id } })).toBe(0);
    await navigation(waiting).getByRole("link", { name: "Fil d’actualité", exact: true }).click();
    await expect(waiting.getByRole("heading", { name: "Fil d’actualité" })).toBeVisible();
    await expect(navigation(waiting).getByRole("link", { name: "Fil d’actualité", exact: true })).toHaveAttribute("aria-current", "page");

    const rejected = await alice.request.post(base + "/amis", { headers: { Origin: "https://other.example" }, form: { intent: "send", username: "bob" } });
    // React Router rejette l’origin étrangère avant l’action ; sans Origin, l’action refuse elle-même.
    expect(rejected.status()).toBe(400);
    const missingOrigin = await alice.request.post(base + "/amis", { form: { intent: "send", username: "bob" } });
    expect(missingOrigin.status()).toBe(403);
    await bob.reload();
    await expect(awaitList(bob, "Demandes d’amis").getByRole("listitem")).toHaveCount(1);
    await expect(awaitList(bob, "Demandes d’amis")).not.toContainText("@alice");
  } finally {
    await Promise.allSettled(contexts.map(context => context.close()));
    if (child.connected) child.disconnect();
    await childExit;
    await db.$disconnect();
  }
});

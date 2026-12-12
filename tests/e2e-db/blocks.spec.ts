import { fork } from "node:child_process";
import { once } from "node:events";
import { expect, test } from "@playwright/test";
import { nodeFriendsSessionCookie } from "../../app/sessions/cookies.server";
import { createNodeFriendsDb } from "../../app/sessions/prisma.server";
import { createRenewableSessionStore } from "../../app/sessions/renewable-store.server";

test("T-21 · blocage partagé, groupes et historique Messenger en lecture seule", async ({ browser }) => {
  const database = new URL(process.env.NODEFRIENDS_TEST_DATABASE_URL ?? "postgresql://no-test-database.invalid");
  if (database.protocol !== "postgresql:" || !["127.0.0.1", "localhost"].includes(database.hostname) ||
    !/^\/nodefriends_test_[a-z0-9_]+$/.test(database.pathname) || database.search || database.hash) {
    throw new Error("Un PostgreSQL jetable local nodefriends_test_* est requis.");
  }
  const key = Buffer.alloc(32, 96);
  const child = fork("tests/fixtures/friends-ssr.mjs", [], {
    stdio: ["ignore", "inherit", "inherit", "ipc"],
    env: { ...process.env, NODE_ENV: "production", NODEFRIENDS_DM_FIXTURE: "1",
      NODEFRIENDS_DATABASE_URL: database.href, NODEFRIENDS_SESSION_KEY: key.toString("base64url"),
      NODEFRIENDS_OIDC_TRANSACTION_SECONDS: "60", COGNITO_REFRESH_TOKEN_VALIDITY_SECONDS: "600",
      COGNITO_CLIENT_AUTH_METHOD: "none", COGNITO_CLIENT_SECRET: "", COGNITO_ISSUER: "https://nodeworld.example/issuer",
      COGNITO_WEB_CLIENT_ID: "blocks-local", NODEWORLD_API_URL: "https://nodeworld.example/",
    },
  });
  const db = createNodeFriendsDb(database.href);
  const contexts: Awaited<ReturnType<typeof browser.newContext>>[] = [];
  const childExit = once(child, "exit");
  try {
    const [ready] = await Promise.race([
      once(child, "message"), childExit.then(([exitCode]) => { throw new Error("SSR arrêté : " + exitCode); }),
    ]);
    const { port, people } = ready as { port: number; people: Record<"alice" | "bob" | "attente", { id: string }> };
    const base = `https://127.0.0.1:${port}`;
    const store = createRenewableSessionStore(db, key);
    async function member(name: "alice" | "bob" | "attente") {
      const { id } = people[name];
      await db.nodeFriendsBetaInvite.create({ data: { userId: id } });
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
    const alice = await member("alice"), bob = await member("bob");
    const aliceId = people.alice.id, bobId = people.bob.id;
    const compact = { headers: { Origin: base }, maxRedirects: 0 };
    const priv = base + "/parametres/confidentialite";
    const block = base + "/confidentialite/bloquer?membre=" + bobId;
    const blockSelf = base + "/confidentialite/bloquer?membre=" + aliceId;
    const toBob = base + "/messages?avec=" + bobId, toAlice = base + "/messages?avec=" + aliceId;
    const group = await db.nodeFriendsGroup.create({ data: {
      name: "Groupe commun", visibility: "OPEN", members: { create: [{ userId: aliceId, role: "OWNER" }, { userId: bobId }] },
    } });
    const inGroup = await db.nodeFriendsPublication.create({ data: {
      authorId: bobId, groupId: group.id, body: "Contenu du groupe par Bob",
    } });
    const own = await db.nodeFriendsPublication.create({ data: { authorId: aliceId, audience: "PUBLIC", body: "Public par Alice" } });

    await alice.goto(base + "/parametres/compte");
    await alice.getByRole("link", { name: "Confidentialité" }).click();
    await expect(alice.getByText("Aucun compte bloqué.")).toBeVisible();
    expect((await alice.request.get(blockSelf)).status()).toBe(404);

    const ask = (page: typeof alice, username: string) =>
      page.request.post(base + "/amis", { ...compact, form: { intent: "send", username } });
    expect((await ask(alice, "bob")).ok()).toBe(true);
    await bob.goto(base + "/amis");
    await bob.getByRole("button", { name: "Accepter", exact: true }).click();
    await expect(bob.getByRole("region", { name: "Mes amis" })).toContainText("@alice");
    await alice.goto(base + "/groupes/" + group.id);
    await expect(alice.getByText("Contenu du groupe par Bob")).toBeVisible();
    expect((await alice.request.get(base + "/publications/" + inGroup.id)).status()).toBe(200);

    await alice.goto(toBob);
    await alice.getByLabel("Écrire un message", { exact: true }).fill("Un message à conserver.");
    await alice.getByRole("button", { name: "Envoyer", exact: true }).click();
    await expect(alice.getByRole("list", { name: "Historique de la conversation" })).toContainText("Un message à conserver.");
    await alice.getByLabel("Actions de la conversation").click();
    await alice.getByRole("link", { name: "Bloquer ce compte" }).click();
    await expect(alice.getByText(/dans NodeFriends, Messenger et NodeWorld VR/)).toBeVisible();
    const waitingPair = [
      { userId: aliceId, recipientUsername: "bob" }, { userId: bobId, recipientUsername: "alice" },
    ];
    await db.nodeFriendsPendingFriendRequest.createMany({ data: [
      ...waitingPair, { userId: aliceId, recipientUsername: "BOB" }, { userId: aliceId, recipientUsername: "attente" },
    ] });
    const queued = (userId: string, recipientUsername: string) => db.nodeFriendsPendingFriendRequest.findUnique({
      where: { userId_recipientUsername: { userId, recipientUsername } },
    });
    async function armBlockFailure(blockFailure: "refused" | "before" | "after") {
      const ready = once(child, "message");
      child.send({ blockFailure });
      await ready;
    }
    await alice.getByRole("link", { name: "Annuler", exact: true }).click();
    expect((await queued(aliceId, "bob"))?.state).toBe("WAITING");
    expect((await queued(bobId, "alice"))?.state).toBe("WAITING");
    await expect(alice).toHaveURL(toBob);
    await expect(alice.getByRole("button", { name: "Envoyer", exact: true })).toBeVisible();
    expect((await alice.request.post(block, { ...compact, form: { intent: "preview" } })).status()).toBe(400);
    expect((await alice.request.post(block, { ...compact, headers: { Origin: "https://other.invalid" }, form: { intent: "block" } })).status()).toBeGreaterThanOrEqual(400);
    expect((await alice.request.get(priv)).status()).toBe(200);

    // Ne pas visiter Amis avant de bloquer : son ouvreur automatique rejouerait les intentions du jeu de données.
    await armBlockFailure("refused");
    const refused = await alice.request.post(block, { ...compact, form: { intent: "block" } });
    expect(refused.status()).toBe(403);
    expect((await queued(aliceId, "bob"))?.state).toBe("WAITING");
    expect((await queued(bobId, "alice"))?.state).toBe("WAITING");
    await armBlockFailure("after");
    await alice.goto(block);
    await alice.getByRole("button", { name: "Confirmer le blocage" }).click();
    await expect(alice).toHaveURL(priv + "?resultat=bloque");
    expect(await queued(aliceId, "bob")).toBeNull();
    expect(await queued(bobId, "alice")).toBeNull();
    expect((await queued(aliceId, "BOB"))?.state).toBe("PAUSED_BLOCK");
    expect((await queued(aliceId, "attente"))?.state).toBe("WAITING");
    await db.nodeFriendsPendingFriendRequest.deleteMany({ where: { userId: aliceId, recipientUsername: "attente" } });
    await expect(alice.getByRole("list", { name: "Tes comptes bloqués" })).toContainText("bob");
    await bob.goto(priv);
    await expect(bob.getByText("Aucun compte bloqué.")).toBeVisible();
    const forgedUnblock = await bob.request.post(priv + "?debloquer=" + aliceId, { ...compact, form: { intent: "unblock" } });
    expect(forgedUnblock.status()).toBe(404);

    for (const [page, url, peer] of [[alice, toBob, bobId], [bob, toAlice, aliceId]] as const) {
      await page.goto(url);
      await expect(page.getByText("Conversation en lecture seule.")).toBeVisible();
      await expect(page.getByRole("list", { name: "Historique de la conversation" })).toContainText("Un message à conserver.");
      expect((await page.request.post(base + "/messages", {
        ...compact, form: { intent: "send", body: "Ne doit pas partir", peer },
      })).status()).toBe(403);
      await page.goto(base + "/amis");
      await expect(page.getByRole("region", { name: "Mes amis" })).toContainText("Aucun ami");
    }
    const blockedFriend = await ask(bob, "alice");
    expect(blockedFriend.status()).toBe(404);
    expect(await blockedFriend.text()).not.toContain("a bloqué");
    await alice.goto(base + "/groupes/" + group.id);
    await expect(alice.getByText("Contenu du groupe par Bob")).toHaveCount(0);
    expect((await alice.request.get(base + "/publications/" + inGroup.id)).status()).toBe(404);
    expect((await bob.request.get(base + "/publications/" + own.id)).status()).toBe(404);
    const guest = await browser.newContext({ ignoreHTTPSErrors: true });
    contexts.push(guest);
    expect((await guest.request.get(base + "/publications/" + own.id)).status()).toBe(200);
    expect((await guest.request.get(priv, { maxRedirects: 0 })).status()).toBe(302);

    await alice.goto(priv);
    await alice.getByRole("link", { name: "Débloquer bob" }).click();
    await expect(alice.getByText("L’amitié ne sera pas rétablie automatiquement.")).toBeVisible();
    await alice.getByRole("button", { name: "Confirmer le déblocage" }).click();
    await expect(alice.getByRole("status")).toContainText("L’amitié n’a pas été rétablie.");
    await alice.goto(base + "/amis");
    await expect(alice.getByRole("region", { name: "Mes amis" })).toContainText("Aucun ami");
    expect((await alice.request.get(base + "/publications/" + inGroup.id)).status()).toBe(200);
    await expect(alice.getByRole("region", { name: "Demandes envoyées" })).toContainText("Aucune demande envoyée.");
    expect((await queued(aliceId, "BOB"))?.state).toBe("PAUSED_BLOCK");
    expect((await alice.request.post(base + "/amis", { ...compact, form: { intent: "replay-local" } })).ok()).toBe(true);
    expect((await queued(aliceId, "BOB"))?.state).toBe("PAUSED_BLOCK");

    expect((await ask(bob, "alice")).ok()).toBe(true);
    await alice.reload();
    await expect(alice.getByRole("region", { name: "Demandes d’amis" })).toContainText("@bob");
    await alice.getByLabel("Actions pour @bob").click();
    await alice.getByRole("link", { name: "Bloquer bob" }).click();
    await alice.getByRole("button", { name: "Confirmer le blocage" }).click();
    await expect(alice).toHaveURL(priv + "?resultat=bloque");
    await bob.goto(base + "/amis");
    await expect(bob.getByRole("region", { name: "Demandes envoyées" })).toContainText("Aucune demande envoyée.");

    // Une coupure avant confirmation ne doit pas provoquer un renvoi des intentions.
    await alice.goto(priv);
    await alice.getByRole("link", { name: "Débloquer bob" }).click();
    await alice.getByRole("button", { name: "Confirmer le déblocage" }).click();
    await expect(alice).toHaveURL(priv + "?resultat=debloque");
    await db.nodeFriendsPendingFriendRequest.createMany({ data: waitingPair });
    await armBlockFailure("before");
    expect((await alice.request.post(block, { ...compact, form: { intent: "block" } })).status()).toBe(503);
    expect((await queued(aliceId, "bob"))?.state).toBe("PAUSED_BLOCK");
    expect((await queued(bobId, "alice"))?.state).toBe("PAUSED_BLOCK");
    await alice.goto(base + "/amis");
    await expect(alice.getByRole("region", { name: "Demandes envoyées" })).toContainText("Aucune demande envoyée.");
  } finally {
    await Promise.allSettled(contexts.map(context => context.close()));
    if (child.connected) child.disconnect();
    await childExit;
    await db.$disconnect();
  }
});

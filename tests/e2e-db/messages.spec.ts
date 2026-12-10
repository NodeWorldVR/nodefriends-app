import { fork } from "node:child_process";
import { once } from "node:events";
import { expect, test } from "@playwright/test";
import { nodeFriendsSessionCookie } from "../../app/sessions/cookies.server";
import { createNodeFriendsDb } from "../../app/sessions/prisma.server";
import { createRenewableSessionStore } from "../../app/sessions/renewable-store.server";

test("T-09/T-27 · historique Messenger partagé, événements WebSocket et confirmation perdue", async ({ browser }) => {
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
      COGNITO_WEB_CLIENT_ID: "messages-local", NODEWORLD_API_URL: "https://nodeworld.example/",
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
    const alice = await member("alice");
    const bob = await member("bob");
    const waiting = await member("attente");
    async function fixture(op: string, from = "alice", to = "bob", body?: string) {
      const pending = once(child, "message");
      child.send({ dm: { op, from, to, body } });
      const [result] = await pending;
      return result as { sockets?: number; recipientSockets?: number; threadId?: string; messages?: string[]; status?: number; armed?: boolean };
    }
    const guest = await browser.newContext({ ignoreHTTPSErrors: true });
    contexts.push(guest);
    expect((await guest.request.get(base + "/messages", { maxRedirects: 0 })).status()).toBe(302);
    expect((await guest.request.get(base + "/messages/evenements")).status()).toBe(401);

    await waiting.goto(base + "/messages");
    await expect(waiting.getByRole("alert")).toContainText("en attente du jeu VR");
    await bob.goto(base + "/messages");
    await expect.poll(async () => (await fixture("snapshot")).recipientSockets).toBe(1);
    await alice.goto(base + "/messages");
    const newMessage = alice.getByRole("button", { name: "Nouveau message", exact: true });
    await expect(alice.getByLabel("Nouveau message · lien du profil NodeWorld")).toBeHidden();
    await newMessage.press("Enter");
    await expect(newMessage).toHaveAttribute("aria-expanded", "true");
    await alice.getByLabel("Nouveau message · lien du profil NodeWorld").fill("https://app.nodeworldvr.com/users/" + people.bob.id);
    await alice.getByRole("button", { name: "Ouvrir une conversation" }).click();
    await expect(alice).toHaveURL(base + "/messages?avec=" + people.bob.id);

    const editor = alice.getByLabel("Écrire un message", { exact: true });
    const pane = alice.getByRole("region", { name: "Conversation sélectionnée" });
    const box = await editor.boundingBox();
    const frame = await pane.boundingBox();
    expect(box && frame && frame.y + frame.height - (box.y + box.height) < 80).toBeTruthy();
    const send = alice.getByRole("button", { name: "Envoyer", exact: true });
    await expect(send).toBeDisabled();
    await expect(alice.getByText("Le premier message sera une demande de conversation.")).toBeVisible();
    await test.step("T-27.02 · un message composé d’espaces n’est jamais envoyé", async () => {
      await editor.fill("   ");
      await expect(send).toBeDisabled();
      const refused = await alice.request.post(base + "/messages", {
        headers: { Origin: base }, form: { intent: "send", peer: people.bob.id, body: "   " },
      });
      expect(refused.status()).toBe(400);
      expect((await fixture("snapshot")).messages).toEqual([]);
    });
    await editor.fill("Demande de discussion.");
    await send.click();
    await expect(alice.getByText("Ta demande est en attente d’acceptation.")).toBeVisible();

    // Le second client reçoit la notification via le vrai socket du banc de test.
    const incoming = bob.getByRole("region", { name: "Demandes de message" });
    await expect(incoming).toContainText("Demande de discussion.");
    await incoming.getByRole("link", { name: /alice/ }).click();
    await bob.getByRole("button", { name: "Accepter la demande" }).click();
    await expect(bob.getByLabel("Écrire un message", { exact: true })).toBeVisible();
    await expect(alice.getByLabel("Écrire un message", { exact: true })).toBeVisible();

    const bobSecondTab = await bob.context().newPage();
    await bobSecondTab.goto(base + "/messages");
    await expect.poll(async () => (await fixture("snapshot")).recipientSockets).toBe(2);
    const alerts = () => db.nodeFriendsNotification.findMany({ where: { recipientId: people.bob.id, kind: "messenger_message" } });
    await expect.poll(async () => (await alerts()).length).toBe(1);
    expect(await db.nodeFriendsNotification.count({ where: { recipientId: people.alice.id, kind: "messenger_message" } })).toBe(0);
    for (let i = 0; i < 2; i++) expect((await fixture("external", "alice", "bob", "Deux envois identiques.")).status).toBe(200);
    await expect.poll(async () => (await alerts()).length).toBe(3);
    const entries = await alerts();
    expect(new Set(entries.map(row => row.eventId)).size).toBe(3);
    expect(JSON.stringify(entries)).not.toContain("Deux envois identiques.");
    await bobSecondTab.goto(base + "/parametres/notifications");
    await bobSecondTab.getByRole("switch", { name: "Messenger" }).click();
    await expect(bobSecondTab.getByRole("status")).toContainText("Préférence enregistrée : Messenger.");
    expect((await fixture("external", "alice", "bob", "Sans nouvelle alerte.")).status).toBe(200);
    await expect(bob.getByRole("list", { name: "Historique de la conversation" }).getByText("Sans nouvelle alerte.")).toBeVisible();
    expect(await alerts()).toHaveLength(3);
    await bobSecondTab.close();

    const external = await fixture("external", "bob", "alice", "Réponse depuis Messenger simulé.");
    expect(external.status).toBe(200);
    const history = alice.getByRole("list", { name: "Historique de la conversation" });
    await expect(history).toContainText("Réponse depuis Messenger simulé.");
    expect((await fixture("drop")).armed).toBe(true);
    await editor.fill("Une seule copie, confirmation perdue.");
    await send.click();
    await expect(alice.getByRole("status")).toContainText("Envoi non confirmé.");
    await expect(editor).toHaveValue("Une seule copie, confirmation perdue.");
    await expect(send).toBeDisabled();
    await alice.getByRole("button", { name: "Actualiser la conversation" }).click();
    await expect(history.getByText("Une seule copie, confirmation perdue.", { exact: true })).toHaveCount(1);
    await expect(editor).toHaveValue("Une seule copie, confirmation perdue.");
    expect((await fixture("snapshot")).messages).toEqual(["Demande de discussion.", "Deux envois identiques.", "Deux envois identiques.", "Sans nouvelle alerte.", "Réponse depuis Messenger simulé.", "Une seule copie, confirmation perdue."]);

    await test.step("T-07.03 · le raccourci Message de Mes amis rouvre l’historique existant", async () => {
      const before = (await fixture("snapshot")).messages;
      for (const [page, username] of [[alice, "bob"], [bob, "alice"]] as const) {
        expect((await page.request.post(base + "/amis", {
          headers: { Origin: base }, form: { intent: "send", username },
        })).ok()).toBe(true);
      }
      await alice.goto(base + "/amis");
      const row = alice.getByRole("region", { name: "Mes amis", exact: true })
        .getByRole("listitem").filter({ hasText: "@bob" });
      const link = row.getByRole("link", { name: "Message", exact: true });
      await expect(link).toHaveAttribute("href", "/messages?avec=" + people.bob.id);
      await link.click();
      await expect(alice).toHaveURL(base + "/messages?avec=" + people.bob.id);
      await expect(history.getByText("Demande de discussion.", { exact: true })).toBeVisible();
      await expect(history.getByText("Réponse depuis Messenger simulé.", { exact: true })).toBeVisible();
      await expect(history.getByText("Une seule copie, confirmation perdue.", { exact: true })).toHaveCount(1);
      expect((await fixture("snapshot")).messages).toEqual(before);
    });

    await test.step("T-27.03 · le blocage met l’échange en lecture seule et conserve le brouillon", async () => {
      await editor.fill("Brouillon gardé pendant le blocage.");
      await fixture("block");
      await expect(alice.getByText("Conversation en lecture seule.")).toBeVisible();
      await expect(bob.getByText("Conversation en lecture seule.")).toBeVisible();
      await expect(history).toContainText("Demande de discussion.");
      const attempted = await alice.request.post(base + "/messages", {
        headers: { Origin: base }, form: { intent: "send", peer: people.bob.id, body: "Envoi bloqué" },
    });
    expect(attempted.status()).toBe(403);
    expect((await fixture("snapshot")).messages).toHaveLength(6);

    await expect(editor).toHaveValue("Brouillon gardé pendant le blocage.");
    await expect(editor).toHaveAttribute("readonly", "");
    await expect(send).toBeDisabled();
    });

    const admitted = once(child, "message");
    child.send("admit");
    await admitted;
    await waiting.goto(base + "/messages?avec=" + people.alice.id);
    await expect(waiting.getByText("Demande de discussion.")).toHaveCount(0);
    await test.step("T-27.01 · le lien d’un échange ne l’ouvre pas pour un tiers", async () => {
      const threadId = (await fixture("snapshot")).threadId;
      expect(threadId).toBeTruthy();
      const response = await waiting.goto(base + "/messages?avec=" + threadId);
      expect(response?.status()).toBe(404);
      const html = await response?.text();
      expect(html).not.toContain("Demande de discussion.");
      expect(html).not.toContain("Réponse depuis Messenger simulé.");
      expect(html).not.toContain(people.alice.id);
      expect(html).not.toContain(people.bob.id);
      await expect(waiting.getByRole("region", { name: "Conversation sélectionnée" })).toHaveCount(0);
    });
    const source = await (await alice.request.get(base + "/messages?avec=" + people.bob.id)).text();
    expect(source).not.toContain("friend-fixture-");
  } finally {
    await Promise.allSettled(contexts.map(context => context.close()));
    if (child.connected) child.disconnect();
    await childExit;
    await db.$disconnect();
  }
});

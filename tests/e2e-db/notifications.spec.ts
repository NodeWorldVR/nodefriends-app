import { fork } from "node:child_process";
import { randomUUID } from "node:crypto";
import { once } from "node:events";
import { expect, test } from "@playwright/test";
import { nodeFriendsSessionCookie } from "../../app/sessions/cookies.server";
import { createNodeFriendsDb } from "../../app/sessions/prisma.server";
import { createRenewableSessionStore } from "../../app/sessions/renewable-store.server";

test("T-28 · cloche, réception en direct et lecture indépendante", async ({ browser }) => {
  const database = new URL(process.env.NODEFRIENDS_TEST_DATABASE_URL ?? "postgresql://no-test-database.invalid");
  if (database.protocol !== "postgresql:" || !["127.0.0.1", "localhost"].includes(database.hostname) ||
    !/^\/nodefriends_test_[a-z0-9_]+$/.test(database.pathname) || database.search || database.hash) {
    throw new Error("Un PostgreSQL jetable local nodefriends_test_* est requis.");
  }
  const key = Buffer.alloc(32, 96);
  const child = fork("tests/fixtures/friends-ssr.mjs", [], {
    stdio: ["ignore", "inherit", "inherit", "ipc"],
    env: { ...process.env, NODE_ENV: "production", NODEFRIENDS_DM_FIXTURE: "1", NODEFRIENDS_MENTIONS_FIXTURE: "1",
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
    const alice = await member("alice"), bob = await member("bob"), eve = await member("attente");
    async function fixture(op: string, from = "alice", to = "bob", body?: string) {
      const pending = once(child, "message");
      child.send({ dm: { op, from, to, body } });
      const [result] = await pending;
      return result as { recipientSockets?: number; unread?: number; status?: number };
    }
    const bell = bob.getByRole("link", { name: /^Notifications/ });
    await bob.goto(base + "/fil");
    await expect(bell).toHaveAccessibleName("Notifications");
    await expect(bob.getByRole("navigation", { name: "Navigation principale" }).filter({ visible: true })).toHaveCount(1);

    // L’amitié est créée par l’API officielle de test, sans historique de messages importé.
    await expect.poll(async () => (await fixture("snapshot")).recipientSockets).toBe(1);
    expect((await alice.request.post(base + "/amis", { headers: { Origin: base }, form: { intent: "send", username: "bob" } })).ok()).toBe(true);
    await expect(bell).toHaveAccessibleName("Notifications : 1 non lue");
    await bell.click();
    await expect(bob.getByText("Nouvelle demande d’amitié")).toBeVisible();
    await bob.getByRole("button", { name: "Ouvrir", exact: true }).click();
    await expect(bob).toHaveURL(base + "/amis");
    await bob.getByRole("button", { name: "Accepter", exact: true }).click();
    await expect(bob.getByText("Vous êtes maintenant amis.")).toBeVisible();
    await bob.goto(base + "/notifications");
    const lists = bob.getByRole("list", { name: "Tes notifications" });
    await expect(lists.getByText("Nouvelle demande d’amitié")).toBeVisible();
    const mirror = await bob.context().newPage();
    await mirror.goto(base + "/fil");
    await expect.poll(async () => (await fixture("snapshot")).recipientSockets).toBe(2);

    for (let i = 0; i < 2; i++) expect((await fixture("external", "alice", "bob", "Même corps privé.")).status).toBe(200);
    await fixture("repeat");
    const message = lists.getByRole("listitem").filter({ hasText: "Nouveau message Messenger" });
    await expect(message).toHaveCount(2);
    await expect(bell).toHaveAccessibleName("Notifications : 2 non lues");
    await expect(lists).not.toContainText("Même corps privé.");
    await expect(lists).not.toContainText("alice");
    expect(await (await alice.request.get(base + "/notifications/compteur")).json()).toEqual({ unread: 0 });
    expect((await fixture("snapshot")).unread).toBe(2);
    const first = await message.first().locator('[name="id"]').inputValue();
    expect((await eve.request.post(base + "/notifications", {
      headers: { Origin: base }, form: { id: first, intent: "read" },
    })).status()).toBe(404);

    await message.first().getByRole("button", { name: "Marquer comme lue" }).click();
    await expect(bell).toHaveAccessibleName("Notifications : 1 non lue");
    await expect(message.nth(1).getByText("Non lue")).toBeVisible();
    expect((await fixture("snapshot")).unread).toBe(2);
    await message.nth(1).getByRole("button", { name: "Ouvrir", exact: true }).click();
    await expect(bob).toHaveURL(base + "/messages");
    expect((await fixture("snapshot")).unread).toBe(2);
    await bob.goto(base + "/messages?avec=" + people.alice.id);
    expect((await fixture("snapshot")).unread).toBe(0);

    // Une coupure ne déclenche ni lecture de l’historique ni rattrapage.
    await mirror.close();
    await bob.goto("about:blank");
    await expect.poll(async () => (await fixture("snapshot")).recipientSockets).toBe(0);
    expect((await fixture("external", "alice", "bob", "Hors connexion.")).status).toBe(200);
    await bob.goto(base + "/notifications");
    await expect(message).toHaveCount(2);
    expect((await fixture("snapshot")).unread).toBe(1);

    // Une ancienne alerte n’affiche pas l’auteur ni le contenu après changement d’accès.
    const post = await db.nodeFriendsPublication.create({ data: {
      authorId: people.alice.id, audience: "PUBLIC", body: "Contenu qui ne doit pas fuiter", commentPolicy: "MEMBERS",
    } });
    const comments = base + "/publications/" + post.id + "/commentaires";
    expect((await bob.request.post(comments, {
      headers: { Origin: base }, form: { intent: "comment", body: "Commentaire de Bob" },
    })).ok()).toBe(true);
    const parent = await db.nodeFriendsPublicationComment.findFirstOrThrow({ where: { publicationId: post.id } });
    expect(await db.nodeFriendsNotification.count({ where: { recipientId: people.alice.id, kind: "comment", targetId: post.id } })).toBe(1);
    expect((await alice.request.post(comments, {
      headers: { Origin: base }, form: { intent: "comment", body: "Réponse qui ne doit pas fuiter", parentId: parent.id },
    })).ok()).toBe(true);
    await db.nodeFriendsPublication.update({ where: { id: post.id }, data: { hiddenByReportId: randomUUID() } });
    await bob.reload();
    await lists.getByRole("listitem").filter({ hasText: "Nouvelle réponse" }).getByRole("button", { name: "Ouvrir", exact: true }).click();
    await expect(bob.getByRole("status")).toContainText("n’est plus disponible");
    await expect(bob.locator("body")).not.toContainText("ne doit pas fuiter");
    expect((await fixture("snapshot")).unread).toBe(1);

    // Les mentions sont enregistrées au premier envoi, mais ni visibles ni comptées sans contrôle.
    const admitted = once(child, "message");
    child.send("admit");
    await admitted;
    const mentionHandle = "qa_" + people.attente.id.slice(0, 8);
    const ownerHandle = "qa_" + people.alice.id.slice(0, 8);
    const recipient = people.attente.id;
    const setMentionName = (userId: string, username: string) =>
      db.nodeFriendsPublicIdentity.upsert({ where: { userId }, create: { userId, username }, update: { username } });
    await setMentionName(recipient, mentionHandle);
    const compose = base + "/publications/creer";
    const publish = async (body: string, audience: "PUBLIC" | "FRIENDS") => {
      const result = await alice.request.post(compose, { headers: { Origin: base }, form: { intent: "publish", body, audience }, maxRedirects: 0 });
      expect(result.status()).toBe(303);
      return result.headers().location.split("/").at(-1)!;
    };
    const pending = { recipientId: people.attente.id, mentionPending: true };
    const privateId = await publish("Texte privé @" + mentionHandle, "FRIENDS");
    const publicId = await publish("Texte public @" + mentionHandle + " @" + mentionHandle.toUpperCase(), "PUBLIC");
    expect(await db.nodeFriendsNotification.count({ where: { ...pending, targetId: publicId } })).toBe(1);
    expect(await db.nodeFriendsNotification.count({ where: { ...pending, targetId: privateId } })).toBe(1);
    const queued = await db.nodeFriendsNotification.findFirstOrThrow({ where: { ...pending, targetId: publicId } });
    await test.step("T-40.02 · une panne d’identité garde la mention privée jusqu’à la prochaine activité", async () => {
      const setOutage = async (value: boolean) => {
        const notified = once(child, "message");
        child.send({ mentionProfileOutage: value });
        expect((await notified)[0]).toBe("mention-profile-outage-updated");
      };
      await setOutage(true);
      try {
        // Une action de document peut également relancer les chargeurs.
        expect((await eve.request.post(base + "/notifications", {
          headers: { Origin: base }, form: { id: queued.id, intent: "open" },
        })).status()).toBe(404);
        expect(await (await eve.request.get(base + "/notifications/compteur")).json()).toEqual({ unread: 0 });
        const retained = await db.nodeFriendsNotification.findUniqueOrThrow({ where: { id: queued.id } });
        expect(retained.mentionPending).toBe(true);
        await eve.goto(base + "/notifications");
        await expect(eve.getByText("Tu as été mentionné dans une publication")).toHaveCount(0);
        await expect(eve.locator("body")).not.toContainText("Texte public");
      } finally {
        await setOutage(false);
      }
    });
    const counts = await eve.request.get(base + "/notifications/compteur");
    expect(await counts.json()).toEqual({ unread: 1 });
    expect(await db.nodeFriendsNotification.count({ where: { recipientId: people.attente.id, targetId: privateId } })).toBe(0);
    await eve.goto(base + "/notifications");
    const eveList = eve.getByRole("list", { name: "Tes notifications" });
    await expect(eveList.getByText("Tu as été mentionné dans une publication")).toHaveCount(1);
    await expect(eveList).not.toContainText("Texte public");
    await expect(eveList).not.toContainText("Texte privé");

    const contextPost = await db.nodeFriendsPublication.create({ data: {
      authorId: people.alice.id, audience: "PUBLIC", body: "Contexte public de la mention", commentPolicy: "MEMBERS",
    } });
    await setMentionName(people.alice.id, ownerHandle);
    const targetComments = base + "/publications/" + contextPost.id + "/commentaires";
    expect((await bob.request.post(targetComments, {
      headers: { Origin: base }, form: { intent: "comment", body: "Salut @" + mentionHandle + " et @" + ownerHandle },
    })).ok()).toBe(true);
    const comment = await db.nodeFriendsPublicationComment.findFirstOrThrow({ where: { publicationId: contextPost.id } });
    expect(await db.nodeFriendsNotification.count({ where: { recipientId: people.alice.id, eventId: comment.id } })).toBe(1);
    expect(await db.nodeFriendsNotification.count({ where: { ...pending, eventId: comment.id } })).toBe(1);
    await eve.reload();
    await expect(eveList.getByText("Tu as été mentionné dans un commentaire")).toHaveCount(1);
    await expect(eveList).not.toContainText("Salut @" + mentionHandle);

    const edit = await bob.request.post(targetComments, { headers: { Origin: base },
      form: { intent: "edit", commentId: comment.id, body: "Hello @" + mentionHandle + " et @" + ownerHandle } });
    expect(edit.ok()).toBe(true);
    expect(await db.nodeFriendsNotification.count({ where: { recipientId: people.attente.id, eventId: comment.id } })).toBe(1);
    const initiallyPlain = await publish("Texte sans mention", "PUBLIC");
    const updated = await alice.request.post(base + "/publications/" + initiallyPlain + "/modifier", {
      headers: { Origin: base }, form: { revision: "0", audience: "PUBLIC", body: "Nouvelle mention en édition @" + mentionHandle }, maxRedirects: 0,
    });
    expect(updated.status()).toBe(303);
    expect(await db.nodeFriendsNotification.count({ where: { targetId: initiallyPlain } })).toBe(0);

    await db.nodeFriendsPublication.update({ where: { id: contextPost.id }, data: { audience: "FRIENDS" } });
    const commentMention = eveList.getByRole("listitem").filter({ hasText: "Tu as été mentionné dans un commentaire" });
    await commentMention.getByRole("button", { name: "Ouvrir", exact: true }).click();
    await expect(eve.getByRole("status")).toContainText("n’est plus disponible");
    await expect(eve.locator("body")).not.toContainText("Contexte public de la mention");

    // Le groupe privé donne ses propres droits, même entre des personnes non amies.
    await eve.goto("about:blank");
    const outsider = "qa_" + people.bob.id.slice(0, 8);
    await setMentionName(people.bob.id, outsider);
    const group = await db.nodeFriendsGroup.create({ data: {
      name: "Groupe des mentions", visibility: "PRIVATE", members: { create: [{ userId: people.alice.id, role: "OWNER" }, { userId: recipient }] },
    } });
    const inGroup = async () => {
      const response = await alice.request.post(compose + "?groupe=" + group.id, {
        headers: { Origin: base }, form: { intent: "publish", body: "Contenu du groupe @" + mentionHandle + " @" + outsider }, maxRedirects: 0,
      });
      expect(response.status()).toBe(303);
      return response.headers().location.split("/").at(-1)!;
    };
    const accepted = await inGroup();
    expect(await db.nodeFriendsNotification.count({ where: { ...pending, targetId: accepted } })).toBe(1);
    expect(await db.nodeFriendsNotification.count({ where: { recipientId: people.bob.id, targetId: accepted } })).toBe(0);
    await eve.request.get(base + "/notifications/compteur");
    expect(await db.nodeFriendsNotification.count({ where: { recipientId: recipient, targetId: accepted, mentionPending: false } })).toBe(1);
    const lostMembership = await inGroup();
    await db.nodeFriendsGroupMember.delete({ where: { groupId_userId: { groupId: group.id, userId: recipient } } });
    await eve.request.get(base + "/notifications/compteur");
    expect(await db.nodeFriendsNotification.count({ where: { recipientId: recipient, targetId: lostMembership } })).toBe(0);
    await test.step("T-13.01 · seules les catégories internes sont réglables, séparément par compte", async () => {
      const settings = base + "/parametres/notifications";
      const names = ["Amis", "Abonnements", "Commentaires et mentions", "Groupes", "Modération", "Messenger"];
      await bob.goto(settings);
      const main = bob.getByRole("main");
      await expect(main.getByRole("combobox")).toHaveCount(names.length);
      for (const name of names) await expect(main.getByRole("combobox", { name, exact: true })).toBeVisible();
      const others = main.getByRole("heading", { name: "Autres canaux", exact: true });
      await expect(others).toBeVisible();
      await expect(main.getByText("Les e-mails et les notifications du navigateur ne sont pas proposés.")).toBeVisible();
      const group = main.getByRole("combobox", { name: "Groupes", exact: true });
      const messages = main.getByRole("combobox", { name: "Messenger", exact: true });
      const messageSetting = await messages.inputValue();
      await group.selectOption("off");
      await main.getByRole("button", { name: "Enregistrer : Groupes", exact: true }).click();
      await expect(main.getByRole("status")).toContainText("Préférence enregistrée : Groupes.");
      await bob.reload();
      await expect(group).toHaveValue("off");
      await expect(messages).toHaveValue(messageSetting);
      await alice.goto(settings);
      await expect(alice.getByRole("combobox", { name: "Groupes", exact: true })).toHaveValue("on");
    });
  } finally {
    await Promise.allSettled(contexts.map(context => context.close()));
    if (child.connected) child.disconnect();
    await childExit;
    await db.$disconnect();
  }
});

import { createDecipheriv, createHmac, randomUUID } from "node:crypto";
import { reportHref } from "../../app/moderation/reports";
import { pruneModerationAudit } from "../../app/moderation/audit.server";
import { purgeExpiredMessengerEvidence } from "../../app/moderation/reports.server";
import { fork } from "node:child_process";
import { once } from "node:events";
import { expect, test } from "@playwright/test";
import { nodeFriendsSessionCookie } from "../../app/sessions/cookies.server";
import { createNodeFriendsDb } from "../../app/sessions/prisma.server";
import { createRenewableSessionStore } from "../../app/sessions/renewable-store.server";

test("T-29 · cibles, confirmation, sélection privée et purge des extraits", async ({ browser }) => {
  const database = new URL(process.env.NODEFRIENDS_TEST_DATABASE_URL ?? "postgresql://no-test-database.invalid");
  if (database.protocol !== "postgresql:" || !["127.0.0.1", "localhost"].includes(database.hostname) ||
    !/^\/nodefriends_test_[a-z0-9_]+$/.test(database.pathname) || database.search || database.hash) {
    throw new Error("Un PostgreSQL jetable local nodefriends_test_* est requis.");
  }
  const key = Buffer.alloc(32, 96);
  const child = fork("tests/fixtures/friends-ssr.mjs", [], {
    stdio: ["ignore", "inherit", "inherit", "ipc"],
    env: { ...process.env, NODE_ENV: "production", NODEFRIENDS_DM_FIXTURE: "1", NODEFRIENDS_MODERATION_FIXTURE: "1",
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
      return result as { sockets?: number; messages?: string[]; status?: number; armed?: boolean };
    }
    const guest = await browser.newContext({ ignoreHTTPSErrors: true });
    contexts.push(guest);
    const bobId = people.bob.id, aliceId = people.alice.id;
    const pub = await db.nodeFriendsPublication.create({ data: { authorId: bobId, body: "Publication test", audience: "PUBLIC" } });
    const privatePost = await db.nodeFriendsPublication.create({ data: { authorId: bobId, body: "Réservé aux amis" } });
    const photo = await db.nodeFriendsMedia.create({ data: { ownerId: bobId, kind: "PHOTO", fileName: "photo.webp",
      objectKey: randomUUID(), mimeType: "image/webp", sizeBytes: 36, ready: true } });
    await db.nodeFriendsPublishedMedia.create({ data: { publicationId: pub.id, position: 1, mediaId: photo.id,
      objectKey: randomUUID(), mimeType: "image/webp" } });
    const comment = await db.nodeFriendsPublicationComment.create({ data: { publicationId: pub.id, authorId: bobId, body: "Un commentaire" } });
    const group = await db.nodeFriendsGroup.create({ data: { name: "Groupe test", visibility: "OPEN", members: { create: { userId: bobId, role: "OWNER" } } } });
    const detail = base + "/publications/" + pub.id;
    await test.step("visiteur, cible privée et annulation", async () => {
      const path = reportHref("publication", pub.id);
      expect((await guest.request.get(base + path, { maxRedirects: 0 })).status()).toBe(302);
      expect((await alice.request.get(base + reportHref("publication", privatePost.id))).status()).toBe(404);
      await alice.goto(detail);
      await alice.getByRole("link", { name: "Signaler la publication" }).click();
      await expect(alice.getByRole("heading", { name: "Signaler : Publication" })).toBeVisible();
      await alice.getByLabel("Motif du signalement").selectOption("spam");
      await alice.getByRole("link", { name: "Annuler" }).click();
      expect(await db.nodeFriendsReport.count({ where: { reporterId: aliceId } })).toBe(0);
    });

    await test.step("un droit perdu entre l’ouverture et l’envoi bloque le signalement", async () => {
      const changed = await db.nodeFriendsPublication.create({ data: { authorId: bobId, body: "Cible de test", audience: "PUBLIC" } });
      await alice.goto(base + reportHref("publication", changed.id));
      await expect(alice.getByRole("heading", { name: "Signaler : Publication" })).toBeVisible();
      await alice.getByLabel("Motif du signalement").selectOption("spam");
      await db.nodeFriendsPublication.update({ where: { id: changed.id }, data: { audience: "FRIENDS" } });
      await alice.getByRole("button", { name: "Envoyer le signalement" }).click();
      await expect(alice.getByRole("alert")).toHaveText("Ce contenu n’est plus disponible.");
      expect(await db.nodeFriendsReport.count({ where: { reporterId: aliceId, targetId: changed.id } })).toBe(0);
    });

    await test.step("publications, médias, commentaires, profils et groupes", async () => {
      for (const [kind, link, heading] of [
        ["publication", "Signaler la publication", "Publication"], ["media", "Signaler ce média", "Média"],
        ["comment", "Signaler le commentaire", "Commentaire"], ["profile", "Signaler le profil", "Profil"],
        ["group", "Signaler le groupe", "Groupe"],
      ]) {
        await alice.goto(kind === "group" ? base + "/groupes/" + group.id : detail);
        if (kind === "profile") await alice.getByLabel("Gérer la publication").click();
        await alice.getByRole("link", { name: link, exact: true }).click();
        await expect(alice.getByRole("heading", { name: "Signaler : " + heading })).toBeVisible();
        const submission = await alice.locator('input[name="submission"]').inputValue();
        await alice.getByLabel("Motif du signalement").selectOption("sexualization_adult");
        await alice.getByRole("button", { name: "Envoyer le signalement" }).click();
        await expect(alice.getByRole("status")).toHaveText("Signalement reçu.");
        const row = await db.nodeFriendsReport.findFirstOrThrow({ where: { reporterId: aliceId, submissionId: submission } });
        expect(row.targetKind).toBe(kind);
        expect(row.targetId).toBe(kind === "group" ? group.id : kind === "profile" ? bobId : kind === "comment" ? comment.id : pub.id);
        expect(row.mediaPosition).toBe(kind === "media" ? 1 : null);
        const replay = await alice.request.post(alice.url(), { headers: { Origin: base }, form: {
          intent: "send", reason: "sexualization_adult", details: "", submission,
        } });
        expect(replay.ok()).toBe(true);
        expect(await db.nodeFriendsReport.count({ where: { reporterId: aliceId, submissionId: submission } })).toBe(1);
      }
    });

    await test.step("Messenger : seuls le message confirmé et le contexte choisi sont conservés", async () => {
      expect((await fixture("external", "bob", "alice", "Extrait principal synthétique.")).status).toBe(200);
      await alice.goto(base + "/messages?avec=" + bobId);
      await alice.getByRole("button", { name: "Accepter la demande" }).click();
      await expect(alice.getByLabel("Écrire un message", { exact: true })).toBeVisible();
      expect((await fixture("external", "alice", "bob", "Contexte retenu synthétique.")).status).toBe(200);
      expect((await fixture("external", "bob", "alice", "Contexte non sélectionné.")).status).toBe(200);
      await alice.reload();
      const message = alice.getByRole("listitem").filter({ hasText: "Extrait principal synthétique." });
      await message.getByLabel("Actions du message").press("Enter");
      await message.getByRole("link", { name: "Signaler ce message" }).click();
      await expect(alice.getByRole("region", { name: "Message signalé" })).toContainText("Extrait principal synthétique.");
      const admitted = once(child, "message");
      child.send("admit");
      await admitted;
      expect((await waiting.request.get(alice.url())).status()).toBe(404);
      await alice.getByRole("checkbox", { name: /Contexte retenu synthétique/ }).check();
      await alice.getByLabel("Motif du signalement").selectOption("privacy");
      await alice.getByRole("button", { name: "Vérifier le signalement" }).click();
      await expect(alice.getByRole("heading", { name: "Vérifier avant l’envoi" })).toBeVisible();
      await expect(alice.getByText("Contexte non sélectionné.", { exact: true })).toHaveCount(0);
      expect(await db.nodeFriendsReport.count({ where: { reporterId: aliceId, targetKind: "message" } })).toBe(0);
      await alice.getByRole("button", { name: "Confirmer le signalement" }).click();
      await expect(alice.getByRole("status")).toHaveText("Signalement reçu.");
      const row = await db.nodeFriendsReport.findFirstOrThrow({ where: { reporterId: aliceId, targetKind: "message" } });
      const reviewUrl = base + "/moderation?dossier=" + row.id;
      expect((await bob.request.get(reviewUrl)).status()).toBe(404);
      await db.nodeFriendsModerator.create({ data: { userId: people.attente.id } });
      await waiting.goto(reviewUrl);
      const excerpts = waiting.getByRole("region", { name: "Extraits confirmés par le signalant" });
      await expect(excerpts).toContainText("Extrait principal synthétique.");
      await expect(excerpts).toContainText("Contexte retenu synthétique.");
      await expect(excerpts).not.toContainText("Contexte non sélectionné.");
      const [version, iv, tag, body] = row.privateData!.split(".");
      expect(version).toBe("v1");
      const encryptionKey = createHmac("sha256", key).update("nodefriends-report-v1:storage").digest();
      const reader = createDecipheriv("aes-256-gcm", encryptionKey, Buffer.from(iv, "base64url"));
      reader.setAAD(Buffer.from(row.id));
      reader.setAuthTag(Buffer.from(tag, "base64url"));
      const proof = JSON.parse(Buffer.concat([reader.update(Buffer.from(body, "base64url")), reader.final()]).toString("utf8"));
      expect(proof.messages.map((m: { body: string }) => m.body)).toEqual(["Extrait principal synthétique.", "Contexte retenu synthétique."]);
      const journal = base + "/moderation/journal";
      const acting = waiting.request;
      const submit = (confirmer: string) => acting.post(reviewUrl, {
        headers: { Origin: base }, form: { intent: "dismiss", motif: "Motif interne synthétique", confirmer }, maxRedirects: 0,
      });
      const entries = { reportId: row.id };
      expect((await submit("non")).status()).toBe(400);
      expect(await db.nodeFriendsModerationAudit.count({ where: entries })).toBe(0);
      expect((await submit("oui")).status()).toBe(303);
      expect((await submit("oui")).status()).toBe(409);
      const event = await db.nodeFriendsModerationAudit.findFirstOrThrow({ where: entries });
      expect(await db.nodeFriendsModerationAudit.count({ where: entries })).toBe(1);
      expect(event).toMatchObject({ actorId: people.attente.id, targetKind: "message", reasonCode: "privacy", action: "dismiss" });
      expect(event.encryptedEvidence).not.toContain("Extrait principal synthétique");
      const archive = journal + "?entree=" + event.id;
      expect((await guest.request.get(archive)).status()).toBe(404);
      // Bob est propriétaire du groupe, mais ne reçoit pas pour autant l’accès de plateforme.
      expect((await bob.request.get(archive)).status()).toBe(404);
      const list = await waiting.request.get(journal);
      expect(list.headers()["cache-control"]).toContain("no-store");
      expect(await list.text()).not.toContain("Extrait principal synthétique.");
      await waiting.goto(archive);
      const archived = waiting.getByRole("region", { name: "Pièces archivées" });
      await expect(archived).toContainText("Extrait principal synthétique.");
      await expect(archived).toContainText("Contexte retenu synthétique.");
      await expect(archived).toContainText("Motif interne synthétique");
      await expect(archived).not.toContainText("Contexte non sélectionné.");
      const at = new Date("2026-12-09T12:00:00.000Z");
      await db.nodeFriendsReport.update({ where: { id: row.id }, data: { closedAt: at } });
      expect(await purgeExpiredMessengerEvidence(new Date("2027-01-08T11:59:59.999Z"), db)).toBe(0);
      expect(await purgeExpiredMessengerEvidence(new Date("2027-01-08T12:00:00.000Z"), db)).toBe(1);
      expect((await db.nodeFriendsReport.findUniqueOrThrow({ where: { id: row.id } })).privateData).toBeNull();
      await db.nodeFriendsReport.delete({ where: { id: row.id } });
      // L’admin NodeWorld peut lire l’archive même sans le dossier d’origine.
      await alice.goto(archive);
      await expect(alice.getByRole("region", { name: "Pièces archivées" })).toContainText("Contexte retenu synthétique.");
      await db.nodeFriendsModerator.delete({ where: { userId: people.attente.id } });
      expect((await acting.get(archive)).status()).toBe(404);
      await pruneModerationAudit(db, new Date(event.expiresAt.getTime() - 1));
      expect(await db.nodeFriendsModerationAudit.count({ where: entries })).toBe(1);
      await pruneModerationAudit(db, event.expiresAt);
      expect(await db.nodeFriendsModerationAudit.count({ where: entries })).toBe(0);
      expect((await alice.request.get(archive)).status()).toBe(404);
      await bob.goto(base + "/messages?avec=" + aliceId);
      await expect(bob.getByRole("region", { name: "Conversation sélectionnée" })).toContainText("Extrait principal synthétique.");
    });
  } finally {
    await Promise.all(contexts.map(ctx => ctx.close()));
    await db.$disconnect();
    if (child.connected) child.disconnect();
    await childExit;
  }
});

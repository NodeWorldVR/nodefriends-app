import { randomUUID } from "node:crypto";
import { fork } from "node:child_process";
import { once } from "node:events";
import { expect, test } from "@playwright/test";
import { nodeFriendsSessionCookie } from "../../app/sessions/cookies.server";
import { createNodeFriendsDb } from "../../app/sessions/prisma.server";
import { createRenewableSessionStore } from "../../app/sessions/renewable-store.server";

test("T-30.02 · portée des mesures, expiration et levée locale", async ({ browser }) => {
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
    const adminId = people.alice.id, ownerId = people.bob.id, regularId = people.attente.id;
    const store = createRenewableSessionStore(db, key);
    async function member(name?: "alice" | "bob" | "attente") {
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
    const admin = await member("alice"), owner = await member("bob"), ordinary = await member("attente");
    const guest = await member();
    const global = base + "/moderation";
    const group = await db.nodeFriendsGroup.create({ data: { name: "Groupe des mesures", visibility: "OPEN", members: { create: { userId: ownerId, role: "OWNER" } } } });
    const groupQueue = global + "/" + group.id;
    const pub = await db.nodeFriendsPublication.create({ data: { authorId: regularId, body: "Post groupe ciblé", groupId: group.id } });
    const unrelated = await db.nodeFriendsPublication.create({ data: { authorId: regularId, body: "Autre post de test", audience: "PUBLIC" } });
    const comment = await db.nodeFriendsPublicationComment.create({ data: { publicationId: pub.id, authorId: regularId, body: "Commentaire à masquer" } });
    const reply = await db.nodeFriendsPublicationComment.create({ data: { publicationId: pub.id, authorId: ownerId, body: "Réponse conservée", parentId: comment.id } });
    const photo = await db.nodeFriendsMedia.create({ data: { ownerId, kind: "PHOTO", fileName: "photo.webp",
      objectKey: randomUUID(), mimeType: "image/webp", sizeBytes: 36, ready: true } });
    await db.nodeFriendsPublishedMedia.create({ data: { publicationId: pub.id, position: 1, mediaId: photo.id,
      objectKey: randomUUID(), mimeType: "image/webp" } });

    const report = (targetKind: string, targetId: string, scope: { publicationId?: string; groupId?: string; mediaPosition?: number; targetMediaId?: string } = {}) =>
      db.nodeFriendsReport.create({ data: { reporterId: adminId, submissionId: randomUUID(), targetKind, targetId, reason: "spam", ...scope } });
    const caseUrl = (page: string, id: string) => page + "?dossier=" + id;
    const decisionSection = (page: typeof admin) => page.getByRole("region", { name: "Décision appliquée" });
    async function decide(page: typeof admin, url: string, label: string, mode?: "temporary" | "manual") {
      await page.goto(url);
      await page.getByLabel("Motif de la décision").fill("Motif de test explicite");
      await page.getByLabel("Confirmer cette décision").check();
      if (mode) await page.getByLabel("Type de suspension").selectOption(mode);
      if (mode === "temporary") await page.getByLabel("Nombre de jours si temporaire").fill("2");
      await page.getByRole("button", { name: label }).click();
      await expect(decisionSection(page)).toBeVisible();
    }

    await test.step("un responsable masque seulement la cible dans son groupe", async () => {
      const knownScope = { publicationId: pub.id, groupId: group.id };
      const commentCase = await report("comment", comment.id, knownScope);
      const mediaCase = await report("media", pub.id, { ...knownScope, mediaPosition: 1, targetMediaId: photo.id });
      const pubCase = await report("publication", pub.id, knownScope);
      const link = base + "/publications/" + pub.id;
      const forbidden = await owner.request.post(caseUrl(groupQueue, pubCase.id), {
        headers: { Origin: base }, form: { intent: "suspend", mode: "manual", motif: "Test", confirmer: "oui" },
      });
      expect(forbidden.status()).toBe(409);
      await owner.goto(link);
      await expect(owner.getByText("Commentaire à masquer")).toBeVisible();
      await decide(owner, caseUrl(groupQueue, commentCase.id), "Masquer le contenu ciblé");
      expect((await db.nodeFriendsPublicationComment.findUniqueOrThrow({ where: { id: comment.id } })).hiddenByReportId).toBe(commentCase.id);
      expect((await db.nodeFriendsPublicationComment.findUniqueOrThrow({ where: { id: reply.id } })).hiddenByReportId).toBeNull();
      await owner.goto(link);
      await expect(owner.getByText("Commentaire à masquer")).toHaveCount(0);
      await expect(owner.getByText("Réponse conservée")).toBeVisible();
      await expect(owner.getByRole("link", { name: "Signaler ce média" })).toBeVisible();

      await decide(owner, caseUrl(groupQueue, mediaCase.id), "Masquer le contenu ciblé");
      await owner.goto(link);
      await expect(owner.getByText("Post groupe ciblé")).toBeVisible();
      await expect(owner.getByRole("link", { name: "Signaler ce média" })).toHaveCount(0);
      expect((await db.nodeFriendsPublishedMedia.findFirstOrThrow({ where: { publicationId: pub.id } })).hiddenByReportId).toBe(mediaCase.id);
      expect((await owner.request.get(link + "/media/1")).status()).toBe(404);

      await decide(owner, caseUrl(groupQueue, pubCase.id), "Masquer le contenu ciblé");
      expect((await owner.request.get(link)).status()).toBe(404);
      await owner.goto(base + "/groupes/" + group.id);
      await expect(owner.getByText("Post groupe ciblé")).toHaveCount(0);
      expect((await guest.request.get(base + "/publications/" + unrelated.id)).status()).toBe(200);
    });

    await test.step("classer ne masque pas et n’applique aucune suspension", async () => {
      const caseId = await report("publication", unrelated.id, { publicationId: unrelated.id });
      await decide(admin, caseUrl(global, caseId.id), "Classer sans suite");
      await expect(decisionSection(admin)).toContainText("Classer sans suite");
      expect((await db.nodeFriendsReport.findUniqueOrThrow({ where: { id: caseId.id } })).closedAt).not.toBeNull();
      expect((await guest.request.get(base + "/publications/" + unrelated.id)).status()).toBe(200);
    });

    await test.step("expiration et levée de suspension agissent seulement sur l’accès NodeFriends", async () => {
      const first = await report("profile", regularId);
      await decide(admin, caseUrl(global, first.id), "Suspendre l’accès à NodeFriends", "temporary");
      const recorded = await db.nodeFriendsReport.findUniqueOrThrow({ where: { id: first.id } });
      expect(+recorded.suspendedUntil! - +recorded.decidedAt!).toBeGreaterThan(86_400_000);
      const oldAccess = await ordinary.request.get(base + "/fil");
      expect(new URL(oldAccess.url()).pathname).toBe("/etat-du-compte");
      await ordinary.goto(base + "/fil");
      await expect(ordinary.getByRole("heading", { name: "Ton accès à NodeFriends est suspendu" })).toBeVisible();
      await expect(ordinary.getByRole("listitem").filter({ has: ordinary.getByRole("heading", { name: "Suspension NodeFriends" }) }).getByText("Motif : Motif de test explicite", { exact: true })).toBeVisible();
      expect(await ordinary.content()).not.toContain(adminId);
      await db.nodeFriendsReport.update({ where: { id: first.id }, data: { suspendedUntil: new Date(Date.now() - 1_000) } });
      await ordinary.goto(base + "/fil");
      await expect(ordinary.getByRole("heading", { name: "Fil d’actualité" })).toBeVisible();

      const second = await report("profile", regularId);
      await decide(admin, caseUrl(global, second.id), "Suspendre l’accès à NodeFriends", "manual");
      await expect(decisionSection(admin)).toContainText("Jusqu’à levée manuelle");
      expect((await db.nodeFriendsBetaInvite.findUnique({ where: { userId: regularId } }))).not.toBeNull();
      await ordinary.goto(base + "/fil");
      await expect(ordinary.getByRole("heading", { name: "Ton accès à NodeFriends est suspendu" })).toBeVisible();
      await admin.getByLabel("Motif de la levée").fill("Motif de levée de test");
      await admin.getByLabel("Confirmer la levée").check();
      await admin.getByRole("button", { name: "Lever la suspension" }).click();
      await expect(decisionSection(admin)).toContainText("Suspension levée.");
      await ordinary.goto(base + "/fil");
      await expect(ordinary.getByRole("heading", { name: "Fil d’actualité" })).toBeVisible();
    });
  } finally {
    await Promise.all(contexts.map(ctx => ctx.close()));
    await db.$disconnect();
    if (child.connected) child.disconnect();
    await childExit;
  }
});

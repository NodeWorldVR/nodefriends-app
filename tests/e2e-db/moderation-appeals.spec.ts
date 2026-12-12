import { runModerationMaintenance } from "../../app/moderation/appeals.server";
import { randomUUID } from "node:crypto";
import { fork } from "node:child_process";
import { once } from "node:events";
import { expect, test } from "@playwright/test";
import { nodeFriendsSessionCookie } from "../../app/sessions/cookies.server";
import { createNodeFriendsDb } from "../../app/sessions/prisma.server";
import { createRenewableSessionStore } from "../../app/sessions/renewable-store.server";

test("T-30.03 · recours unique, réexamen indépendant et audience préservée", async ({ browser }) => {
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
  let alternateId: string | undefined;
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
    const admin = await member("alice"), alternate = await member("bob"), user = await member("attente");
    const guest = await member();
    await db.nodeFriendsModerator.create({ data: { userId: ownerId } });
    alternateId = ownerId;
    const status = base + "/etat-du-compte";
    const reviews = base + "/moderation?file=recours&dossier=";
    const ago = (days: number) => new Date(Date.now() - days * 86_400_000);
    const post = await db.nodeFriendsPublication.create({ data: { authorId: regularId, body: "Contenu amis rétabli", audience: "FRIENDS" } });
    const hide = await db.nodeFriendsReport.create({ data: {
      reporterId: ownerId, submissionId: randomUUID(), targetKind: "publication", targetId: post.id, publicationId: post.id,
      reason: "spam", decision: "hide", decisionReason: "Motif de masquage de test", decidedBy: adminId, decidedAt: ago(1), subjectId: regularId,
    } });
    await db.nodeFriendsPublication.update({ where: { id: post.id }, data: { hiddenByReportId: hide.id } });
    const eligible = user.getByRole("button", { name: "Contester cette décision" });
    const make = async () => {
      await user.getByLabel("Motif du recours").fill("Contestation de test.");
      await eligible.click();
      await expect(user.getByRole("status")).toHaveText("Recours reçu.");
    };
    const resolution = { intent: "reverse", motif: "Réexamen synthétique", confirmer: "oui" };

    await test.step("un seul recours du membre visé et jamais le même décideur", async () => {
      expect((await guest.request.get(status, { maxRedirects: 0 })).status()).toBe(302);
      expect((await admin.request.post(status, { headers: { Origin: base }, form: { decision: hide.id, motif: "Pas le membre visé" } })).status()).toBe(409);
      await user.goto(status);
      await expect(user.getByText("Motif de masquage de test", { exact: false })).toBeVisible();
      await make();
      const duplicate = await user.request.post(status, { headers: { Origin: base }, form: { decision: hide.id, motif: "Deuxième recours" } });
      expect(duplicate.status()).toBe(409);
      expect((await user.request.get(base + "/publications/" + post.id)).status()).toBe(404);

      const original = await admin.request.post(reviews + hide.id, { headers: { Origin: base }, form: resolution });
      expect(original.status()).toBe(409);
      await admin.goto(reviews + hide.id);
      await expect(admin.getByText("Un autre membre de l’équipe NodeFriends doit examiner ce recours.")).toBeVisible();
      await expect(admin.getByText("Contestation de test.", { exact: true })).toHaveCount(0);

      await alternate.goto(reviews + hide.id);
      await expect(alternate.getByRole("region", { name: "Recours du membre" })).toContainText("Contestation de test.");
      await alternate.getByLabel("Motif du réexamen").fill("Réexamen indépendant de test.");
      await alternate.getByLabel("Confirmer le réexamen").check();
      await alternate.getByRole("button", { name: "Annuler la mesure" }).click();
      await expect(alternate.getByRole("region", { name: "Recours du membre" })).toContainText("Mesure annulée.");
      expect((await guest.request.get(base + "/publications/" + post.id)).status()).toBe(404);
      expect((await db.nodeFriendsPublication.findUniqueOrThrow({ where: { id: post.id } })).audience).toBe("FRIENDS");
      expect(await db.nodeFriendsNotification.count({ where: { kind: "moderation_appeal", eventId: hide.id, recipientId: regularId } })).toBe(1);
      expect((await user.request.get(base + "/publications/" + post.id)).status()).toBe(200);
      await user.goto(status);
      await expect(user.getByText("Recours accepté : mesure annulée.")).toBeVisible();
      expect(await user.content()).not.toContain(ownerId);
    });

    await test.step("un membre suspendu peut contester sans retrouver l’accès avant la décision", async () => {
      const suspended = await db.nodeFriendsReport.create({ data: {
        reporterId: ownerId, submissionId: randomUUID(), targetKind: "profile", targetId: regularId,
        reason: "spam", decision: "suspend", decisionReason: "Motif de suspension de test", decidedBy: adminId, decidedAt: ago(1), subjectId: regularId,
      } });
      await user.goto(base + "/fil");
      await expect(user.getByRole("heading", { name: "Ton accès à NodeFriends est suspendu" })).toBeVisible();
      await make();
      await user.goto(base + "/fil");
      await expect(user.getByRole("heading", { name: "Ton accès à NodeFriends est suspendu" })).toBeVisible();
      expect((await alternate.request.post(reviews + suspended.id, { headers: { Origin: base }, form: resolution })).ok()).toBe(true);
      await user.goto(base + "/fil");
      await expect(user.getByRole("heading", { name: "Fil d’actualité" })).toBeVisible();
    });

    await test.step("une échéance passée clôture sans recours puis purge après le délai supplémentaire", async () => {
      const decidedAt = ago(61);
      const old = await db.nodeFriendsReport.create({ data: {
        reporterId: ownerId, submissionId: randomUUID(), targetKind: "message", targetId: randomUUID(),
        reason: "spam", privateData: "preuve chiffrée synthétique", decision: "suspend",
        decidedAt, decidedBy: adminId, decisionReason: "Motif expiré", subjectId: regularId, suspendedUntil: ago(60),
      } });
      expect((await user.request.post(status, { headers: { Origin: base }, form: { decision: old.id, motif: "Trop tard" } })).status()).toBe(409);
      await runModerationMaintenance(db);
      const closed = await db.nodeFriendsReport.findUniqueOrThrow({ where: { id: old.id } });
      expect(closed.closedAt?.toISOString()).toBe(new Date(+decidedAt + 30 * 86_400_000).toISOString());
      const [instants] = await db.$queryRaw<{ decided: string; closed: string }[]>`
        SELECT extract(epoch FROM decided_at)::text AS decided, extract(epoch FROM closed_at)::text AS closed
        FROM nodefriends_reports WHERE id = ${old.id}::uuid
      `;
      expect(Math.round(Number(instants.decided) * 1000)).toBe(+decidedAt);
      expect(Math.round(Number(instants.closed) * 1000)).toBe(+decidedAt + 30 * 86_400_000);
      expect(closed.privateData).toBeNull();
    });
  } finally {
    if (alternateId) await db.nodeFriendsModerator.deleteMany({ where: { userId: alternateId } });
    await Promise.all(contexts.map(ctx => ctx.close()));
    await db.$disconnect();
    if (child.connected) child.disconnect();
    await childExit;
  }
});

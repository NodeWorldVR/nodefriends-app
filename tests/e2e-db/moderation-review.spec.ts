import { randomUUID } from "node:crypto";
import { fork } from "node:child_process";
import { once } from "node:events";
import { expect, test } from "@playwright/test";
import { nodeFriendsSessionCookie } from "../../app/sessions/cookies.server";
import { createNodeFriendsDb } from "../../app/sessions/prisma.server";
import { createRenewableSessionStore } from "../../app/sessions/renewable-store.server";

test("T-30.01 · files distinctes, transfert et révocation du périmètre", async ({ browser }) => {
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
    const group = await db.nodeFriendsGroup.create({ data: { name: "Atelier de revue", visibility: "OPEN", members: { create: { userId: ownerId, role: "OWNER" } } } });
    const other = await db.nodeFriendsGroup.create({ data: { name: "Autre groupe", visibility: "PRIVATE", members: { create: { userId: adminId, role: "OWNER" } } } });
    const create = (targetKind: string, reason: string, groupId: string | null) => db.nodeFriendsReport.create({
      data: { reporterId: regularId, submissionId: randomUUID(), targetId: randomUUID(), targetKind, reason, groupId },
    });
    const local = await create("publication", "spam", group.id);
    const second = await create("comment", "other", group.id);
    const urgent = await create("media", "sexualization_child", group.id);
    const entireGroup = await create("group", "spam", group.id);
    const privateMessage = await create("message", "privacy", null);
    const foreign = await create("comment", "discrimination", other.id);
    const global = base + "/moderation";
    const own = global + "/" + group.id;
    const caseUrl = (page: string, id: string) => page + "?dossier=" + id;
    const transfer = (id: string) => own + "?transfert=" + id;

    expect((await guest.request.get(global)).status()).toBe(404);
    expect((await ordinary.request.get(own)).status()).toBe(404);
    expect((await owner.request.get(global)).status()).toBe(404);
    expect((await owner.request.get(global + "/" + other.id)).status()).toBe(404);
    for (const hidden of [urgent, entireGroup, privateMessage, foreign]) {
      expect((await owner.request.get(caseUrl(own, hidden.id))).status()).toBe(404);
      expect((await owner.request.post(transfer(hidden.id), { headers: { Origin: base }, form: {} })).status()).toBe(404);
    }

    await admin.goto(base + "/parametres/compte");
    await admin.getByRole("link", { name: "Modération NodeFriends" }).click();
    await expect(admin.getByRole("heading", { name: "Modération NodeFriends" })).toBeVisible();
    await expect(admin.getByRole("link", { name: "Média · Sexualisation d’enfants" })).toBeVisible();
    await expect(admin.getByRole("link", { name: "Groupe · Spam" })).toBeVisible();
    await expect(admin.getByRole("link", { name: "Message Messenger · Atteinte à la vie privée" })).toBeVisible();
    expect((await admin.request.get(caseUrl(global, local.id))).status()).toBe(404);

    await owner.goto(base + "/groupes/" + group.id);
    await owner.getByRole("link", { name: "Modérer le groupe" }).click();
    await owner.getByRole("link", { name: "Publication · Spam" }).click();
    await expect(owner.getByRole("region", { name: "Dossier sélectionné" })).toBeVisible();
    expect(await owner.content()).not.toContain(regularId); // pas d’identifiant du signalant
    const response = await owner.request.post(transfer(local.id), { headers: { Origin: "https://external.example" }, form: {} });
    expect(response.status()).toBeGreaterThanOrEqual(400);
    expect((await db.nodeFriendsReport.findUniqueOrThrow({ where: { id: local.id } })).transferredAt).toBeNull();

    await owner.getByRole("button", { name: "Transmettre à l’équipe NodeFriends" }).click();
    await expect(owner.getByRole("status")).toHaveText("Dossier transmis à l’équipe NodeFriends.");
    expect((await owner.request.get(caseUrl(own, local.id))).status()).toBe(404);
    expect((await owner.request.post(transfer(local.id), { headers: { Origin: base }, form: {} })).status()).toBe(404);
    expect((await db.nodeFriendsReport.findUniqueOrThrow({ where: { id: local.id } })).transferredBy).toBe(ownerId);
    await admin.goto(caseUrl(global, local.id));
    await expect(admin.getByText("Transmis par un responsable de groupe.")).toBeVisible();

    const decide = (id: string) => owner.request.post(caseUrl(own, id), {
      headers: { Origin: base }, form: { intent: "dismiss", motif: "Décision de contrôle", confirmer: "oui" },
    });
    expect((await decide(foreign.id)).status()).toBe(409);
    await owner.goto(caseUrl(own, second.id));
    await expect(owner.getByRole("region", { name: "Dossier sélectionné" })).toBeVisible();
    await db.nodeFriendsGroupMember.update({
      where: { groupId_userId: { groupId: group.id, userId: ownerId } }, data: { role: "MEMBER" },
    });
    expect((await owner.request.post(transfer(second.id), { headers: { Origin: base }, form: {} })).status()).toBe(404);
    expect((await db.nodeFriendsReport.findUniqueOrThrow({ where: { id: second.id } })).transferredAt).toBeNull();
    expect((await decide(second.id)).status()).toBe(404);
    for (const id of [second.id, foreign.id]) {
      expect((await db.nodeFriendsReport.findUniqueOrThrow({ where: { id } })).decidedAt).toBeNull();
      expect(await db.nodeFriendsModerationAudit.count({ where: { reportId: id } })).toBe(0);
    }

    await db.nodeFriendsModerator.create({ data: { userId: regularId } });
    expect((await ordinary.request.get(caseUrl(global, local.id))).status()).toBe(200);
    await db.nodeFriendsModerator.delete({ where: { userId: regularId } });
    expect((await ordinary.request.get(caseUrl(global, local.id))).status()).toBe(404);
  } finally {
    await Promise.all(contexts.map(ctx => ctx.close()));
    await db.$disconnect();
    if (child.connected) child.disconnect();
    await childExit;
  }
});

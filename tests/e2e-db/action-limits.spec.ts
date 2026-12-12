import { fork } from "node:child_process";
import { once } from "node:events";
import { expect, test } from "@playwright/test";
import { nodeFriendsSessionCookie } from "../../app/sessions/cookies.server";
import { createNodeFriendsDb } from "../../app/sessions/prisma.server";
import { createRenewableSessionStore } from "../../app/sessions/renewable-store.server";

test("T-31 · limites atomiques par membre et par action, sans bloquer la lecture", async ({ browser }) => {
  const database = new URL(process.env.NODEFRIENDS_TEST_DATABASE_URL ?? "postgresql://no-test-database.invalid");
  if (database.protocol !== "postgresql:" || !["127.0.0.1", "localhost"].includes(database.hostname) ||
    !/^\/nodefriends_test_[a-z0-9_]+$/.test(database.pathname) || database.search || database.hash) {
    throw new Error("Un PostgreSQL jetable local nodefriends_test_* est requis.");
  }
  const key = Buffer.alloc(32, 96);
  const child = fork("tests/fixtures/friends-ssr.mjs", [], {
    stdio: ["ignore", "inherit", "inherit", "ipc"],
    env: { ...process.env, NODE_ENV: "production", 
      NODEFRIENDS_DATABASE_URL: database.href, NODEFRIENDS_SESSION_KEY: key.toString("base64url"),
      NODEFRIENDS_OIDC_TRANSACTION_SECONDS: "60", COGNITO_REFRESH_TOKEN_VALIDITY_SECONDS: "600",
      COGNITO_CLIENT_AUTH_METHOD: "none", COGNITO_CLIENT_SECRET: "", COGNITO_ISSUER: "https://nodeworld.example/issuer",
      COGNITO_WEB_CLIENT_ID: "action-limits-local", NODEWORLD_API_URL: "https://nodeworld.example/",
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
    const author = people.alice.id;
    const compact = { headers: { Origin: base }, maxRedirects: 0 };
    const compose = base + "/publications/creer";
    const memberPost = (page: typeof alice, body: string, url = compose, draft?: { id: string; updatedAt: Date }) =>
      page.request.post(url, { ...compact, form: { intent: "publish", audience: "PUBLIC", body, ...(draft ? { draftId: draft.id, revision: draft.updatedAt.toISOString() } : {}) } });
    const usage = (kind: string, userId = author) => db.nodeFriendsActionUsage.count({ where: { userId, kind } });

    // Requêtes concurrentes, distinctes : exactement cinq publications, sans dépendre de l’interface.
    const posts = await Promise.all(Array.from({ length: 6 }, (_, index) => memberPost(alice, `Publication ${index + 1}`)));
    expect(posts.map(response => response.status()).sort()).toEqual([303, 303, 303, 303, 303, 429]);
    const limited = posts.find(response => response.status() === 429)!;
    expect(Number(limited.headers()["retry-after"])).toBeGreaterThan(0);
    expect(await usage("publication")).toBe(5);
    expect(await db.nodeFriendsPublication.count({ where: { authorId: author } })).toBe(5);
    const group = await db.nodeFriendsGroup.create({ data: {
      name: "Groupe anti-spam", visibility: "PRIVATE", members: { create: { userId: author, role: "OWNER" } },
    } });
    expect((await memberPost(alice, "Publication groupée au-delà de la même limite.",
      compose + "?groupe=" + group.id)).status()).toBe(429);
    expect((await memberPost(bob, "Le quota ne concerne pas Bob.")).status()).toBe(303);

    // L’action est bloquée, pas la création de brouillon ni la consultation. Un refus ne supprime pas le brouillon.
    const draftResponse = await alice.request.post(compose, { ...compact, form: { intent: "save", audience: "PUBLIC", body: "Mon texte en cours" } });
    expect(draftResponse.status()).toBe(303);
    const draft = await db.nodeFriendsPublicationDraft.findFirstOrThrow({ where: { authorId: author } });
    expect((await memberPost(alice, draft.body, compose, draft)).status()).toBe(429);
    expect(await db.nodeFriendsPublicationDraft.count({ where: { id: draft.id } })).toBe(1);
    await alice.goto(base + draftResponse.headers().location);
    await alice.getByLabel("Texte de la publication").fill("Texte à conserver même après un refus");
    await alice.getByRole("button", { name: "Publier", exact: true }).click();
    await expect(alice.getByRole("alert")).toContainText("Trop de publications rapprochées");
    await expect(alice.getByLabel("Texte de la publication")).toHaveValue("Texte à conserver même après un refus");
    expect((await alice.request.get(base + "/fil")).status()).toBe(200);

    await db.nodeFriendsActionUsage.updateMany({ where: { userId: author, kind: "publication" }, data: { occurredAt: new Date(Date.now() - 601_000) } });
    expect((await memberPost(alice, draft.body, compose, draft)).status()).toBe(303);
    expect(await db.nodeFriendsPublicationDraft.count({ where: { id: draft.id } })).toBe(0);

    const other = await db.nodeFriendsPublication.create({ data: {
      authorId: people.bob.id, audience: "PUBLIC", body: "Publication de test des commentaires", commentPolicy: "MEMBERS",
    } });
    const parent = await db.nodeFriendsPublicationComment.create({ data: {
      publicationId: other.id, authorId: people.bob.id, body: "Commentaire parent",
    } });
    const comments = base + "/publications/" + other.id + "/commentaires";
    for (let i = 0; i < 15; i++) expect((await alice.request.post(comments, {
      ...compact, form: { intent: "comment", body: `Commentaire ${i + 1}`, ...(i === 0 ? { parentId: parent.id } : {}) },
    })).status()).toBe(200);
    const denial = await alice.request.post(comments, { ...compact, form: { intent: "comment", body: "Le seizième" } });
    expect(denial.status()).toBe(429);
    expect(Number(denial.headers()["retry-after"])).toBeGreaterThan(0);
    expect(await usage("comment")).toBe(15);
    expect(await db.nodeFriendsPublicationComment.count({ where: { publicationId: other.id, authorId: author } })).toBe(15);
    expect(await db.nodeFriendsNotification.count({ where: { recipientId: people.bob.id, targetId: other.id } })).toBe(15);

    const invitations = base + "/groupes/" + group.id + "/invitations";
    const named = { ...compact, form: { intent: "named", profile: "https://app.nodeworldvr.com/users/" + people.bob.id } };
    expect((await alice.request.post(invitations, named)).status()).toBe(200);
    for (let i = 0; i < 9; i++) expect((await alice.request.post(invitations, { ...compact, form: { intent: "link" } })).status()).toBe(200);
    expect((await alice.request.post(invitations, named)).status()).toBe(200);
    expect(await usage("group_invite")).toBe(10);
    expect(await db.nodeFriendsGroupInvitation.count({ where: { groupId: group.id } })).toBe(1);
    expect(await db.nodeFriendsNotification.count({ where: { kind: "group_invite", targetId: group.id } })).toBe(1);
    const tooManyInvites = await alice.request.post(invitations, { ...compact, form: { intent: "link" } });
    expect(tooManyInvites.status()).toBe(429);
    expect(Number(tooManyInvites.headers()["retry-after"])).toBeGreaterThan(0);
    expect(await db.nodeFriendsGroupInviteLink.count({ where: { groupId: group.id } })).toBe(9);
    const anotherGroup = await db.nodeFriendsGroup.create({ data: {
      name: "Autre groupe", visibility: "PRIVATE", members: { create: { userId: author, role: "OWNER" } },
    } });
    expect((await alice.request.post(base + "/groupes/" + anotherGroup.id + "/invitations", named)).status()).toBe(429);
    expect(await db.nodeFriendsGroupInvitation.count({ where: { groupId: anotherGroup.id } })).toBe(0);
    expect(await db.nodeFriendsNotification.count({ where: { kind: "group_invite", targetId: anotherGroup.id } })).toBe(0);
    await db.nodeFriendsActionUsage.updateMany({ where: { userId: author, kind: "group_invite" }, data: { occurredAt: new Date(Date.now() - 3601_000) } });
    expect((await alice.request.post(invitations, { ...compact, form: { intent: "link" } })).status()).toBe(200);
    expect(await db.nodeFriendsGroupInviteLink.count({ where: { groupId: group.id } })).toBe(10);
  } finally {
    await Promise.allSettled(contexts.map(context => context.close()));
    if (child.connected) child.disconnect();
    await childExit;
    await db.$disconnect();
  }
});

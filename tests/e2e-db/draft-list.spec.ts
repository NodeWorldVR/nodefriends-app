import { fork } from "node:child_process";
import { once } from "node:events";
import { expect, test } from "@playwright/test";
import { nodeFriendsSessionCookie } from "../../app/sessions/cookies.server";
import { createNodeFriendsDb } from "../../app/sessions/prisma.server";
import { createRenewableSessionStore } from "../../app/sessions/renewable-store.server";

test("T-22.01 · entrée Mes brouillons, reprise privée et accès révoqué", async ({ browser }) => {
  test.setTimeout(45_000);
  const database = new URL(process.env.NODEFRIENDS_TEST_DATABASE_URL ?? "postgresql://no-test-database.invalid");
  if (database.protocol !== "postgresql:" || !["127.0.0.1", "localhost"].includes(database.hostname) ||
    !/^\/nodefriends_test_[a-z0-9_]+$/.test(database.pathname) || database.search || database.hash) {
    throw new Error("Un PostgreSQL jetable local nodefriends_test_* est requis.");
  }
  const key = Buffer.alloc(32, 102);
  const child = fork("tests/fixtures/friends-ssr.mjs", [], {
    stdio: ["ignore", "inherit", "inherit", "ipc"],
    env: { ...process.env, NODE_ENV: "production", 
      NODEFRIENDS_DATABASE_URL: database.href, NODEFRIENDS_SESSION_KEY: key.toString("base64url"),
      NODEFRIENDS_OIDC_TRANSACTION_SECONDS: "60", COGNITO_REFRESH_TOKEN_VALIDITY_SECONDS: "600",
      COGNITO_CLIENT_AUTH_METHOD: "none", COGNITO_CLIENT_SECRET: "", COGNITO_ISSUER: "https://nodeworld.example/issuer",
      COGNITO_WEB_CLIENT_ID: "zip-local", NODEWORLD_API_URL: "https://nodeworld.example/",
    },
  });
  const db = createNodeFriendsDb(database.href);
  const contexts: Awaited<ReturnType<typeof browser.newContext>>[] = [];
  const childExit = once(child, "exit");
  let users: string[] = [], groupId: string | undefined;
  try {
    const [fixtureReady] = await Promise.race([
      once(child, "message"), childExit.then(([exitCode]) => { throw new Error("SSR arrêté : " + exitCode); }),
    ]);
    const { port, people } = fixtureReady as { port: number; people: Record<"alice" | "bob" | "attente", { id: string }> };
    const base = `https://127.0.0.1:${port}`;
    const store = createRenewableSessionStore(db, key);
    async function member(name: "alice" | "bob" | "attente", mobile = name === "bob") {
      const { id } = people[name];
      await db.nodeFriendsBetaInvite.upsert({ where: { userId: id }, create: { userId: id }, update: {} });
      const cookie = await store.issue(id, {
        issuer: "https://nodeworld.example/issuer", subject: name,
        idToken: "friend-fixture-" + name, refreshToken: "local-only",
        idTokenExpiresAt: new Date(Date.now() + 120_000),
      }, new Date(Date.now() + 180_000));
      const context = await browser.newContext({ ignoreHTTPSErrors: true,
        ...(mobile ? { viewport: { width: 393, height: 852 }, isMobile: true, hasTouch: true } : {}),
      });
      contexts.push(context);
      const header = await nodeFriendsSessionCookie.serialize(cookie);
      const value = header.split(";", 1)[0].slice(nodeFriendsSessionCookie.name.length + 1);
      await context.addCookies([{ name: nodeFriendsSessionCookie.name, value, url: base, secure: true, httpOnly: true }]);
      return context.newPage();
    }
    const aliceId = people.alice.id, bobId = people.bob.id;
    users = [aliceId, bobId];
    const alice = await member("alice"), bob = await member("bob");
    const path = base + "/publications/brouillons";
    const compose = base + "/publications/creer";
    const guest = await browser.newContext({ ignoreHTTPSErrors: true });
    contexts.push(guest);
    const refused = await guest.request.get(path, { maxRedirects: 0 });
    expect(refused.status()).toBe(302);
    expect(refused.headers().location).toBe("/?next=%2Fpublications%2Fbrouillons");

    await alice.goto(base + "/fil");
    const actions = (page: typeof alice) => page.getByLabel("Actions", { exact: true });
    const shortcut = (page: typeof alice) => page.getByRole("navigation", { name: "Menu d’actions" })
      .getByRole("link", { name: "Mes brouillons", exact: true });
    await actions(alice).focus();
    await actions(alice).press("Enter");
    await expect(shortcut(alice)).toBeVisible();
    await shortcut(alice).press("Escape");
    await expect(actions(alice)).toBeFocused();
    await expect(shortcut(alice)).toBeHidden();
    await actions(alice).press("Enter");
    await shortcut(alice).press("Enter");
    await expect(alice).toHaveURL(path);
    await expect(alice.getByRole("heading", { name: "Mes brouillons", exact: true })).toBeVisible();
    await expect(alice.getByText("Tu n’as aucun brouillon enregistré.")).toBeVisible();

    for (const n of [3, 1, 2]) {
      await db.nodeFriendsMedia.create({ data: {
        ownerId: aliceId, kind: "PHOTO", fileName: "photo-brouillon-" + n + ".jpg",
        objectKey: "nodefriends/media/" + aliceId + "/draft-fixture-" + n, mimeType: "image/jpeg", sizeBytes: 27, ready: true,
      } });
    }
    await alice.getByRole("link", { name: "Créer une publication", exact: true }).click();
    await expect(alice).toHaveURL(compose);
    await alice.getByLabel("Texte de la publication").fill("Brouillon privé : le projet lune");
    for (const n of [3, 1, 2]) await alice.getByRole("button", { name: "Ajouter photo-brouillon-" + n + ".jpg", exact: true }).click();
    await alice.getByLabel("Audience", { exact: true }).selectOption("PUBLIC");
    await alice.getByRole("button", { name: "Enregistrer le brouillon", exact: true }).click();
    await expect(alice).toHaveURL(/brouillon=/);
    const draftUrl = alice.url(), draftId = new URL(draftUrl).searchParams.get("brouillon")!;
    expect(await db.nodeFriendsPublication.count({ where: { authorId: aliceId } })).toBe(0);
    const response = await alice.goto(path);
    expect(response?.headers()["cache-control"]).toContain("no-store");
    expect(response?.headers()["x-robots-tag"]).toContain("noindex");
    await alice.getByRole("link", { name: "Brouillon privé : le projet lune", exact: true }).click();
    await expect(alice).toHaveURL(draftUrl);
    await expect(alice.getByLabel("Texte de la publication")).toHaveValue("Brouillon privé : le projet lune");
    await expect(alice.getByLabel("Audience", { exact: true })).toHaveValue("PUBLIC");
    const media = alice.getByRole("list", { name: "Photos sélectionnées" }).getByRole("listitem");
    for (const [i, n] of [3, 1, 2].entries()) await expect(media.nth(i)).toContainText("photo-brouillon-" + n + ".jpg");

    const mobile = await member("alice", true);
    await mobile.goto(path);
    await mobile.getByRole("link", { name: "Brouillon privé : le projet lune", exact: true }).click();
    const mobileText = mobile.getByLabel("Texte de la publication");
    const aliceText = alice.getByLabel("Texte de la publication");
    const save = "Enregistrer le brouillon";
    await expect(mobileText).toHaveValue("Brouillon privé : le projet lune");
    await expect(mobile.getByLabel("Audience", { exact: true })).toHaveValue("PUBLIC");
    const mobileMedia = mobile.getByRole("list", { name: "Photos sélectionnées" }).getByRole("listitem");
    for (const [i, n] of [3, 1, 2].entries()) await expect(mobileMedia.nth(i)).toContainText("photo-brouillon-" + n + ".jpg");
    await mobileText.fill("Texte non enregistré sur mobile");
    await expect(aliceText).toHaveValue("Brouillon privé : le projet lune");
    await aliceText.fill("Brouillon du PC plus récent");
    await alice.getByLabel("Audience", { exact: true }).selectOption("FRIENDS");
    await alice.getByRole("button", { name: "Monter photo-brouillon-1.jpg", exact: true }).click();
    await alice.getByRole("button", { name: save, exact: true }).click();
    await expect(alice.getByText("Brouillon enregistré.", { exact: true })).toBeVisible();
    await mobile.getByRole("button", { name: save, exact: true }).click();
    await expect(mobile.getByRole("alert")).toContainText("Ce brouillon a changé");
    await expect(mobileText).toHaveValue("Texte non enregistré sur mobile");
    const rejected = mobile.waitForResponse(r => r.url().endsWith("/publications/envoi") && r.request().method() === "POST");
    await mobile.getByRole("button", { name: "Publier", exact: true }).click();
    expect((await rejected).status()).toBe(409);
    await expect(mobileText).toHaveValue("Texte non enregistré sur mobile");
    expect(await db.nodeFriendsPublication.count({ where: { authorId: aliceId } })).toBe(0);
    const latestTab = mobile.context().waitForEvent("page");
    await mobile.getByRole("link", { name: "Ouvrir la dernière version dans un autre onglet" }).click();
    const latest = await latestTab;
    await expect(latest.getByLabel("Texte de la publication")).toHaveValue("Brouillon du PC plus récent");
    await expect(latest.getByLabel("Audience", { exact: true })).toHaveValue("FRIENDS");
    await expect(latest.getByRole("list", { name: "Photos sélectionnées" }).getByRole("listitem").first()).toContainText("photo-brouillon-1.jpg");
    await expect(mobileText).toHaveValue("Texte non enregistré sur mobile");
    // Enregistrer encore depuis le même éditeur valide que sa révision a bien avancé.
    await aliceText.fill("Brouillon privé : le projet lune");
    await alice.getByLabel("Audience", { exact: true }).selectOption("PUBLIC");
    await alice.getByRole("button", { name: "Monter photo-brouillon-3.jpg", exact: true }).click();
    await alice.getByRole("button", { name: save, exact: true }).click();
    await expect(alice.getByText("Brouillon enregistré.", { exact: true })).toBeVisible();
    await mobile.reload();
    await expect(mobileText).toHaveValue("Brouillon privé : le projet lune");

    await bob.goto(base + "/fil");
    await actions(bob).click();
    await expect(shortcut(bob)).toBeInViewport();
    await shortcut(bob).click();
    await expect(bob.getByText("Tu n’as aucun brouillon enregistré.")).toBeVisible();
    expect(await bob.content()).not.toContain("le projet lune");
    expect((await bob.request.get(draftUrl)).status()).toBe(404);
    expect((await bob.request.get(path + "?avant=" + draftId)).status()).toBe(404);

    const g = await db.nodeFriendsGroup.create({ data: {
      name: "Groupe privé du brouillon", visibility: "PRIVATE", members: { create: { userId: aliceId, role: "OWNER" } },
    } });
    groupId = g.id;
    const groupDraft = await db.nodeFriendsPublicationDraft.create({ data: {
      authorId: aliceId, groupId, body: "Note privée pour mon groupe", mediaIds: [],
    } });
    await alice.goto(path);
    const groupEntry = alice.getByRole("link", { name: "Note privée pour mon groupe", exact: true });
    await expect(groupEntry).toHaveAttribute("href", "/publications/creer?brouillon=" + groupDraft.id + "&groupe=" + groupId);
    await db.nodeFriendsGroupMember.delete({ where: { groupId_userId: { groupId, userId: aliceId } } });
    const lostGroupDeletion = await alice.request.post(path + "?supprimer=" + groupDraft.id, {
      headers: { Origin: base }, form: { intent: "delete-draft", version: groupDraft.updatedAt.toISOString() },
    });
    expect(lostGroupDeletion.status()).toBeGreaterThanOrEqual(400);
    expect(await db.nodeFriendsPublicationDraft.count({ where: { id: groupDraft.id } })).toBe(1);
    await alice.reload();
    await expect(groupEntry).toHaveCount(0);
    expect(await alice.content()).not.toContain("Groupe privé du brouillon");
    expect((await alice.request.get(compose + "?brouillon=" + groupDraft.id + "&groupe=" + groupId)).status()).toBe(403);

    await db.nodeFriendsPublicationDraft.createMany({ data: Array.from({ length: 20 }, (_, i) => ({
      authorId: aliceId, body: "Brouillon de pagination " + i, mediaIds: [], updatedAt: new Date(i * 1000),
    })) });
    await alice.goto(path);
    await expect(alice.getByRole("list", { name: "Tes brouillons enregistrés" }).getByRole("listitem")).toHaveCount(20);
    await alice.getByRole("link", { name: "Voir les brouillons précédents" }).click();
    await expect(alice.getByRole("list", { name: "Tes brouillons enregistrés" }).getByRole("listitem")).toHaveCount(1);
    await expect(alice.getByRole("link", { name: "Brouillon de pagination 0", exact: true })).toBeVisible();

    await test.step("Supprimer un brouillon seulement après confirmation, sans effacer ses médias", async () => {
      await alice.goto(path);
      const remove = (excerpt: string) => alice.getByRole("link", { name: "Supprimer le brouillon : " + excerpt, exact: true });
      const confirm = () => alice.getByRole("button", { name: "Confirmer la suppression", exact: true });
      const title = "Brouillon privé : le projet lune";
      const changed = title + " modifié";
      const confirmationUrl = path + "?supprimer=" + draftId;
      await remove(title).click();
      await expect(alice).toHaveURL(confirmationUrl);
      await expect(alice.getByRole("heading", { name: "Supprimer ce brouillon ?" })).toBeVisible();
      const original = await db.nodeFriendsPublicationDraft.findUniqueOrThrow({ where: { id: draftId } });
      await alice.getByRole("link", { name: "Annuler", exact: true }).click();
      await expect(alice.getByRole("link", { name: title, exact: true })).toBeVisible();
      expect(await db.nodeFriendsPublicationDraft.count({ where: { id: draftId } })).toBe(1);

      const form = { intent: "delete-draft", version: original.updatedAt.toISOString() };
      const privatePreview = await bob.request.get(confirmationUrl);
      expect(privatePreview.status()).toBe(404);
      expect(await privatePreview.text()).not.toContain(title);
      expect((await bob.request.post(confirmationUrl, { headers: { Origin: base }, form })).status()).toBeGreaterThanOrEqual(400);
      expect((await alice.request.post(confirmationUrl, { headers: { Origin: "https://not-nodefriends.example" }, form })).status()).toBeGreaterThanOrEqual(400);

      await remove(title).click();
      await expect(confirm()).toBeVisible();
      await expect(alice.locator('input[name="version"]')).toHaveValue(form.version);
      await db.nodeFriendsPublicationDraft.update({ where: { id: draftId }, data: { body: changed } });
      await confirm().click();
      await expect(alice.getByRole("alert")).toContainText("Ce brouillon a changé");
      expect(await db.nodeFriendsPublicationDraft.count({ where: { id: draftId } })).toBe(1);

      await alice.goto(path);
      await remove(changed).click();
      await confirm().click();
      await expect(alice.getByRole("status")).toHaveText("Brouillon supprimé.");
      await expect(alice.getByRole("link", { name: changed, exact: true })).toHaveCount(0);
      expect(await db.nodeFriendsPublicationDraft.count({ where: { id: draftId } })).toBe(0);
      expect((await alice.request.get(draftUrl)).status()).toBe(404);
      expect(await db.nodeFriendsMedia.count({ where: { ownerId: aliceId, id: { in: original.mediaIds } } })).toBe(3);
      expect(await db.nodeFriendsPublication.count({ where: { authorId: aliceId } })).toBe(0);
      expect(await db.nodeFriendsPublicationDraft.count({ where: { authorId: aliceId, updatedAt: new Date(0) } })).toBe(1);
    });

    await test.step("T-22.03 · dépasser une page de brouillons et corriger une publication refusée", async () => {
      expect(await db.nodeFriendsPublicationDraft.count({ where: { authorId: aliceId } })).toBeGreaterThanOrEqual(20);
      await alice.goto(compose);
      const publish = () => alice.getByRole("button", { name: "Publier", exact: true });
      const body = alice.getByLabel("Texte de la publication");
      await publish().click();
      await expect(alice.getByRole("alert")).toContainText("Ajoute du texte ou un média");
      expect(await db.nodeFriendsPublication.count({ where: { authorId: aliceId } })).toBe(0);

      const saved = "Texte enregistré après le premier écran de brouillons";
      await body.fill(saved);
      await alice.getByLabel("Audience").selectOption("PUBLIC");
      await alice.getByRole("button", { name: "Enregistrer le brouillon", exact: true }).click();
      await expect(alice).toHaveURL(/brouillon=/);
      const id = new URL(alice.url()).searchParams.get("brouillon")!;
      const visible = await db.nodeFriendsPublicationDraft.findUniqueOrThrow({ where: { id } });
      expect(visible).toMatchObject({ body: saved, audience: "PUBLIC", mediaIds: [] });
      const authorFeed = await alice.context().newPage();
      await authorFeed.goto(base + "/fil");
      await expect(authorFeed.getByRole("article").filter({ hasText: saved })).toHaveCount(0);
      expect((await guest.request.get(base + "/publications/" + id)).status()).toBe(404);
      expect((await bob.request.get(alice.url())).status()).toBe(404);
      expect(await db.nodeFriendsPublicationDraft.count({ where: { authorId: aliceId } })).toBeGreaterThan(20);

      const draftText = "Texte à conserver même après un refus";
      await body.fill(draftText);
      const name = "photo-brouillon-1.jpg";
      await alice.getByRole("button", { name: "Ajouter " + name, exact: true }).click();
      await db.nodeFriendsMedia.updateMany({ where: { ownerId: aliceId, fileName: name }, data: { ready: false } });
      await publish().click();
      await expect(alice.getByRole("alert")).toContainText("Un média sélectionné n’est pas disponible");
      await expect(body).toHaveValue(draftText);
      expect(await db.nodeFriendsPublicationDraft.count({ where: { id } })).toBe(1);
      expect(await db.nodeFriendsPublication.count({ where: { authorId: aliceId } })).toBe(0);

      await alice.getByRole("button", { name: "Retirer " + name, exact: true }).click();
      await publish().click();
      await expect(alice).toHaveURL(/\/publications\/[a-f0-9-]{36}$/);
      const article = alice.getByRole("article");
      await expect(article).toContainText(draftText);
      await expect(article.locator("img, audio, video")).toHaveCount(0);
      const posts = await db.nodeFriendsPublication.findMany({ where: { authorId: aliceId, body: draftText } });
      expect(posts).toHaveLength(1);
      expect(posts[0].audience).toBe("PUBLIC");
      expect(await db.nodeFriendsPublicationDraft.count({ where: { id } })).toBe(0);
      const publicPost = await guest.request.get(alice.url());
      expect(publicPost.status()).toBe(200);
      expect(await publicPost.text()).toContain(draftText);
      await authorFeed.reload();
      await expect(authorFeed.getByRole("article").filter({ hasText: draftText })).toHaveCount(1);
    });
  } finally {
    for (const context of contexts) await context.close();
    child.kill();
    await childExit;
    try {
      if (groupId) await db.nodeFriendsGroup.delete({ where: { id: groupId } });
      await db.nodeFriendsPublicationDraft.deleteMany({ where: { authorId: { in: users } } });
      await db.nodeFriendsPublication.deleteMany({ where: { authorId: { in: users } } });
      await db.nodeFriendsMedia.deleteMany({ where: { ownerId: { in: users } } });
    } finally { await db.$disconnect(); }
  }
});

import { randomUUID } from "node:crypto";
import sharp from "sharp";
import { fork } from "node:child_process";
import { once } from "node:events";
import { expect, test } from "@playwright/test";
import { nodeFriendsSessionCookie } from "../../app/sessions/cookies.server";
import { createNodeFriendsDb } from "../../app/sessions/prisma.server";
import { createRenewableSessionStore } from "../../app/sessions/renewable-store.server";

test("T-42 · édition médias, droits des commentaires et corbeille", async ({ browser }) => {
  test.setTimeout(60_000);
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
      COGNITO_WEB_CLIENT_ID: "zip-local", NODEWORLD_API_URL: "https://nodeworld.example/",
    },
  });
  const db = createNodeFriendsDb(database.href);
  const contexts: Awaited<ReturnType<typeof browser.newContext>>[] = [];
  const childExit = once(child, "exit");
  try {
    const [fixtureReady] = await Promise.race([
      once(child, "message"), childExit.then(([exitCode]) => { throw new Error("SSR arrêté : " + exitCode); }),
    ]);
    const { port, people } = fixtureReady as { port: number; people: Record<"alice" | "bob" | "attente", { id: string }> };
    const base = `https://127.0.0.1:${port}`;
    const store = createRenewableSessionStore(db, key);
    async function member(name: "alice" | "bob" | "attente") {
      const { id } = people[name];
      await db.nodeFriendsBetaInvite.upsert({ where: { userId: id }, create: { userId: id }, update: {} });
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
    const guest = await browser.newContext({ ignoreHTTPSErrors: true });
    contexts.push(guest);
    const origin = { Origin: base };
    const owner = people.alice.id, reader = people.bob.id;
    const friendsAction = (page: typeof alice, action: Record<string, string>) =>
      page.request.post(base + "/amis", { headers: origin, form: action });
    expect((await friendsAction(alice, { intent: "send", username: "bob" })).ok()).toBe(true);
    expect((await friendsAction(bob, { intent: "send", username: "alice" })).ok()).toBe(true);
    const red = await sharp({ create: { width: 11, height: 7, channels: 3, background: "red" } }).png().toBuffer();
    const blue = await sharp({ create: { width: 11, height: 7, channels: 3, background: "blue" } }).png().toBuffer();
    await alice.goto(base + "/bibliotheque-medias");
    for (const [file, bytes] of [["initiale.png", red], ["mise-a-jour.png", blue]] as const) {
      await alice.getByLabel("Ajouter une photo").setInputFiles({ name: file, mimeType: "image/png", buffer: bytes });
      await alice.getByRole("button", { name: "Ajouter à ma bibliothèque" }).click();
      await expect(alice.getByRole("link", { name: file, exact: true })).toBeVisible();
    }
    await alice.goto(base + "/publications/creer");
    await alice.getByLabel("Texte de la publication").fill("Publication de départ");
    await alice.getByRole("button", { name: "Ajouter initiale.png", exact: true }).click();
    await alice.getByRole("button", { name: "Publier", exact: true }).click();
    await alice.waitForURL(/\/publications\/[a-f0-9-]+$/);
    const post = alice.url(), id = post.split("/").at(-1)!;
    const media = post + "/media/1";
    const comment = (page: typeof alice, form: Record<string, string>) => page.request.post(post + "/commentaires", { headers: origin, form });
    expect((await comment(alice, { intent: "policy", policy: "MEMBERS" })).ok()).toBe(true);
    expect((await comment(bob, { intent: "comment", body: "Ancien commentaire entre amis" })).ok()).toBe(true);
    const old = await db.nodeFriendsPublicationComment.findFirstOrThrow({ where: { publicationId: id, body: "Ancien commentaire entre amis" } });
    expect(old.audienceCap).toBe("FRIENDS");
    await db.nodeFriendsPublicationReaction.create({ data: { publicationId: id, userId: reader, kind: "LIKE" } });
    await db.nodeFriendsSavedPublication.create({ data: { publicationId: id, userId: reader } });
    const first = await bob.request.get(media);
    expect(first.status()).toBe(200);
    expect((await guest.request.get(media)).status()).toBe(404);

    const unavailable = await guest.newPage();
    const neutralScreen = async (target: string) => {
      const response = await unavailable.goto(target);
      expect(response?.status()).toBe(404);
      expect(response?.headers()["cache-control"]).toContain("no-store");
      await expect(unavailable).toHaveTitle("Publication · NodeFriends");
      await expect(unavailable.getByRole("heading", { name: "Publication indisponible" })).toBeVisible();
      await expect(unavailable.getByRole("link", { name: "Connexion", exact: true })).toHaveAttribute("href",
        "/auth/start?next=" + encodeURIComponent(new URL(target).pathname));
      await expect(unavailable.locator("main :is(article, img, video, audio, time)")).toHaveCount(0);
      return unavailable.getByRole("main").innerText();
    };
    const denied = await neutralScreen(post);
    expect(await neutralScreen(base + "/publications/" + randomUUID())).toBe(denied);
    expect(await neutralScreen(base + "/publications/ancienne-reference?depuis=galerie")).toBe(denied);
    await test.step("CA-20.5 · une ancienne amitié ne permet plus de lire le post ni ses commentaires", async () => {
      await bob.goto(post);
      await expect(bob.getByText("Publication de départ", { exact: true })).toBeVisible();
      await expect(bob.getByText("Ancien commentaire entre amis", { exact: true })).toBeVisible();
      expect((await friendsAction(bob, { intent: "remove", id: owner })).ok()).toBe(true);
      const oldDetail = await bob.reload();
      expect(oldDetail?.status()).toBe(404);
      const html = await oldDetail?.text();
      expect(html).not.toContain("Publication de départ");
      expect(html).not.toContain("Ancien commentaire entre amis");
      const oldMedia = await bob.request.get(media);
      expect(oldMedia.status()).toBe(404);
      expect((await oldMedia.body()).byteLength).toBe(0);
      expect((await friendsAction(alice, { intent: "send", username: "bob" })).ok()).toBe(true);
      expect((await friendsAction(bob, { intent: "send", username: "alice" })).ok()).toBe(true);
    });
    const staleReport = base + "/signalement?type=media&id=" + id + "&media=1&rev=0";
    expect((await bob.request.get(staleReport)).status()).toBe(200);
    const caseId = randomUUID();
    expect((await bob.request.post(staleReport, { headers: origin, form: { intent: "send", reason: "spam", details: "", submission: caseId } })).ok()).toBe(true);
    const targetMedia = (await db.nodeFriendsReport.findFirstOrThrow({ where: { submissionId: caseId } })).targetMediaId;
    expect(targetMedia).toBeTruthy();

    const edit = post + "/modifier", remove = post + "/retirer";
    expect((await bob.request.get(edit)).status()).toBe(404);
    expect((await bob.request.post(edit, { headers: origin, form: { revision: "0", body: "Modification tierce", audience: "PUBLIC" } })).status()).toBe(404);
    await alice.getByLabel("Gérer la publication").click();
    await alice.getByRole("link", { name: "Modifier la publication", exact: true }).click();
    await expect(alice).toHaveURL(edit);
    await alice.getByLabel("Texte de la publication").fill("Publication mise à jour");
    await alice.getByLabel("Audience").selectOption("PUBLIC");
    await alice.getByRole("button", { name: "Retirer initiale.png", exact: true }).click();
    await alice.getByRole("button", { name: "Ajouter mise-a-jour.png", exact: true }).click();
    await alice.getByRole("button", { name: "Enregistrer la modification" }).click();
    await expect(alice).toHaveURL(post);
    await expect(alice.getByText("Modifié", { exact: true })).toBeVisible();
    await expect(alice.getByText("Publication mise à jour")).toBeVisible();
    expect((await alice.request.post(edit, { headers: origin, form: { revision: "0", body: "Ancienne version", audience: "PUBLIC" } })).status()).toBe(409);
    expect(await db.nodeFriendsPublicationReaction.count({ where: { publicationId: id } })).toBe(1);
    const after = await guest.request.get(media);
    expect(after.status()).toBe(200);
    expect(await after.body()).not.toEqual(await first.body());
    expect((await bob.request.get(staleReport)).status()).toBe(404);
    expect((await db.nodeFriendsReport.findFirstOrThrow({ where: { submissionId: caseId } })).targetMediaId).toBe(targetMedia);
    expect((await db.nodeFriendsPublishedMedia.findFirstOrThrow({ where: { publicationId: id } })).mediaId).not.toBe(targetMedia);
    const publicPage = await guest.newPage();
    await publicPage.goto(post);
    await expect(publicPage.getByText("Publication mise à jour")).toBeVisible();
    await expect(publicPage.getByText("Ancien commentaire entre amis")).toHaveCount(0);
    expect((await comment(alice, { intent: "comment", body: "Réponse toujours protégée", parentId: old.id })).ok()).toBe(true);
    await bob.goto(post);
    await expect(bob.getByText("Ancien commentaire entre amis")).toBeVisible();
    await expect(bob.getByText("Réponse toujours protégée")).toBeVisible();
    expect((await friendsAction(bob, { intent: "remove", id: owner })).ok()).toBe(true);
    expect((await comment(bob, { intent: "like", choice: "like", commentId: old.id })).status()).toBe(404);
    expect((await comment(bob, { intent: "comment", body: "Réponse interdite", parentId: old.id })).status()).toBe(404);
    expect((await comment(bob, { intent: "comment", body: "Nouveau commentaire public" })).ok()).toBe(true);
    await publicPage.reload();
    await expect(publicPage.getByText("Nouveau commentaire public")).toBeVisible();
    await expect(publicPage.getByText("Réponse toujours protégée")).toHaveCount(0);

    const independent = await db.nodeFriendsPublication.create({ data: {
      authorId: owner, audience: "PUBLIC", body: "Autre enregistrement toujours accessible.",
    } });
    const independentUrl = base + "/publications/" + independent.id;
    await bob.goto(independentUrl);
    await bob.getByRole("button", { name: "Enregistrer", exact: true }).click();
    await expect(bob.getByRole("button", { name: "Retirer des enregistrés" })).toBeVisible();
    const savedList = () => bob.getByRole("list", { name: "Publications enregistrées", exact: true });

    // Bob a encore la page ouverte quand l’auteur réduit l’audience.
    await bob.goto(post);
    await expect(bob.getByText("Nouveau commentaire public")).toBeVisible();
    await alice.goto(edit);
    await alice.getByLabel("Audience").selectOption("FRIENDS");
    await alice.getByRole("button", { name: "Enregistrer la modification" }).click();
    await expect(alice).toHaveURL(post);
    await test.step("CA-20.6 · une réaction depuis l’ancien écran n’est pas enregistrée", async () => {
      await bob.getByRole("button", { name: "Réagir · J’aime", exact: true }).click();
      const [rejected] = await Promise.all([
        bob.waitForResponse(response => response.request().method() === "POST"
          && new URL(response.url()).pathname === new URL(post + "/reaction.data").pathname),
        bob.getByRole("group", { name: "Choisir une réaction" }).getByRole("button", { name: "Triste", exact: true }).click(),
      ]);
      expect(rejected.status()).toBe(404);
      await expect(bob.getByRole("alert")).toContainText("Cette publication n’est plus accessible.");
      await expect(bob.getByRole("button", { name: "Réagir · Triste", exact: true })).toHaveCount(0);
      expect(await db.nodeFriendsPublicationReaction.findFirst({ where: { publicationId: id, userId: reader } }))
        .toMatchObject({ kind: "LIKE" });
    });
    const failed = await comment(bob, { intent: "comment", body: "Écriture après perte d’accès" });
    expect(failed.status()).toBe(404);
    expect(await db.nodeFriendsPublicationComment.count({ where: { publicationId: id, body: "Écriture après perte d’accès" } })).toBe(0);
    const formerLink = await bob.request.get(post);
    expect(formerLink.status()).toBe(404);
    expect(await formerLink.text()).not.toContain("Publication mise à jour");
    expect(await formerLink.text()).not.toContain("Nouveau commentaire public");
    expect((await bob.request.get(media)).status()).toBe(404);
    expect(await neutralScreen(post)).toBe(denied);
    await test.step("CA-25.5 · une restriction masque un favori mais pas les autres", async () => {
      const response = await bob.goto(base + "/enregistres");
      expect(response?.headers()["cache-control"]).toContain("no-store");
      expect(await response?.text()).not.toContain("Publication mise à jour");
      await expect(savedList().getByRole("listitem")).toHaveCount(1);
      await expect(savedList()).toContainText("Autre enregistrement toujours accessible.");
      const other = savedList().getByRole("link", { name: "Ouvrir la publication", exact: true });
      await expect(other).toHaveAttribute("href", new URL(independentUrl).pathname);
      await other.click();
      await expect(bob).toHaveURL(independentUrl);
      expect(await db.nodeFriendsSavedPublication.count({ where: { userId: reader, publicationId: id } })).toBe(1);
    });

    await alice.goto(edit);
    await alice.getByLabel("Audience").selectOption("PUBLIC");
    await alice.getByRole("button", { name: "Enregistrer la modification" }).click();
    await expect(alice).toHaveURL(post);

    await alice.goto(remove);
    await alice.getByRole("link", { name: "Annuler", exact: true }).click();
    await expect(alice).toHaveURL(post);
    expect((await guest.request.get(post)).status()).toBe(200);
    await alice.goto(remove);
    await alice.getByRole("button", { name: "Confirmer le retrait" }).click();
    const trash = base + "/publications/corbeille";
    await expect(alice).toHaveURL(trash);
    expect(await neutralScreen(post)).toBe(denied);
    expect((await guest.request.get(media)).status()).toBe(404);
    expect((await bob.request.post(trash, { headers: origin, form: { intent: "restore", publication: id } })).status()).toBe(404);
    await bob.goto(base + "/enregistres");
    await expect(savedList().getByRole("listitem")).toHaveCount(1);
    await expect(savedList()).toContainText("Autre enregistrement toujours accessible.");
    await expect(bob.getByText("Publication mise à jour")).toHaveCount(0);
    await alice.getByRole("button", { name: "Restaurer la publication" }).click();
    await expect(alice).toHaveURL(post);
    expect((await guest.request.get(media)).status()).toBe(200);
    await bob.reload();
    await expect(bob.getByText("Publication mise à jour")).toBeVisible();
    await alice.goto(remove);
    await alice.getByRole("button", { name: "Confirmer le retrait" }).click();
    await expect(alice).toHaveURL(trash);
    await db.nodeFriendsPublication.update({ where: { id }, data: { removedAt: new Date(Date.now() - 31 * 86_400_000) } });
    await alice.reload();
    await expect(alice.getByText("Aucune publication restaurable.")).toBeVisible();
    expect((await alice.request.post(trash, { headers: origin, form: { intent: "restore", publication: id } })).status()).toBe(404);
    expect(await db.nodeFriendsMedia.count({ where: { ownerId: owner, ready: true } })).toBe(2);
  } finally {
    await Promise.all(contexts.map(context => context.close()));
    child.kill();
    await childExit;
    await db.$disconnect();
  }
});

test("T-39.03 · une base indisponible ne ressemble pas à un retrait", async ({ browser }) => {
  const database = new URL(process.env.NODEFRIENDS_TEST_DATABASE_URL ?? "postgresql://no-test-database.invalid");
  if (database.protocol !== "postgresql:" || !["127.0.0.1", "localhost"].includes(database.hostname) ||
    !/^\/nodefriends_test_[a-z0-9_]+$/.test(database.pathname) || database.search || database.hash) {
    throw new Error("Un PostgreSQL jetable local nodefriends_test_* est requis.");
  }
  // Rien n’est arrêté ni modifié : cette base de fixture n’existe pas.
  database.pathname = "/nodefriends_test_absent_" + randomUUID().replaceAll("-", "");
  const child = fork("tests/fixtures/friends-ssr.mjs", [], {
    stdio: ["ignore", "inherit", "inherit", "ipc"],
    env: { ...process.env, NODE_ENV: "production",
      NODEFRIENDS_DATABASE_URL: database.href, NODEFRIENDS_SESSION_KEY: Buffer.alloc(32, 114).toString("base64url"),
      NODEFRIENDS_OIDC_TRANSACTION_SECONDS: "60", COGNITO_REFRESH_TOKEN_VALIDITY_SECONDS: "600",
      COGNITO_CLIENT_AUTH_METHOD: "none", COGNITO_CLIENT_SECRET: "", COGNITO_ISSUER: "https://nodeworld.example/issuer",
      COGNITO_WEB_CLIENT_ID: "publication-outage-local", NODEWORLD_API_URL: "https://nodeworld.example/" },
  });
  const childExit = once(child, "exit");
  const guest = await browser.newContext({ ignoreHTTPSErrors: true });
  try {
    const [ready] = await Promise.race([
      once(child, "message"), childExit.then(([exitCode]) => { throw new Error("SSR arrêté : " + exitCode); }),
    ]);
    const { port } = ready as { port: number };
    const page = await guest.newPage();
    const response = await page.goto(`https://127.0.0.1:${port}/publications/${randomUUID()}`);
    expect(response?.status()).toBe(503);
    expect(response?.headers()["cache-control"]).toContain("no-store");
    await expect(page.getByText("La publication ne peut pas être chargée pour le moment. Réessaie dans un instant.")).toBeVisible();
    await expect(page.getByText("Cette publication est inaccessible ou introuvable.")).toHaveCount(0);
    await expect(page.locator("main :is(article, img, video, audio, time)")).toHaveCount(0);
  } finally {
    await guest.close();
    if (child.connected) child.disconnect();
    await childExit;
  }
});

import sharp from "sharp";
import { execFileSync, fork } from "node:child_process";
import { once } from "node:events";
import { expect, test } from "@playwright/test";
import { nodeFriendsSessionCookie } from "../../app/sessions/cookies.server";
import { createNodeFriendsDb } from "../../app/sessions/prisma.server";
import { createRenewableSessionStore } from "../../app/sessions/renewable-store.server";

test("T-17 / T-33.03 · fermeture, dossier privé et passation", async ({ browser }) => {
  test.setTimeout(60_000);
  const database = new URL(process.env.NODEFRIENDS_TEST_DATABASE_URL ?? "postgresql://no-test-database.invalid");
  if (database.protocol !== "postgresql:" || !["127.0.0.1", "localhost"].includes(database.hostname) ||
    !/^\/nodefriends_test_[a-z0-9_]+$/.test(database.pathname) || database.search || database.hash) {
    throw new Error("Un PostgreSQL jetable local nodefriends_test_* est requis.");
  }
  const key = Buffer.alloc(32, 96);
  const child = fork("tests/fixtures/friends-ssr.mjs", [], {
    stdio: ["ignore", "inherit", "inherit", "ipc"],
    env: { ...process.env, NODE_ENV: "production", NODEFRIENDS_DM_FIXTURE: "1", NODEFRIENDS_EXPORT_FIXTURE: "1",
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
    const alice = await member("alice"), bob = await member("bob"), other = await member("attente");
    const aliceCookie = (await alice.context().cookies())[0];
    const account = base + "/parametres/compte", closure = base + "/fermeture-du-profil";
    const self = people.alice.id, friend = people.bob.id;
    const visitor = await browser.newContext({ ignoreHTTPSErrors: true });
    contexts.push(visitor);
    const stale = await browser.newContext({ ignoreHTTPSErrors: true });
    contexts.push(stale);
    await stale.addCookies([aliceCookie]);

    async function group(name: string) {
      return (await db.nodeFriendsGroup.create({ data: {
        name, description: "", visibility: "OPEN", ready: true,
        members: { create: [{ userId: self, role: "OWNER" }, { userId: friend, role: "MEMBER" }] },
      } })).id;
    }
    const offered = await group("Groupe à transférer"), unoffered = await group("Groupe sans passation");
    await alice.goto(base + "/bibliotheque-medias");
    const photo = await sharp({ create: { width: 9, height: 7, channels: 3, background: "blue" } }).png().toBuffer();
    await alice.getByLabel("Ajouter une photo").setInputFiles({ name: "fermeture-test.png", mimeType: "image/png", buffer: photo });
    await alice.getByRole("button", { name: "Ajouter à ma bibliothèque" }).click();
    await expect(alice.getByRole("link", { name: "fermeture-test.png" })).toBeVisible();
    await alice.goto(base + "/publications/creer");
    await alice.getByLabel("Audience").selectOption("PUBLIC");
    await alice.getByRole("button", { name: "Ajouter fermeture-test.png" }).click();
    await alice.getByRole("button", { name: "Publier", exact: true }).click();
    await alice.waitForURL(/\/publications\/[a-f0-9-]+$/);
    const postUrl = alice.url(), photoUrl = postUrl + "/media/1";
    const post = await db.nodeFriendsPublication.findUniqueOrThrow({ where: { id: postUrl.split("/").at(-1) } });
    const external = await db.nodeFriendsPublication.create({ data: { authorId: friend, audience: "PUBLIC", body: "Publication maintenue" } });
    const externalUrl = base + "/publications/" + external.id;
    const groupPost = await db.nodeFriendsPublication.create({ data: { authorId: friend, groupId: unoffered, audience: "FRIENDS", commentPolicy: "MEMBERS", body: "Contenu du groupe en lecture seule" } });
    await db.nodeFriendsPublicationComment.create({ data: { publicationId: external.id, authorId: self, body: "Commentaire à retirer" } });
    await db.nodeFriendsPublicationComment.create({ data: { publicationId: external.id, authorId: self, body: "Commentaire supprimé à ne pas restaurer", deletedAt: new Date() } });
    await db.nodeFriendsSavedPublication.create({ data: { publicationId: post.id, userId: friend } });
    await bob.goto(base + "/enregistres");
    await expect(bob.getByRole("link", { name: /publication/i }).first()).toBeVisible();
    expect((await visitor.request.get(photoUrl)).status()).toBe(200);
    expect((await visitor.request.get(postUrl)).status()).toBe(200);
    expect((await alice.request.post(closure, {
      form: { intent: "close" },
    })).status()).toBe(403);

    await alice.goto(base + "/groupes/" + offered);
    await alice.getByLabel("Membre du groupe").selectOption(friend);
    await alice.getByRole("button", {name: "Proposer de reprendre le groupe"}).click();
    await expect(alice.getByText("Une proposition est en attente.")).toBeVisible();
    await alice.goto(account);
    expect(await db.nodeFriendsClosure.count({ where: { userId: self } })).toBe(0);
    expect(await db.nodeFriendsExport.count({ where: { userId: self } })).toBe(0);
    const paused = once(child, "message");
    child.send("export-pause");
    await paused;
    await alice.getByRole("button", { name: "Préparer mon ZIP" }).click();
    await expect.poll(async () => (await db.nodeFriendsExport.findUnique({ where: { userId: self } }))?.state).toBe("PROCESSING");
    await alice.getByRole("link", { name: "Supprimer le compte NodeFriends" }).click();
    await expect(alice.getByText(/historique Messenger ne changent pas/)).toBeVisible();
    await expect(alice.getByText(/Ton profil, tes publications et tes commentaires ne seront plus affichés/)).toBeVisible();
    await expect(alice.getByText(/30 jours pour revenir sur ta décision/)).toBeVisible();
    await alice.getByRole("link", { name: "Retour sans fermer" }).click();
    expect(await db.nodeFriendsClosure.count({ where: { userId: self } })).toBe(0);
    await alice.getByRole("link", { name: "Supprimer le compte NodeFriends" }).click();
    await alice.getByRole("button", { name: "Confirmer la fermeture" }).click();
    await expect(alice.getByRole("link", { name: "Se reconnecter avec NodeWorld VR" })).toBeVisible();
    expect((await visitor.request.get(postUrl)).status()).toBe(404);
    expect((await visitor.request.get(photoUrl)).status()).toBe(404);
    expect((await stale.request.get(base + "/fil", { maxRedirects: 0 })).status()).toBe(302);
    const guest = await visitor.newPage();
    await guest.goto(externalUrl);
    await expect(guest.getByText("Publication maintenue")).toBeVisible();
    await expect(guest.getByText("Commentaire à retirer")).toHaveCount(0);
    await bob.goto(base + "/enregistres");
    await expect(bob.locator("a[href=\"/publications/" + post.id + "\"]")).toHaveCount(0);
    await bob.goto(base + "/groupes/" + unoffered);
    await expect(bob.getByText("Ce groupe est en lecture seule.")).toBeVisible();
    await expect(bob.getByText("Contenu du groupe en lecture seule")).toBeVisible();
    await expect(bob.getByRole("link", { name: "Créer une publication dans ce groupe" })).toHaveCount(0);
    const groupWrite = await bob.request.post(base + "/publications/" + groupPost.id + "/commentaires", {
      headers: { Origin: base }, form: { intent: "comment", body: "Ce commentaire ne doit pas passer" },
    });
    expect(groupWrite.ok()).toBe(false);
    expect(await db.nodeFriendsPublicationComment.count({ where: { publicationId: groupPost.id } })).toBe(0);
    expect((await other.request.post(base + "/groupes/" + offered, {
      headers: { Origin: base }, form: { intent: "accept-handoff" },
    })).status()).toBe(403);
    await bob.goto(base + "/groupes/invitations");
    await bob.getByRole("link", { name: "Reprendre la gestion de Groupe à transférer" }).click();
    await expect(bob.getByText("Ce groupe est en lecture seule.")).toBeVisible();
    await bob.getByRole("button", { name: "Accepter la passation" }).click();
    await expect(bob.getByText("Tu es responsable de ce groupe.")).toBeVisible();
    expect((await db.nodeFriendsGroup.findUniqueOrThrow({ where: { id: offered } })).closureOwnerId).toBeNull();

    const release = once(child, "message");
    child.send("export-release");
    await release;
    await expect.poll(async () => (await db.nodeFriendsExport.findUnique({ where: { userId: self } }))?.state).toBe("READY");
    const job = await db.nodeFriendsExport.findUniqueOrThrow({ where: { userId: self } });
    expect(job.expiresAt!.getTime() - job.readyAt!.getTime()).toBe(86_400_000);
    const exportUrl = account + "/export/" + job.id;
    expect((await stale.request.get(exportUrl)).status()).toBe(404);
    expect((await bob.request.get(exportUrl)).status()).toBe(404);
    expect((await visitor.request.get(exportUrl)).status()).toBe(404);
    // Session fraîche synthétique à la place du fournisseur Cognito.
    const reconnected = await member("alice");
    await reconnected.goto(base + "/fil");
    await expect(reconnected).toHaveURL(closure);
    await expect(reconnected.getByRole("button", { name: "Annuler la fermeture" })).toBeVisible();
    const zip = await reconnected.request.get(exportUrl);
    expect(zip.ok()).toBe(true);
    const manifest = JSON.parse(execFileSync("python3", ["-c", "import io,sys,zipfile; z=zipfile.ZipFile(io.BytesIO(sys.stdin.buffer.read())); assert z.testzip() is None; print(z.read('manifeste.json').decode())"], { input: await zip.body(), encoding: "utf8" }));
    expect(manifest.messenger).toEqual({ statut: "complet", messages: 2, photos: 1 });
    expect((await visitor.request.get(postUrl)).status()).toBe(404);
    expect((await visitor.request.get(photoUrl)).status()).toBe(404);
    await expect(reconnected.getByRole("button", { name: "Préparer mon ZIP" })).toHaveCount(0);
    await reconnected.getByRole("button", { name: "Annuler la fermeture" }).click();
    await expect(reconnected).toHaveURL(base + "/fil");
    expect((await visitor.request.get(postUrl)).status()).toBe(200);
    expect((await visitor.request.get(photoUrl)).status()).toBe(200);
    await stale.addCookies([aliceCookie]);
    const staleFeed = await stale.request.get(base + "/fil", { maxRedirects: 0 });
    expect(staleFeed.status()).toBe(302);
    await guest.reload();
    await expect(guest.getByText("Commentaire à retirer")).toBeVisible();
    await expect(guest.getByText("Commentaire supprimé à ne pas restaurer")).toHaveCount(0);
    expect((await db.nodeFriendsGroupMember.findUniqueOrThrow({ where: { groupId_userId: { groupId: offered, userId: friend } } })).role).toBe("OWNER");
    expect((await db.nodeFriendsGroup.findUniqueOrThrow({ where: { id: unoffered } })).closureOwnerId).toBeNull();

    // Deuxième cycle : simuler le passage de la date, sans attendre trente jours.
    await reconnected.goto(base + "/groupes/" + unoffered);
    await reconnected.getByLabel("Membre du groupe").selectOption(friend);
    await reconnected.getByRole("button", {name: "Proposer de reprendre le groupe"}).click();
    await expect(reconnected.getByText("Une proposition est en attente.")).toBeVisible();
    await reconnected.goto(closure);
    await reconnected.getByRole("button", { name: "Confirmer la fermeture" }).click();
    await expect(reconnected.getByRole("link", { name: "Se reconnecter avec NodeWorld VR" })).toBeVisible();
    const past = new Date(Date.now() - 1000);
    await db.nodeFriendsClosure.update({ where: { userId: self }, data: {
      closedAt: new Date(past.getTime() - 30 * 86_400_000), deadline: past,
    }});
    const final = await member("alice");
    await final.goto(base + "/fil");
    await expect(final.getByText("La fermeture de ton profil est définitive.")).toBeVisible();
    await expect(final.getByRole("button", { name: "Annuler la fermeture" })).toHaveCount(0);
    expect((await final.request.post(closure, { headers: { Origin: base }, form: { intent: "reopen" } })).status()).toBe(409);
    expect((await visitor.request.get(postUrl)).status()).toBe(404);
    expect((await visitor.request.get(photoUrl)).status()).toBe(404);
    expect((await bob.request.post(base + "/groupes/" + unoffered, {
      headers: { Origin: base }, form: { intent: "accept-handoff" },
    })).status()).toBe(403);
    expect(await db.nodeFriendsBetaInvite.count({ where: { userId: self } })).toBe(1);
    expect(await db.nodeFriendsPublication.count({ where: { id: post.id } })).toBe(1);
  } finally {
    await Promise.all(contexts.map(context => context.close()));
    child.kill();
    await childExit;
    await db.$disconnect();
  }
});

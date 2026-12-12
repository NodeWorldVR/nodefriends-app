import sharp from "sharp";
import { fork } from "node:child_process";
import { once } from "node:events";
import { expect, test } from "@playwright/test";
import { nodeFriendsSessionCookie } from "../../app/sessions/cookies.server";
import { createNodeFriendsDb } from "../../app/sessions/prisma.server";
import { createRenewableSessionStore } from "../../app/sessions/renewable-store.server";

test("T-04.02 · dix photos ordonnées et limite de 10 Mo", async ({ browser }) => {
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
    const alice = await member("alice");
    const owner = people.alice.id;
    const library = base + "/bibliotheque-medias";
    const compose = base + "/publications/creer";
    const image = sharp({ create: { width: 16, height: 12, channels: 3, background: "blue" } });
    const formats = ["jpeg", "png", "webp"] as const;
    const bytes = await Promise.all(formats.map(format => image.clone().toFormat(format).toBuffer()));
    const boundary = Buffer.alloc(10_000_000);
    bytes[0].copy(boundary);
    await alice.goto(library);

    await test.step("La bibliothèque refuse un JPEG valide dépassant 10 Mo d’un octet", async () => {
      await alice.getByLabel("Ajouter une photo").setInputFiles({
        name: "hors-limite.jpg", mimeType: "image/jpeg", buffer: Buffer.concat([boundary, Buffer.alloc(1)]),
      });
      await alice.getByRole("button", { name: "Ajouter à ma bibliothèque" }).click();
      await expect(alice.getByRole("alert")).toContainText("10 Mo maximum");
      expect(await db.nodeFriendsMedia.count({ where: { ownerId: owner } })).toBe(0);
    });

    const names = await test.step("La bibliothèque accepte les trois formats et le fichier de 10 Mo pile", async () => {
      const names: string[] = [];
      for (let index = 0; index < 11; index++) {
        const format = formats[index % formats.length];
        const name = "limite-" + index + "." + format;
        await alice.getByLabel("Ajouter une photo").setInputFiles({
          name, mimeType: "image/" + format, buffer: index === 0 ? boundary : bytes[index % formats.length],
        });
        await alice.getByRole("button", { name: "Ajouter à ma bibliothèque" }).click();
        await expect(alice.getByRole("link", { name, exact: true })).toBeVisible();
        names.push(name);
      }
      return names;
    });
    const rows = await db.nodeFriendsMedia.findMany({ where: { ownerId: owner } });
    expect(rows).toHaveLength(11);
    expect(rows.find(row => row.fileName === names[0])).toMatchObject({ sizeBytes: 10_000_000, mimeType: "image/jpeg" });
    expect(new Set(rows.map(row => row.mimeType))).toEqual(new Set(["image/jpeg", "image/png", "image/webp"]));
    await alice.goto(compose);
    await alice.getByLabel("Audience").selectOption("PUBLIC");
    await alice.getByLabel("Texte de la publication").fill("Carrousel des dix photos de recette.");
    const add = (name: string) => alice.getByRole("button", { name: "Ajouter " + name, exact: true });
    const formatPicker = alice.getByRole("group", { name: "Filtrer les médias par format" });
    for (const format of ["Photo", "Musique", "Vidéo", "Short"])
      await expect(formatPicker.getByRole("button", { name: format, exact: true })).toBeVisible();
    await formatPicker.getByRole("button", { name: "Musique", exact: true }).press("Space");
    await expect(add(names[0])).toHaveCount(0);
    await formatPicker.getByRole("button", { name: "Photo", exact: true }).press("Space");
    for (const name of names.slice(0, 10)) await add(name).click();
    await expect(alice.getByRole("list", { name: "Aperçu des médias sélectionnés" }).getByRole("listitem")).toHaveCount(10);
    await expect(add(names[10])).toBeDisabled();

    const rejected = new FormData();
    rejected.append("intent", "publish");
    rejected.append("audience", "PUBLIC");
    rejected.append("body", "Une sélection de onze photos doit être refusée.");
    for (const row of rows) rejected.append("mediaId", row.id);
    const response = await alice.request.post(compose, { headers: { Origin: base }, multipart: rejected, maxRedirects: 0 });
    expect(response.status()).toBe(400);
    expect(await response.text()).toContain("10 photos");
    expect(await db.nodeFriendsPublication.count({ where: { authorId: owner } })).toBe(0);

    const list = alice.getByRole("list", { name: "Photos sélectionnées" });
    await expect(list.getByRole("listitem")).toHaveCount(10);
    await alice.getByRole("button", { name: "Retirer " + names[0], exact: true }).click();
    await expect(add(names[10])).toBeEnabled();
    await add(names[10]).click();
    await alice.getByRole("button", { name: "Monter " + names[10], exact: true }).press("Enter");
    await expect(list.getByRole("listitem").nth(8)).toContainText(names[10]);
    const expected = [...names.slice(1, 9), names[10], names[9]];
    await alice.getByRole("button", { name: "Publier", exact: true }).click();
    await expect(alice).toHaveURL(/\/publications\/[a-f0-9-]+$/);
    const post = await db.nodeFriendsPublication.findFirstOrThrow({ where: { authorId: owner } });
    expect(post.audience).toBe("PUBLIC");
    const ordered = await db.nodeFriendsPublishedMedia.findMany({ where: { publicationId: post.id }, orderBy: { position: "asc" } });
    expect(ordered.map(row => rows.find(original => original.id === row.mediaId)?.fileName)).toEqual(expected);
    const article = alice.getByRole("article");
    await expect(article).toContainText("Carrousel des dix photos de recette.");
    await test.step("T-05.01 · détail avec média à gauche sur PC, au-dessus des commentaires sur mobile", async () => {
      const photo = article.getByRole("region", { name: "Photos de la publication" });
      const comments = article.getByRole("region", { name: "Commentaires", exact: true });
      const reaction = article.getByRole("button", { name: "Réagir", exact: true });
      await expect(article.locator(".post-author")).toHaveText("alice");
      await expect(article.locator("time[datetime]")).toHaveCount(1);
      await expect(article.locator(".post-audience")).toHaveText("Public");
      await expect(photo.getByRole("status")).toHaveText("1/10");

      const bounds = async () => {
        await expect(photo).toBeVisible();
        await expect(reaction).toBeVisible();
        await expect(comments).toBeVisible();
        return {
          media: (await photo.boundingBox())!,
          reaction: (await reaction.boundingBox())!,
          comments: (await comments.boundingBox())!,
        };
      };
      await alice.setViewportSize({ width: 1440, height: 900 });
      const desktop = await bounds();
      expect(desktop.reaction.x).toBeGreaterThan(desktop.media.x + desktop.media.width);
      expect(desktop.comments.x).toBeGreaterThan(desktop.media.x + desktop.media.width);
      await alice.setViewportSize({ width: 393, height: 852 });
      const mobile = await bounds();
      expect(mobile.comments.x).toBeCloseTo(mobile.media.x, 0);
      expect(mobile.comments.width).toBeCloseTo(mobile.media.width, 0);
      expect(mobile.reaction.y).toBeGreaterThanOrEqual(mobile.media.y + mobile.media.height - 1);
      expect(mobile.comments.y).toBeGreaterThan(mobile.reaction.y);
      expect(await alice.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(393);
    });
    for (let position = 1; position <= 10; position++) {
      await expect(article.getByRole("img", { name: "Photo " + position + " de la publication" }))
        .toHaveAttribute("src", "/publications/" + post.id + "/media/" + position);
      await expect(article.getByRole("region", { name: "Photos de la publication" }).getByRole("status")).toHaveText(position + "/10");
      if (position < 10) await article.getByRole("button", { name: "Photo suivante" }).press("Enter");
    }
    await test.step("T-23.01 · retirer le deuxième aperçu puis ouvrir trois photos depuis la Galerie", async () => {
      await alice.goto(compose);
      await alice.getByLabel("Texte de la publication").fill("Trois photos pour vérifier l’entrée Galerie.");
      for (const name of names.slice(0, 4)) await add(name).click();
      const selectedNames = list.getByRole("listitem").locator("span").filter({ hasText: /^limite-/ });
      await expect(selectedNames).toHaveText(names.slice(0, 4));
      await alice.getByRole("button", { name: "Retirer " + names[1], exact: true }).click();
      await expect(selectedNames).toHaveText([names[0], names[2], names[3]]);
      await alice.getByRole("button", { name: "Publier", exact: true }).click();
      await expect(alice).toHaveURL(/\/publications\/[a-f0-9-]+$/);
      const saved = await db.nodeFriendsPublication.findFirstOrThrow({ where: {
        authorId: owner, body: "Trois photos pour vérifier l’entrée Galerie.",
      } });
      await alice.goto(base + "/fil?mode=galerie");
      const gallery = alice.getByRole("region", { name: "Galerie" });
      await gallery.getByRole("link", { name: /Trois photos pour vérifier l’entrée Galerie/ }).click();
      await expect(alice).toHaveURL(base + "/publications/" + saved.id);
      const viewer = alice.getByRole("region", { name: "Photos de la publication" });
      await expect(viewer.getByRole("status")).toHaveText("1/3");
      const firstImage = base + "/publications/" + saved.id + "/media/1";
      await expect(viewer.getByRole("img", { name: "Photo 1 de la publication" })).toHaveAttribute("src", new URL(firstImage).pathname);
      const attachments = await db.nodeFriendsPublishedMedia.findMany({ where: { publicationId: saved.id }, orderBy: { position: "asc" } });
      expect(attachments.map(item => rows.find(row => row.id === item.mediaId)?.fileName)).toEqual([names[0], names[2], names[3]]);
      expect((await alice.request.get(firstImage)).status()).toBe(200);
    });
    await test.step("T-23.03 · seul le média devenu indisponible est à corriger", async () => {
      await alice.goto(compose);
      const body = alice.getByLabel("Texte de la publication");
      await body.fill("Deux photos valides et une indisponible.");
      for (const name of names.slice(1, 4)) await add(name).click();
      const unavailable = rows.find(row => row.fileName === names[2])!;
      await db.nodeFriendsMedia.update({ where: { id: unavailable.id }, data: { ready: false } });
      await alice.getByRole("button", { name: "Publier", exact: true }).click();
      const alert = alice.getByRole("alert");
      await expect(alert).toContainText("position 2");
      await expect(alert).toContainText("Retire-le ou remplace-le");
      await expect(alert).not.toContainText(unavailable.id);
      await expect(body).toHaveValue("Deux photos valides et une indisponible.");
      const selectedNames = list.getByRole("listitem").locator("span").filter({ hasText: /^limite-/ });
      await expect(selectedNames).toHaveText(names.slice(1, 4));
      await alice.getByRole("button", { name: "Retirer " + names[2], exact: true }).click();
      await expect(selectedNames).toHaveText([names[1], names[3]]);
      await alice.getByRole("button", { name: "Publier", exact: true }).click();
      await expect(alice).toHaveURL(/\/publications\/[a-f0-9-]+$/);
      const saved = await db.nodeFriendsPublication.findFirstOrThrow({ where: { authorId: owner, body: "Deux photos valides et une indisponible." } });
      const attachments = await db.nodeFriendsPublishedMedia.findMany({ where: { publicationId: saved.id }, orderBy: { position: "asc" } });
      expect(attachments.map(item => rows.find(row => row.id === item.mediaId)?.fileName)).toEqual([names[1], names[3]]);
    });
  } finally {
    await Promise.allSettled(contexts.map(context => context.close()));
    if (child.connected) child.disconnect();
    await childExit;
    await db.$disconnect();
  }
});

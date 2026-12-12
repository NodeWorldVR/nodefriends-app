import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execFileSync } from "node:child_process";
import { fork } from "node:child_process";
import { once } from "node:events";
import { expect, test } from "@playwright/test";
import sharp from "sharp";
import { nodeFriendsSessionCookie } from "../../app/sessions/cookies.server";
import { createNodeFriendsDb } from "../../app/sessions/prisma.server";
import { createRenewableSessionStore } from "../../app/sessions/renewable-store.server";

const key = Buffer.alloc(32, 87);

test("T-19.02 / T-20 / T-04 · demandes d’amitié et publications autorisées", async ({ browser }) => {
  // Ce parcours cumule les téléversements, ffmpeg et plusieurs sessions navigateur.
  test.setTimeout(60_000);
  const database = new URL(process.env.NODEFRIENDS_TEST_DATABASE_URL ?? "postgresql://no-test-database.invalid");
  if (database.protocol !== "postgresql:" || !["127.0.0.1", "localhost"].includes(database.hostname) ||
    !/^\/nodefriends_test_[a-z0-9_]+$/.test(database.pathname) || database.search || database.hash) {
    throw new Error("Un PostgreSQL jetable local nodefriends_test_* est requis.");
  }
  const child = fork("tests/fixtures/friends-ssr.mjs", [], {
    stdio: ["ignore", "inherit", "inherit", "ipc"],
    env: { ...process.env, NODE_ENV: "production",
      NODEFRIENDS_DATABASE_URL: database.href,
      NODEFRIENDS_SESSION_KEY: key.toString("base64url"),
      NODEFRIENDS_OIDC_TRANSACTION_SECONDS: "60", COGNITO_REFRESH_TOKEN_VALIDITY_SECONDS: "600",
      COGNITO_CLIENT_AUTH_METHOD: "none", COGNITO_CLIENT_SECRET: "",
      COGNITO_ISSUER: "https://nodeworld.example/issuer",
      COGNITO_WEB_CLIENT_ID: "friends-local", NODEWORLD_API_URL: "https://nodeworld.example/",
    },
  });
  const db = createNodeFriendsDb(database.href);
  const contexts: Awaited<ReturnType<typeof browser.newContext>>[] = [];
  const childExit = once(child, "exit");
  try {
    const [ready] = await Promise.race([
      once(child, "message"),
      childExit.then(([exitCode]) => { throw new Error("SSR arrêté avant écoute : " + exitCode); }),
    ]);
    const { port, people } = ready as { port: number; people: Record<"alice" | "bob" | "attente", { id: string }> };
    const base = `https://127.0.0.1:${port}`;
    const store = createRenewableSessionStore(db, key);

    const guest = await browser.newContext({ ignoreHTTPSErrors: true });
    contexts.push(guest);
    const response = await guest.request.get(base + "/amis", { maxRedirects: 0 });
    expect(response.status()).toBe(302);
    expect(response.headers().location).toBe("/?next=%2Famis");
    expect(await response.text()).not.toContain("Demande d’amitié");

    async function member(name: "alice" | "bob" | "attente") {
      const { id } = people[name];
      await db.nodeFriendsBetaInvite.create({ data: { userId: id } });
      const cookie = await store.issue(id, {
        issuer: "https://nodeworld.example/issuer", subject: name,
        idToken: "friend-fixture-" + name, refreshToken: "local-only",
        idTokenExpiresAt: new Date(Date.now() + 120_000),
      }, new Date(Date.now() + 180_000));
      // Le certificat éphémère ne concerne que le serveur HTTPS de recette sur loopback.
      const context = await browser.newContext({
        ignoreHTTPSErrors: true,
        ...(name === "alice" ? { viewport: { width: 393, height: 852 }, isMobile: true, hasTouch: true } : {}),
      });
      contexts.push(context);
      const header = await nodeFriendsSessionCookie.serialize(cookie);
      const value = header.split(";", 1)[0].slice(nodeFriendsSessionCookie.name.length + 1);
      await context.addCookies([{ name: nodeFriendsSessionCookie.name, value, url: base, secure: true, httpOnly: true }]);
      const page = await context.newPage();
      const result = await page.goto(base + "/amis");
      expect(page.url()).toBe(base + "/amis");
      expect(result?.headers()["cache-control"]).toContain("no-store");
      expect(await result?.text()).not.toContain("friend-fixture-" + name);
      return page;
    }
    const alice = await member("alice");
    const bob = await member("bob");

    // T-02.01 : la navigation réellement visible dépend de la largeur.
    const navigation = (page: typeof alice) => page.getByRole("navigation", { name: "Navigation principale" });
    await expect(navigation(alice)).toHaveCount(1);
    await expect(alice.locator(".member-rail")).toBeHidden();
    await expect(alice.locator(".member-bottom")).toBeVisible();
    await expect(navigation(alice).getByRole("link", { name: "Amis" })).toHaveAttribute("aria-current", "page");
    const bottom = (await alice.locator(".member-bottom").boundingBox())!;
    expect(bottom.y + bottom.height).toBeCloseTo(alice.viewportSize()!.height, 0);
    expect(await alice.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(alice.viewportSize()!.width);
    await expect(navigation(bob)).toHaveCount(1);
    await expect(bob.locator(".member-bottom")).toBeHidden();
    const rail = (await bob.locator(".member-rail").boundingBox())!;
    expect(rail.y + rail.height).toBeCloseTo(bob.viewportSize()!.height, 0);

    const awaitList = (page: typeof alice, section: string) => page.getByRole("region", { name: section });
    const send = async (page: typeof alice, username: string) => {
      const tool = page.getByRole("button", { name: "Rechercher des personnes", exact: true });
      if (!await page.getByLabel("Pseudo NodeWorld").isVisible()) await tool.press("Enter");
      await expect(tool).toHaveAttribute("aria-expanded", "true");
      await page.getByLabel("Pseudo NodeWorld").fill(username);
      await Promise.all([
        page.waitForResponse(response => response.request().method() === "POST"
          && new URL(response.url()).pathname.startsWith("/amis")),
        page.getByRole("button", { name: "Envoyer la demande" }).click(),
      ]);
    };

    await test.step("CA-19.2 · deux envois simultanés donnent une seule demande reçue", async () => {
      const senderTab = await alice.context().newPage();
      try {
        await senderTab.goto(base + "/amis");
        await Promise.all([send(alice, "bob"), send(senderTab, "bob")]);
        await alice.reload();
        await bob.reload();
        await expect(awaitList(alice, "Demandes envoyées").getByRole("listitem")).toHaveCount(1);
        await expect(awaitList(bob, "Demandes d’amis").getByRole("listitem")).toHaveCount(1);
        await expect(awaitList(bob, "Demandes d’amis")).toContainText("@alice");
        expect(await db.nodeFriendsPendingFriendRequest.count({ where: { userId: people.alice.id } })).toBe(0);
      } finally {
        await senderTab.close();
      }
    });
    await alice.getByRole("button", { name: "Annuler la demande" }).click();
    await expect(alice.getByRole("status")).toHaveText("Demande annulée.");
    await bob.getByRole("button", { name: "Accepter" }).click();
    await expect(bob.getByRole("alert")).toBeVisible();
    await expect(awaitList(bob, "Mes amis")).not.toContainText("@alice");

    await test.step("CA-19.4 · l’ancien onglet ne peut pas accepter une demande refusée", async () => {
      await send(alice, "bob");
      await expect(alice.getByRole("status")).toHaveText("Demande d’amitié envoyée.");
      await bob.reload();
      const oldTab = await bob.context().newPage();
      try {
        await oldTab.goto(base + "/amis");
        await expect(oldTab.getByRole("button", { name: "Accepter", exact: true })).toBeVisible();
        await bob.getByRole("button", { name: "Refuser" }).click();
        await expect(bob.getByRole("status")).toHaveText("Demande refusée.");
        await expect(awaitList(bob, "Demandes d’amis")).toContainText("Aucune demande reçue.");

        await oldTab.getByRole("button", { name: "Accepter", exact: true }).click();
        await expect(oldTab.getByRole("alert")).toBeVisible();
        await expect(awaitList(oldTab, "Mes amis")).not.toContainText("@alice");
        await oldTab.reload();
        await expect(awaitList(oldTab, "Demandes d’amis")).toContainText("Aucune demande reçue.");
        await alice.reload();
        await expect(awaitList(alice, "Mes amis")).not.toContainText("@bob");
        await expect(awaitList(alice, "Demandes envoyées")).toContainText("Aucune demande envoyée.");
      } finally {
        await oldTab.close();
      }
    });

    await test.step("CA-07.1 · une demande acceptée quitte les demandes et rejoint Mes amis", async () => {
      await send(alice, "bob");
      await expect(alice.getByRole("status")).toHaveText("Demande d’amitié envoyée.");
      await bob.reload();
      const received = awaitList(bob, "Demandes d’amis");
      const request = received.getByRole("listitem").filter({ hasText: "@alice" });
      await expect(request.getByRole("button", { name: "Refuser", exact: true })).toBeVisible();
      await expect(awaitList(bob, "Mes amis")).not.toContainText("@alice");
      await request.getByRole("button", { name: "Accepter", exact: true }).click();
      await expect(bob.getByRole("status")).toHaveText("Vous êtes maintenant amis.");
      await expect(received).toContainText("Aucune demande reçue.");
      await expect(awaitList(bob, "Mes amis")).toContainText("@alice");
      await alice.reload();
      await expect(awaitList(alice, "Demandes envoyées")).toContainText("Aucune demande envoyée.");
      await expect(awaitList(alice, "Mes amis")).toContainText("@bob");
    });
    await bob.getByLabel("Actions pour @alice", { exact: true }).click();
    await bob.getByRole("button", { name: "Retirer cet ami" }).click();
    await expect(bob.getByRole("status")).toHaveText("Ami retiré.");
    await alice.reload();
    await send(alice, "bob");
    await expect(alice.getByRole("status")).toHaveText("Demande d’amitié envoyée.");
    await bob.reload();
    await send(bob, "alice");
    await expect(bob.getByRole("status")).toHaveText("Vous êtes maintenant amis.");
    await expect(awaitList(bob, "Mes amis")).toContainText("@alice");
    await alice.reload();
    await expect(awaitList(alice, "Mes amis")).toContainText("@bob");
    await test.step("CA-19.6 · retirer une amitié l’enlève des deux listes", async () => {
      await alice.getByLabel("Actions pour @bob", { exact: true }).click();
      await alice.getByRole("button", { name: "Retirer cet ami" }).click();
      await expect(alice.getByRole("status")).toHaveText("Ami retiré.");
      await expect(awaitList(alice, "Mes amis")).not.toContainText("@bob");
      await bob.reload();
      await expect(awaitList(bob, "Mes amis")).not.toContainText("@alice");
    });

    await send(alice, "comptebloque");
    await expect(alice.getByRole("alert")).toBeVisible();
    expect(await db.nodeFriendsPendingFriendRequest.count({ where: { userId: people.alice.id } })).toBe(0);
    await send(alice, "pseudo_inconnu");
    await expect(alice.getByRole("alert")).toBeVisible();
    expect(await db.nodeFriendsPendingFriendRequest.count({ where: { userId: people.alice.id } })).toBe(0);

    const waiting = await member("attente");
    const queueLabel = "Demandes conservées sur NodeFriends";
    const queue = awaitList(waiting, queueLabel);
    await send(waiting, "bob");
    await expect(waiting.getByRole("status")).toContainText("n’a pas encore été envoyée");
    await expect(queue).toContainText("@bob");
    await expect(awaitList(waiting, "Demandes envoyées")).toHaveCount(0);
    await waiting.reload();
    await expect(queue).toContainText("@bob");
    await send(waiting, "bob");
    await expect(waiting.getByRole("alert")).toContainText("existe déjà");
    expect(await db.nodeFriendsPendingFriendRequest.count({ where: { userId: people.attente.id } })).toBe(1);

    await send(waiting, "alice");
    await queue.getByRole("listitem").filter({ hasText: "@alice" }).getByRole("button", { name: "Annuler l’envoi" }).click();
    await expect(queue).not.toContainText("@alice");
    await bob.reload();
    await expect(awaitList(bob, "Demandes d’amis")).not.toContainText("@attente");

    const admitted = once(child, "message");
    child.send("admit");
    expect(await admitted).toEqual(["admitted"]);
    const secondTab = await waiting.context().newPage();
    await Promise.all([waiting.reload(), secondTab.goto(base + "/amis")]);
    await expect(awaitList(waiting, "Demandes envoyées")).toContainText("@bob");
    await expect(queue).toHaveCount(0);
    await bob.reload();
    await expect(awaitList(bob, "Demandes d’amis").getByText("@attente", { exact: true })).toHaveCount(1);
    const stats = once(child, "message");
    child.send("stats");
    expect(await stats).toEqual([{ acceptedWaitlistSends: 1 }]);
    expect(await db.nodeFriendsPendingFriendRequest.count({ where: { userId: people.attente.id } })).toBe(0);
    await navigation(waiting).getByRole("link", { name: "Fil d’actualité", exact: true }).click();
    await expect(waiting.getByRole("heading", { name: "Fil d’actualité" })).toBeVisible();
    await expect(navigation(waiting).getByRole("link", { name: "Fil d’actualité", exact: true })).toHaveAttribute("aria-current", "page");

    const rejected = await alice.request.post(base + "/amis", { headers: { Origin: "https://other.example" }, form: { intent: "send", username: "bob" } });
    // React Router rejette l’origin étrangère avant l’action ; sans Origin, l’action refuse elle-même.
    expect(rejected.status()).toBe(400);
    const missingOrigin = await alice.request.post(base + "/amis", { form: { intent: "send", username: "bob" } });
    expect(missingOrigin.status()).toBe(403);
    await bob.reload();
    await expect(awaitList(bob, "Demandes d’amis").getByRole("listitem")).toHaveCount(1);
    await expect(awaitList(bob, "Demandes d’amis")).not.toContainText("@alice");

    await test.step("T-04.02 · la photo importée n’apparaît que dans la bibliothèque du propriétaire", async () => {
      const photo = await sharp({ create: { width: 8, height: 6, channels: 3, background: "blue" } }).png().toBuffer();
      const privatePage = base + "/bibliotheque-medias";
      const fileName = "photo-privee.png";
      const guestDenied = await guest.request.get(privatePage, { maxRedirects: 0 });
      expect(guestDenied.status()).toBe(302);
      expect(await guestDenied.text()).not.toContain(fileName);
      await alice.goto(privatePage);
      await alice.getByLabel("Ajouter une photo").setInputFiles({ name: fileName, mimeType: "image/png", buffer: photo });
      await alice.getByRole("button", { name: "Ajouter à ma bibliothèque" }).click();
      await expect(alice.getByRole("status")).toContainText("Photo ajoutée");
      await alice.reload();
      await expect(alice.getByText(fileName, { exact: true })).toBeVisible();
      const row = await db.nodeFriendsMedia.findFirstOrThrow({ where: { ownerId: people.alice.id } });
      expect(row).toMatchObject({ kind: "PHOTO", fileName, sizeBytes: photo.byteLength, ready: true });
      const link = await alice.getByRole("link", { name: fileName, exact: true }).getAttribute("href");
      expect(link).toBe("/bibliotheque-medias/" + row.id);
      const fileUrl = base + link;
      const ownerRead = await alice.request.get(fileUrl);
      expect(ownerRead.status()).toBe(200);
      expect(ownerRead.headers()["cache-control"]).toContain("no-store");
      expect(await ownerRead.body()).toEqual(photo);
      expect((await guest.request.get(fileUrl)).status()).toBe(404);
      expect((await bob.request.get(fileUrl)).status()).toBe(404);
      expect(await alice.locator("body").innerText()).not.toContain(row.objectKey);
      const bobLibrary = await bob.goto(privatePage);
      expect(bobLibrary?.status()).toBe(200);
      expect(await bobLibrary?.text()).not.toContain(fileName);
      await expect(bob.getByText("Aucun média dans ta bibliothèque.")).toBeVisible();
      await alice.getByLabel("Ajouter une photo").setInputFiles({ name: "invalide.png", mimeType: "image/png", buffer: Buffer.from("pas une image") });
      await alice.getByRole("button", { name: "Ajouter à ma bibliothèque" }).click();
      await expect(alice.getByRole("alert")).toContainText("photo JPEG, PNG ou WebP valide");
      expect(await db.nodeFriendsMedia.count({ where: { ownerId: people.alice.id } })).toBe(1);
    });

    await test.step("T-04.02 · import MP3/AAC, vidéo et Short sans modifier le fichier", async () => {
      const audioFile = (codec: "libmp3lame" | "aac") => execFileSync("ffmpeg", ["-v", "error", "-f", "lavfi", "-i", "sine=frequency=700:duration=1",
        "-metadata", "title=Tag prive de test", "-c:a", codec, ...(codec === "aac" ? ["-movflags", "frag_keyframe+empty_moov"] : []), "-f", codec === "aac" ? "mp4" : "mp3", "pipe:1"]);
      const mp4 = (size: string) => execFileSync("ffmpeg", ["-v", "error", "-f", "lavfi", "-i", "color=c=red:size=" + size + ":rate=5",
        "-t", "1", "-metadata", "title=Video privee de test", "-threads", "1", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-movflags", "frag_keyframe+empty_moov", "-f", "mp4", "pipe:1"]);
      const mp3 = audioFile("libmp3lame");
      const m4a = audioFile("aac");
      const wide = mp4("256x144");
      const rotateClip = (input: Buffer) => {
        const folder = mkdtempSync(join(tmpdir(), "nf-fixture-rotate-"));
        try {
          const source = join(folder, "wide.mp4");
          const result = join(folder, "vertical.mp4");
          writeFileSync(source, input);
          execFileSync("ffmpeg", ["-v", "error", "-display_rotation:v:0", "90", "-i", source,
            "-c", "copy", "-movflags", "+faststart", result]);
          return readFileSync(result);
        } finally {
          rmSync(folder, { force: true, recursive: true });
        }
      };
      const tall = rotateClip(wide);
      await alice.goto(base + "/bibliotheque-medias");
      const files = [
        { kind: "musique", file: "synthese.mp3", mime: "audio/mpeg", bytes: mp3, stored: "MUSIC" },
        { kind: "musique", file: "synthese.m4a", mime: "audio/mp4", bytes: m4a, stored: "MUSIC" },
        { kind: "video", file: "plan-large.mp4", mime: "video/mp4", bytes: wide, stored: "VIDEO" },
        { kind: "short", file: "plan-vertical.mp4", mime: "video/mp4", bytes: tall, stored: "SHORT" },
      ] as const;
      for (const sample of files) {
        await alice.getByLabel("Type de média").selectOption(sample.kind);
        await alice.getByLabel("Fichier audio ou vidéo").setInputFiles({ name: sample.file, mimeType: sample.mime, buffer: sample.bytes });
        await Promise.all([
          alice.waitForResponse(response => response.request().method() === "POST"),
          alice.getByRole("button", { name: "Importer ce média" }).click(),
        ]);
        await expect(alice.getByRole("link", { name: sample.file, exact: true })).toBeVisible();
        const asset = await db.nodeFriendsMedia.findFirstOrThrow({ where: { ownerId: people.alice.id, fileName: sample.file } });
        expect(asset).toMatchObject({ kind: sample.stored, mimeType: sample.mime, sizeBytes: sample.bytes.byteLength, ready: true });
        const assetUrl = base + "/bibliotheque-medias/" + asset.id;
        const read = await alice.request.get(assetUrl);
        expect(await read.body()).toEqual(sample.bytes);
        expect(read.headers()["content-type"]).toBe(sample.mime);
        const part = await alice.request.get(assetUrl, { headers: { Range: "bytes=4-9" } });
        expect(part.status()).toBe(206);
        expect(part.headers()["content-range"]).toBe("bytes 4-9/" + sample.bytes.byteLength);
        expect(await part.body()).toEqual(sample.bytes.subarray(4, 10));
        expect((await bob.request.get(assetUrl, { headers: { Range: "bytes=4-9" } })).status()).toBe(404);
        expect((await guest.request.get(assetUrl)).status()).toBe(404);
      }

      await alice.getByLabel("Type de média").selectOption("short");
      await alice.getByLabel("Fichier audio ou vidéo").setInputFiles({ name: "large-en-short.mp4", mimeType: "video/mp4", buffer: wide });
      await alice.getByRole("button", { name: "Importer ce média" }).click();
      await expect(alice.getByRole("alert")).toContainText("vertical 9:16");
      expect(await db.nodeFriendsMedia.count({ where: { ownerId: people.alice.id, fileName: "large-en-short.mp4" } })).toBe(0);
    });

    let savedFriendsPhotoUrl = "";
    await test.step("T-04.02/T-04.03 · photos ordonnées dans un brouillon privé", async () => {
      const library = base + "/bibliotheque-medias";
      const photo = await sharp({ create: { width: 9, height: 7, channels: 3, background: "green" } }).jpeg()
        .withMetadata({ orientation: 6 }).withExifMerge({ IFD3: { GPSLatitudeRef: "N", GPSLatitude: "1/1 2/1 3/1", GPSLongitudeRef: "E", GPSLongitude: "4/1 5/1 6/1" } }).toBuffer();
      expect(await sharp(photo).metadata()).toMatchObject({ orientation: 6, width: 9, height: 7, exif: expect.any(Buffer) });
      await alice.goto(library);
      const upload = async (target: typeof alice, file: string) => {
        await target.getByLabel("Ajouter une photo").setInputFiles({ name: file, mimeType: "image/jpeg", buffer: photo });
        await Promise.all([
          target.waitForResponse(response => response.request().method() === "POST"),
          target.getByRole("button", { name: "Ajouter à ma bibliothèque" }).click(),
        ]);
        await expect(target.getByRole("link", { name: file, exact: true })).toBeVisible();
      };
      await upload(alice, "deuxieme-privee.jpg");
      await bob.goto(library);
      await upload(bob, "photo-appartenant-a-bob.jpg");
      const composePath = base + "/publications/creer";
      await alice.goto(composePath);
      await expect(alice.getByRole("button", { name: /photo-appartenant-a-bob/ })).toHaveCount(0);
      await alice.getByRole("button", { name: "Ajouter photo-privee.png", exact: true }).click();
      await alice.getByRole("button", { name: "Ajouter deuxieme-privee.jpg", exact: true }).click();
      await alice.getByRole("button", { name: "Monter deuxieme-privee.jpg", exact: true }).press("Enter");
      const ordered = alice.getByRole("list", { name: "Photos sélectionnées" });
      await expect(ordered.getByRole("listitem").first()).toContainText("deuxieme-privee.jpg");
      await expect(ordered.getByRole("listitem").nth(1)).toContainText("photo-privee.png");
      await expect(alice.getByRole("button", { name: "Publier", exact: true })).toBeEnabled();
      await alice.getByLabel("Audience").selectOption("PUBLIC");
      await alice.getByLabel("Texte de la publication").fill("Brouillon confidentiel.");
      await Promise.all([
        alice.waitForURL(/\?brouillon=[a-f0-9-]+$/),
        alice.getByRole("button", { name: "Enregistrer le brouillon" }).click(),
      ]);
      const resume = alice.url();
      const draftId = new URL(resume).searchParams.get("brouillon")!;
      await alice.reload();
      await expect(alice.getByLabel("Texte de la publication")).toHaveValue("Brouillon confidentiel.");
      await expect(alice.getByLabel("Audience")).toHaveValue("PUBLIC");
      await expect(ordered.getByRole("listitem").first()).toContainText("deuxieme-privee.jpg");
      expect((await bob.goto(resume))?.status()).toBe(404);
      await expect(bob.getByText("Brouillon confidentiel.")).toHaveCount(0);
      const guestDenied = await guest.request.get(resume, { maxRedirects: 0 });
      expect(guestDenied.status()).toBe(302);
      expect(await guestDenied.text()).not.toContain("Brouillon confidentiel.");
      expect((await guest.request.get(base + "/publications/" + draftId)).status()).toBe(404);

      const foreign = await db.nodeFriendsMedia.findFirstOrThrow({ where: { ownerId: people.bob.id } });
      const forged = await alice.request.post(composePath, {
        headers: { Origin: base }, form: { intent: "save", body: "Non autorisé", audience: "PUBLIC", mediaId: foreign.id },
      });
      expect(forged.status()).toBe(400);
      expect(await db.nodeFriendsPublicationDraft.count()).toBe(1);

      await alice.getByLabel("Audience").selectOption("FRIENDS");
      await Promise.all([
        alice.waitForURL(/\/publications\/[a-f0-9-]+$/),
        alice.getByRole("button", { name: "Publier", exact: true }).click(),
      ]);
      await expect(alice.getByRole("article")).toContainText("Brouillon confidentiel.");
      expect(await db.nodeFriendsPublicationDraft.count()).toBe(0);
      const privatePost = alice.url();
      const privateMedia = privatePost + "/media/1";
      savedFriendsPhotoUrl = privateMedia;
      const chosen = await db.nodeFriendsMedia.findFirstOrThrow({ where: { ownerId: people.alice.id, fileName: "deuxieme-privee.jpg" } });
      const photos = await db.nodeFriendsPublishedMedia.findMany({
        where: { publicationId: privatePost.split("/").at(-1) }, orderBy: { position: "asc" },
      });
      expect(photos.map(photo => photo.position)).toEqual([1, 2]);
      expect(photos[0].mediaId).toBe(chosen.id);
      expect(photos[0].objectKey).not.toBe(chosen.objectKey);
      expect((await guest.request.get(privateMedia)).status()).toBe(404);
      expect((await bob.request.get(privateMedia)).status()).toBe(404);
      await expect(alice.getByRole("img", { name: "Photo 1 de la publication" })).toBeVisible();
      await alice.getByRole("button", { name: "Photo suivante" }).press("Enter");
      await expect(alice.getByRole("img", { name: "Photo 2 de la publication" })).toHaveAttribute("src", new URL(privatePost).pathname + "/media/2");

      await alice.goto(composePath);
      await alice.getByRole("button", { name: "Ajouter deuxieme-privee.jpg", exact: true }).click();
      await alice.getByLabel("Audience").selectOption("PUBLIC");
      await Promise.all([
        alice.waitForURL(/\/publications\/[a-f0-9-]+$/),
        alice.getByRole("button", { name: "Publier", exact: true }).click(),
      ]);
      const fileUrl = alice.url() + "/media/1";
      const anonymous = await guest.request.get(fileUrl);
      expect(anonymous.status()).toBe(200);
      expect(anonymous.headers()["cache-control"]).toContain("no-store");
      expect(anonymous.headers()["location"]).toBeUndefined();
      const published = await sharp(await anonymous.body()).metadata();
      expect(published).toMatchObject({ width: 7, height: 9 });
      expect(published.orientation).toBeUndefined();
      expect(published.exif).toBeUndefined();
      const original = await alice.request.get(base + "/bibliotheque-medias/" + chosen.id);
      expect(await original.body()).toEqual(photo);
      expect((await waiting.request.get(fileUrl)).status()).toBe(404);
      expect((await bob.request.get(base + "/bibliotheque-medias/" + chosen.id)).status()).toBe(404);
      expect((await guest.request.get(alice.url() + "/media/2")).status()).toBe(404);
    });

    async function advancePublicationWindow() {
      // Les étapes média et texte sont des parcours distincts. Simule l’expiration dans la base jetable
      // sans changer les dates des publications ni désactiver la limite.
      await db.nodeFriendsActionUsage.updateMany({
        where: { userId: people.alice.id, kind: "publication" },
        data: { occurredAt: new Date(Date.now() - 601_000) },
      });
    }

    await test.step("T-04.02 · publier un mixte et un Short distinct, servir les copies sans tags", async () => {
      await advancePublicationWindow();
      const composePath = base + "/publications/creer";
      await alice.goto(composePath);
      await alice.getByRole("button", { name: "Ajouter synthese.mp3", exact: true }).click();
      await expect(alice.getByRole("button", { name: "Ajouter synthese.m4a", exact: true })).toBeDisabled();
      await alice.getByRole("button", { name: "Ajouter photo-privee.png", exact: true }).click();
      await alice.getByRole("button", { name: "Ajouter plan-large.mp4", exact: true }).click();
      await expect(alice.getByRole("button", { name: "Ajouter plan-vertical.mp4", exact: true })).toBeDisabled();
      await alice.getByLabel("Texte de la publication").fill("Publication mixte.");
      await alice.getByLabel("Audience").selectOption("PUBLIC");
      await Promise.all([
        alice.waitForURL(/\/publications\/[a-f0-9-]+$/),
        alice.getByRole("button", { name: "Publier", exact: true }).click(),
      ]);
      const postUrl = alice.url();
      const mixed = await db.nodeFriendsPublishedMedia.findMany({
        where: { publicationId: postUrl.split("/").at(-1) }, orderBy: { position: "asc" },
      });
      expect(mixed.map(item => item.kind)).toEqual(["MUSIC", "PHOTO", "VIDEO"]);
      const anonymous = await guest.newPage();
      await anonymous.goto(postUrl);
      const carousel = anonymous.getByRole("region", { name: "Médias de la publication" });
      await expect(carousel.locator("audio")).toBeVisible();
      await carousel.getByRole("button", { name: "Média suivant" }).click();
      await expect(carousel.locator("img")).toBeVisible();
      await carousel.getByRole("button", { name: "Média suivant" }).click();
      await expect(carousel.locator("video")).toBeVisible();

      await test.step("T-05.02 · même carrousel mixte sur PC et mobile, dans les deux sens", async () => {
        for (const viewport of [{ width: 1440, height: 900 }, { width: 393, height: 852 }]) {
          const detail = await alice.context().newPage();
          try {
            await detail.setViewportSize(viewport);
            await detail.goto(postUrl);
            const article = detail.getByRole("article");
            await expect(article.locator(".post-author")).toHaveText("alice");
            await expect(article.locator(".post-audience")).toHaveText("Public");
            await expect(article.getByText("Publication mixte.", { exact: true })).toBeVisible();
            const region = article.getByRole("region", { name: "Médias de la publication" });
            const previous = region.getByRole("button", { name: "Média précédent" });
            const next = region.getByRole("button", { name: "Média suivant" });
            const shown = async (position: number, tag: string) => {
              await expect(region.getByRole("status")).toHaveText(position + "/3");
              await expect(region.locator("audio, img, video")).toHaveCount(1);
              await expect(region.locator(tag)).toHaveAttribute("src", new URL(postUrl).pathname + "/media/" + position);
            };
            await shown(1, "audio");
            await expect(previous).toBeDisabled();
            await next.press("Enter");
            await shown(2, "img");
            await next.press("Enter");
            await shown(3, "video");
            await expect(next).toBeDisabled();
            await previous.press("Enter");
            await shown(2, "img");
            await previous.press("Enter");
            await shown(1, "audio");
          } finally {
            await detail.close();
          }
        }
      });

      for (const [position, fileName, tag, codec] of [
        [1, "synthese.mp3", "Tag prive de test", "mp3"],
        [3, "plan-large.mp4", "Video privee de test", "h264"],
      ] as const) {
        const original = await db.nodeFriendsMedia.findFirstOrThrow({ where: { ownerId: people.alice.id, fileName } });
        const bytes = await (await alice.request.get(base + "/bibliotheque-medias/" + original.id)).body();
        expect(bytes.includes(tag)).toBe(true);
        const copy = await (await guest.request.get(postUrl + "/media/" + position)).body();
        expect(copy.includes(tag)).toBe(false);
        const probe = (input: Buffer) => execFileSync("ffprobe", ["-v", "error", "-show_entries", "stream=codec_name", "-of", "csv=p=0", "-i", "pipe:0"], { input }).toString().trim();
        expect(probe(copy)).toBe(codec);
        const hash = (input: Buffer) => execFileSync("ffmpeg", ["-v", "error", "-i", "pipe:0", "-map", "0:0", "-c", "copy", "-f", "streamhash", "pipe:1"], { input }).toString().trim();
        expect(hash(copy)).toBe(hash(bytes));
        const partial = await guest.request.get(postUrl + "/media/" + position, { headers: { Range: "bytes=0-4" } });
        expect(partial.status()).toBe(206);
        expect(await partial.body()).toEqual(copy.subarray(0, 5));
        const denied = await waiting.request.get(postUrl + "/media/" + position, { headers: { Range: "bytes=0-4" } });
        expect(denied.status()).toBe(404);
        expect((await denied.body()).byteLength).toBe(0);
      }

      await alice.goto(composePath);
      await alice.getByRole("button", { name: "Ajouter plan-large.mp4", exact: true }).click();
      await alice.getByLabel("Texte de la publication").fill("Vidéo classique pour la Galerie.");
      await Promise.all([
        alice.waitForURL(/\/publications\/[a-f0-9-]+$/),
        alice.getByRole("button", { name: "Publier", exact: true }).click(),
      ]);

      await alice.goto(composePath);
      await alice.getByRole("button", { name: "Ajouter plan-vertical.mp4", exact: true }).click();
      await expect(alice.getByRole("button", { name: "Ajouter photo-privee.png", exact: true })).toBeDisabled();
      await Promise.all([
        alice.waitForURL(/\/publications\/[a-f0-9-]+$/),
        alice.getByRole("button", { name: "Publier", exact: true }).click(),
      ]);
      await expect(alice.getByLabel("Short 1 de la publication")).toBeVisible();
      const shortPost = await db.nodeFriendsPublishedMedia.findMany({ where: { publicationId: alice.url().split("/").at(-1) } });
      expect(shortPost.map(item => item.kind)).toEqual(["SHORT"]);
      const shortCopy = await (await alice.request.get(alice.url() + "/media/1")).body();
      const shortRotation = execFileSync("ffprobe", ["-v", "error", "-show_entries", "stream_side_data=rotation",
        "-of", "csv=p=0", "-i", "pipe:0"], { input: shortCopy }).toString().trim();
      expect(shortRotation).toBe("90");
      await alice.goto(composePath);
      await alice.getByRole("button", { name: "Ajouter plan-vertical.mp4", exact: true }).click();
      await alice.getByLabel("Texte de la publication").fill("Deuxième Short pour le lecteur.");
      await Promise.all([
        alice.waitForURL(/\/publications\/[a-f0-9-]+$/),
        alice.getByRole("button", { name: "Publier", exact: true }).click(),
      ]);
    });

    await test.step("T-20/T-04 · texte persistant et audiences sur les vrais liens", async () => {
      await advancePublicationWindow();
      const guestPage = await guest.newPage();
      const forbiddenCompose = await guest.request.get(base + "/publications/creer", { maxRedirects: 0 });
      expect(forbiddenCompose.status()).toBe(302);

      const compose = async (browserPage: typeof alice, body: string, audience?: "PUBLIC") => {
        await browserPage.goto(base + "/fil");
        await browserPage.getByRole("link", { name: "Créer une publication" }).click();
        await expect(browserPage.getByLabel("Audience")).toHaveValue("FRIENDS");
        if (audience) await browserPage.getByLabel("Audience").selectOption(audience);
        await browserPage.getByLabel("Texte de la publication").fill(body);
        await Promise.all([
          browserPage.waitForURL(/\/publications\/[a-f0-9-]+$/),
          browserPage.getByRole("button", { name: "Publier", exact: true }).click(),
        ]);
        await expect(browserPage.getByRole("article")).toContainText(body);
        return new URL(browserPage.url());
      };

      const friendsBody = "Texte réservé aux amis, pas à une demande en attente.";
      const friendsUrl = await compose(alice, friendsBody);
      await expect(alice.getByRole("article")).toContainText("Amis");
      const guestDenied = await guestPage.goto(friendsUrl.href);
      expect(guestDenied?.status()).toBe(404);
      expect(await guestDenied?.text()).not.toContain(friendsBody);
      await expect(guestPage.getByText(friendsBody)).toHaveCount(0);
      await expect(guestPage.getByRole("link", { name: "Connexion", exact: true }))
        .toHaveAttribute("href", "/auth/start?next=" + encodeURIComponent(friendsUrl.pathname));
      expect((await bob.goto(friendsUrl.href))?.status()).toBe(404);
      await expect(bob.getByText(friendsBody)).toHaveCount(0);

      await alice.goto(base + "/amis");
      await send(alice, "bob");
      await expect(awaitList(alice, "Demandes envoyées")).toContainText("@bob");
      expect((await bob.goto(friendsUrl.href))?.status()).toBe(404);
      await expect(bob.getByText(friendsBody)).toHaveCount(0);
      await test.step("CA-20.4 · aucun aperçu ni média Amis pour une demande en attente", async () => {
        const protectedDetail = savedFriendsPhotoUrl.replace(/\/media\/1$/, "");
        for (const browserPage of [guestPage, bob]) {
          const denied = await browserPage.request.get(protectedDetail);
          expect(denied.status()).toBe(404);
          expect(denied.headers()["cache-control"]).toContain("no-store");
          expect(await denied.text()).not.toContain("Brouillon confidentiel.");
          const media = await browserPage.request.get(savedFriendsPhotoUrl);
          expect(media.status()).toBe(404);
          expect((await media.body()).byteLength).toBe(0);
        }
        await bob.goto(base + "/fil");
        await expect(bob.getByText("Brouillon confidentiel.", { exact: true })).toHaveCount(0);
        await bob.goto(base + "/fil?mode=galerie");
        await expect(bob.getByRole("link", { name: /Brouillon confidentiel/ })).toHaveCount(0);
      });
      await bob.goto(base + "/amis");
      await awaitList(bob, "Demandes d’amis").getByRole("listitem").filter({ hasText: "@alice" }).getByRole("button", { name: "Accepter" }).click();
      await expect(awaitList(bob, "Mes amis")).toContainText("@alice");
      expect((await bob.goto(friendsUrl.href))?.status()).toBe(200);
      await expect(bob.getByRole("article")).toContainText(friendsBody);

      const publicBody = "Une vraie publication publique, sans photo.";
      const publicUrl = await compose(alice, publicBody, "PUBLIC");
      const publicResponse = await guestPage.goto(publicUrl.href);
      expect(publicResponse?.status()).toBe(200);
      expect(publicResponse?.headers()["cache-control"]).toContain("no-store");
      await expect(guestPage.getByRole("article")).toContainText("Membre NodeFriends");
      await expect(guestPage.getByRole("article")).toContainText(publicBody);
      await expect(guestPage.getByRole("article").locator("img")).toHaveCount(0);
      await expect(guestPage.getByRole("link", { name: "Retour à l’accueil", exact: true })).toHaveAttribute("href", "/");
      await expect(guestPage.getByRole("button", { name: "Réagir", exact: true })).toHaveCount(0);
      await expect(guestPage.getByRole("button", { name: "Enregistrer", exact: true })).toHaveCount(0);
      const blocked = await waiting.goto(publicUrl.href);
      expect(blocked?.status()).toBe(404);
      expect(await blocked?.text()).not.toContain(publicBody);
      await expect(waiting.getByText(publicBody)).toHaveCount(0);
      const reverse = await compose(waiting, "Autre publication publique.", "PUBLIC");
      expect((await alice.goto(reverse.href))?.status()).toBe(404);
      expect((await bob.goto(reverse.href))?.status()).toBe(200);

      await test.step("T-03.01 · le fil Classique suit les relations et le temps", async () => {
        await bob.goto(base + "/fil");
        const posts = bob.getByRole("article");
        await expect(posts.first()).toContainText(publicBody);
        await expect(posts.nth(1)).toContainText(friendsBody);
        expect((await bob.request.get(savedFriendsPhotoUrl)).status()).toBe(200);
        const photoPost = posts.filter({ hasText: "Brouillon confidentiel." });
        await expect(photoPost.getByRole("img", { name: "Photo 1 de la publication" })).toBeVisible();
        await photoPost.getByRole("button", { name: "Photo suivante" }).press("Enter");
        await expect(photoPost.getByRole("img", { name: "Photo 2 de la publication" })).toBeVisible();
        await expect(posts.first().locator("img")).toHaveCount(0);
        await expect(bob.getByText("Autre publication publique.", { exact: true })).toHaveCount(0);
        const modes = bob.getByRole("navigation", { name: "Modes du fil" });
        await expect(modes.getByRole("link")).toHaveText(["Classique", "Galerie", "Shorts"]);
        await expect(modes.getByRole("link", { name: "Classique" })).toHaveAttribute("aria-current", "page");
        await modes.getByRole("link", { name: "Galerie" }).click();
        const desktopGallery = bob.getByRole("region", { name: "Galerie" });
        await expect(desktopGallery).toBeVisible();
        await expect(posts).toHaveCount(0);
        await expect(modes.getByRole("link", { name: "Galerie" })).toHaveAttribute("aria-current", "page");
        const tiles = desktopGallery.getByRole("listitem");
        await expect(tiles).toHaveCount(4);
        await expect(tiles.nth(0).locator("video")).toHaveAttribute("src", /\/media\/1$/);
        await expect(tiles.nth(0).locator("video")).not.toHaveAttribute("autoplay", "");
        await expect(tiles.nth(1).getByRole("link")).toHaveAccessibleName(/Musique.*Publication mixte/);
        await expect(tiles.nth(1).locator("img, audio, video")).toHaveCount(0);
        await expect(tiles.nth(2).locator("img")).toHaveCount(1); // La photo publique créée pendant la recette de copie.
        const firstPhoto = new URL(savedFriendsPhotoUrl);
        await expect(tiles.nth(3).locator("img")).toHaveAttribute("src", firstPhoto.pathname);
        await expect(tiles.nth(3).locator("img")).toHaveCount(1);
        await expect(desktopGallery.locator("ul")).toHaveCSS("grid-template-columns", /^(\d+(?:\.\d+)?px ){3}\d+(?:\.\d+)?px$/);
        await expect(bob.locator(".member-bottom")).toBeHidden();
        await tiles.nth(3).getByRole("link").press("Enter");
        const photoPostPath = firstPhoto.pathname.replace(/\/media\/1$/, "");
        await expect(bob).toHaveURL(base + photoPostPath);
        await expect(bob.getByRole("article")).toContainText("Brouillon confidentiel.");
        const backToGallery = bob.getByRole("link", { name: "Retour à la Galerie" });
        await expect(backToGallery).toHaveAttribute("href", "/fil?mode=galerie");
        await bob.reload();
        await expect(backToGallery).toBeVisible();

        const shared = await bob.context().newPage();
        try {
          await shared.goto(base + photoPostPath);
          await expect(shared.getByRole("article")).toContainText("Brouillon confidentiel.");
          await expect(shared.getByRole("link", { name: "Retour au fil" })).toBeVisible();
          await expect(shared.getByRole("link", { name: "Retour à la Galerie" })).toHaveCount(0);
          await shared.goto(base + photoPostPath + "?depuis=galerie");
          await expect(shared.getByRole("link", { name: "Retour au fil" })).toBeVisible();
          await expect(shared.getByRole("link", { name: "Retour à la Galerie" })).toHaveCount(0);
        } finally {
          await shared.close();
        }
        await backToGallery.click();
        await expect(tiles).toHaveCount(4);

        await alice.goto(base + "/fil?mode=galerie");
        const mobileGallery = alice.getByRole("region", { name: "Galerie" });
        await expect(mobileGallery.getByRole("listitem")).toHaveCount(4);
        await expect(mobileGallery.locator("ul")).toHaveCSS("grid-template-columns", /^(\d+(?:\.\d+)?px ){2}\d+(?:\.\d+)?px$/);
        await expect(alice.locator(".member-bottom")).toBeVisible();
        await test.step("T-05.03 · les commandes du détail ne changent pas le retour à la Galerie sur mobile", async () => {
          await mobileGallery.getByRole("link", { name: /Brouillon confidentiel/ }).click();
          const post = alice.getByRole("article");
          await expect(post.getByRole("button", { name: "Réagir", exact: true })).toBeVisible();
          await expect(post.getByRole("button", { name: "Enregistrer", exact: true })).toBeVisible();
          await expect(post.getByLabel("Partager", { exact: true })).toBeVisible();
          await post.getByLabel("Gérer la publication").click();
          await expect(post.getByRole("link", { name: "Modifier la publication", exact: true })).toBeVisible();
          const back = alice.getByRole("link", { name: "Retour à la Galerie", exact: true });
          await expect(back).toHaveAttribute("href", "/fil?mode=galerie");
          await back.click();
          await expect(alice).toHaveURL(base + "/fil?mode=galerie");
          await expect(mobileGallery.getByRole("link", { name: /Brouillon confidentiel/ })).toBeVisible();
        });
        await modes.getByRole("link", { name: "Shorts" }).click();
        await expect(bob.getByRole("heading", { name: "Shorts" })).toBeVisible();
        await expect(bob.getByRole("navigation", { name: "Navigation principale" })).toHaveCount(0);
        await bob.getByRole("button", { name: "Retour au fil" }).click();
        await expect(bob).toHaveURL(base + "/fil?mode=galerie");
        await expect(tiles).toHaveCount(4);

        await alice.goto(base + "/fil");
        await expect(alice.getByRole("navigation", { name: "Modes du fil" }).getByRole("link")).toHaveText(["Classique", "Galerie", "Shorts"]);
        await expect(alice.getByRole("article").first()).toContainText(publicBody);
        await alice.getByRole("navigation", { name: "Modes du fil" }).getByRole("link", { name: "Shorts" }).click();
        await expect(alice.locator(".member-bottom")).toHaveCount(0);
      });

      let firstShortMedia = "";
      await test.step("T-36.02/T-36.03 · lecture verticale, son bloqué et préférence de compte", async () => {
        await bob.addInitScript(() => {
          Object.defineProperty(HTMLMediaElement.prototype, "play", { configurable: true, value: function (this: HTMLVideoElement) {
            if (!this.closest(".feed-shorts")) return Promise.resolve();
            this.dataset.attempts = (this.dataset.attempts ?? "") + (this.muted ? "muet;" : "son;");
            if (!this.muted && this.dataset.allowSound !== "true") return Promise.reject(new DOMException("Refus simulé", "NotAllowedError"));
            this.dataset.playing = "true";
            return Promise.resolve();
          } });
          Object.defineProperty(HTMLMediaElement.prototype, "pause", { configurable: true, value: function (this: HTMLVideoElement) {
            if (this.closest(".feed-shorts")) this.dataset.playing = "false";
          } });
        });
        await bob.goto(base + "/fil?mode=shorts");
        const reader = bob.getByRole("region", { name: "Lecteur vertical des Shorts" });
        await expect(reader.getByRole("article")).toHaveCount(1);
        await expect(reader.locator("article")).toHaveCount(2);
        await expect(reader.getByLabel("Deuxième Short pour le lecteur.")).toHaveAttribute("data-attempts", "son;muet;");
        await expect(reader.locator(".shorts-notice").getByRole("status")).toContainText("Le navigateur bloque la lecture automatique avec le son");
        const shortActions = reader.getByRole("group", { name: "Actions du Short" });
        await expect(shortActions.getByRole("link", { name: "Commentaires du Short" })).toHaveAttribute("href", /#commentaires$/);
        await expect(shortActions.getByRole("button", { name: "Réagir", exact: true })).toBeVisible();
        const first = reader.locator("video").nth(0);
        const second = reader.locator("video").nth(1);
        firstShortMedia = base + (await first.getAttribute("src"));
        const allowed = await bob.request.get(firstShortMedia, { headers: { Range: "bytes=0-4" } });
        expect(allowed.status()).toBe(206);

        await reader.press("ArrowDown");
        await expect(first).toHaveAttribute("data-playing", "false");
        await expect(second).toHaveAttribute("data-attempts", "son;muet;");
        await expect(reader.locator('video[data-playing="true"]')).toHaveCount(1);
        await second.evaluate(node => { node.dataset.allowSound = "true"; });
        await bob.getByRole("button", { name: "Lire avec le son" }).click();
        await expect(second).toHaveAttribute("data-attempts", "son;muet;son;");
        await expect(reader.locator(".shorts-notice")).toHaveCount(0);

        await bob.getByRole("button", { name: "Fermer Shorts" }).click();
        await expect(bob).toHaveURL(base + "/fil");
        await bob.evaluate(() => window.scrollTo(0, 250));
        const position = await bob.evaluate(() => window.scrollY);
        expect(position).toBeGreaterThan(0);
        await bob.getByRole("link", { name: "Shorts", exact: true }).evaluate(link => (link as HTMLAnchorElement).click());
        await expect(reader).toBeVisible();
        await bob.getByRole("button", { name: "Fermer Shorts" }).click();
        await expect(bob).toHaveURL(base + "/fil");
        await expect.poll(() => bob.evaluate(() => window.scrollY)).toBe(position);
        if (await bob.locator(".member-bottom").isVisible()) await bob.getByLabel("Actions", { exact: true }).click();
        await bob.getByRole("link", { name: "Paramètres" }).click();
        const preference = bob.getByLabel("Lecture automatique des Shorts");
        await expect(preference).toHaveValue("on");
        await preference.selectOption("off");
        await bob.getByRole("button", { name: "Enregistrer" }).click();
        await expect(bob.getByRole("status")).toHaveText("Préférence enregistrée.");
        await bob.reload();
        await expect(preference).toHaveValue("off");
        await bob.goto(base + "/fil?mode=shorts");
        await expect(reader.locator("video[data-attempts]")).toHaveCount(0);
        await expect(reader.locator("video[controls]")).toHaveCount(1);
        await expect(reader.locator(".shorts-notice")).toHaveCount(0);

        await alice.goto(base + "/parametres/compte");
        await expect(alice.getByLabel("Lecture automatique des Shorts")).toHaveValue("on");
        await alice.goto(base + "/fil?mode=shorts");
        const mobileReader = alice.getByRole("region", { name: "Lecteur vertical des Shorts" });
        await expect(mobileReader).toBeVisible();
        await expect(mobileReader.getByRole("article").filter({ hasText: "Deuxième Short pour le lecteur." })).toBeVisible();
        await expect(alice.locator(".member-bottom")).toHaveCount(0);
        await expect(alice.getByRole("navigation", { name: "Modes du fil" })).toHaveCount(0);
        const nextOnMobile = alice.getByRole("button", { name: "Short suivant", exact: true });
        await nextOnMobile.tap();
        await expect(nextOnMobile).toBeDisabled();
        await expect(mobileReader.getByRole("article").filter({ hasText: "Deuxième Short pour le lecteur." })).toHaveCount(0);
        await expect(mobileReader.getByRole("article")).toHaveCount(1);
        await expect.poll(() => mobileReader.evaluate(element => element.scrollTop)).toBeGreaterThan(0);
      });

      await test.step("T-06.01 · prévisualiser, choisir, remplacer et retirer une réaction", async () => {
        await bob.goto(base + "/fil");
        const post = bob.getByRole("article").filter({ hasText: friendsBody });
        const trigger = post.getByRole("button", { name: "Réagir", exact: true });
        const summary = post.getByRole("status");
        const panel = post.getByRole("group", { name: "Choisir une réaction" });
        await expect(summary).toHaveText("0 réactions");
        await trigger.press("Enter");
        const love = panel.getByRole("button", { name: "J’adore", exact: true });
        await expect(love).toBeFocused();
        await love.hover();
        await expect(love).toHaveAttribute("aria-pressed", "false");
        await expect(summary).toHaveText("0 réactions");
        await love.press("Escape");
        await expect(panel).toHaveCount(0);
        await expect(trigger).toBeFocused();
        const publicationId = friendsUrl.pathname.split("/").at(-1)!;
        const endpoint = friendsUrl.href + "/reaction";
        expect(await db.nodeFriendsPublicationReaction.count({ where: { publicationId } })).toBe(0);
        await trigger.click();
        await expect(panel.getByRole("button")).toHaveCount(6);
        await love.click();
        await expect(summary).toHaveText("1 réaction");
        await expect(post.getByRole("button", { name: "Réagir · J’adore" })).toBeVisible();

        await bob.goto(friendsUrl.href);
        const detail = bob.getByRole("article", { name: "Publication" });
        await detail.getByRole("button", { name: "Réagir · J’adore" }).click();
        const detailPanel = detail.getByRole("group", { name: "Choisir une réaction" });
        await expect(detailPanel.getByRole("button", { name: "J’adore" })).toHaveAttribute("aria-pressed", "true");
        await detailPanel.getByRole("button", { name: "Waouh" }).click();
        await expect(detail.getByRole("status")).toHaveText("1 réaction");
        await expect(detail.getByRole("button", { name: "Réagir · Waouh" })).toBeVisible();
        const sendReaction = (reaction: string) => bob.request.post(endpoint, { headers: { Origin: base }, form: { reaction } });
        const repeated = await Promise.all([sendReaction("WOW"), sendReaction("WOW")]);
        expect(repeated.every(response => response.ok())).toBe(true);
        expect((await sendReaction("INVALID")).status()).toBe(400);
        const anonymous = await guest.request.post(publicUrl.href + "/reaction", { headers: { Origin: base }, form: { reaction: "LIKE" } });
        expect(anonymous.status()).toBe(401);

        await alice.goto(friendsUrl.href);
        await expect(alice.getByRole("article").getByRole("status")).toHaveText("1 réaction");
        await alice.getByRole("button", { name: "Réagir", exact: true }).tap();
        await expect(alice.getByRole("group", { name: "Choisir une réaction" }).getByRole("button")).toHaveCount(6);
        await alice.getByRole("button", { name: "J’aime", exact: true }).tap();
        await expect(alice.getByRole("article").getByRole("status")).toHaveText("2 réactions");

        await bob.reload();
        await detail.getByRole("button", { name: "Réagir · Waouh" }).click();
        await detail.getByRole("button", { name: "Retirer ma réaction" }).click();
        await expect(detail.getByRole("status")).toHaveText("1 réaction");
        expect(await db.nodeFriendsPublicationReaction.findMany({ where: { publicationId }, select: { userId: true, kind: true } }))
          .toEqual([{ userId: people.alice.id, kind: "LIKE" }]);
      });

      await test.step("T-06.02 · réglage de l’auteur, envoi autorisé et lecture après fermeture", async () => {
        const changePolicy = async (browserPage: typeof alice, url: string, value: string) => {
          await browserPage.goto(url);
          await browserPage.getByText("Qui peut commenter ?", { exact: false }).click();
          const policy = browserPage.getByLabel("Autoriser les nouveaux commentaires");
          await policy.selectOption(value);
          await browserPage.getByRole("button", { name: "Enregistrer le réglage" }).click();
          await expect(browserPage.getByRole("status").filter({ hasText: "Réglage enregistré." })).toBeVisible();
        };
        const send = (page: typeof bob, url: string, form: Record<string, string>) =>
          page.request.post(url + "/commentaires", { headers: { Origin: base }, form });
        const commentBox = (page: typeof bob) => page.getByLabel("Écrire un commentaire");
        await bob.goto(friendsUrl.href);
        await expect(commentBox(bob)).toHaveCount(0);
        await expect(bob.getByText("Qui peut commenter ?", { exact: false })).toHaveCount(0);
        expect((await send(bob, friendsUrl.href, { intent: "comment", body: "Non autorisé avant activation" })).status()).toBe(403);
        expect((await send(bob, friendsUrl.href, { intent: "policy", policy: "MEMBERS" })).status()).toBe(403);
        await changePolicy(alice, friendsUrl.href, "FRIENDS");
        await bob.reload();
        await commentBox(bob).fill("Commentaire réservé aux amis.");
        const commentsRegion = bob.getByRole("region", { name: "Commentaires", exact: true });
        await expect(commentsRegion.locator("li")).toHaveCount(0);
        await bob.getByRole("button", { name: "Publier le commentaire" }).click();
        await expect(commentsRegion.locator("li")).toHaveText(/Commentaire réservé aux amis/);
        await expect(commentBox(bob)).toHaveValue("");
        expect((await guest.request.get(friendsUrl.href)).status()).toBe(404);

        await changePolicy(waiting, reverse.href, "FRIENDS");
        await bob.goto(reverse.href);
        await expect(commentBox(bob)).toHaveCount(0);
        expect((await send(bob, reverse.href, { intent: "comment", body: "Non-ami refusé" })).status()).toBe(403);
        await changePolicy(waiting, reverse.href, "MEMBERS");
        await bob.reload();
        await commentBox(bob).fill("Commentaire visible publiquement.");
        await bob.getByRole("button", { name: "Publier le commentaire" }).click();
        await expect(commentsRegion.locator("li")).toHaveText(/Commentaire visible publiquement/);
        await expect(commentsRegion.locator("li")).toHaveCount(1);

        await commentBox(bob).fill("Texte gardé quand le réglage change.");
        await changePolicy(waiting, reverse.href, "CLOSED");
        await bob.getByRole("button", { name: "Publier le commentaire" }).click();
        await expect(commentsRegion.getByRole("alert")).toContainText("Tu ne peux plus commenter");
        await expect(commentBox(bob)).toHaveValue("Texte gardé quand le réglage change.");
        await expect(commentsRegion.locator("li")).toHaveCount(1);
        await bob.reload();
        await expect(commentBox(bob)).toHaveCount(0);
        await expect(commentsRegion.locator("li")).toHaveText(/Commentaire visible publiquement/);

        const like = commentsRegion.getByRole("button", { name: "J’aime", exact: true });
        await expect(like).toHaveAttribute("aria-pressed", "false");
        await like.click();
        await expect(like).toHaveAttribute("aria-pressed", "true");
        const likedComment = await db.nodeFriendsPublicationComment.findFirstOrThrow({ where: { body: "Commentaire visible publiquement." } });
        const sameLike = () => send(bob, reverse.href, { intent: "like", choice: "like", commentId: likedComment.id });
        expect((await Promise.all([sameLike(), sameLike()])).every(r => r.ok())).toBe(true);
        expect(await db.nodeFriendsPublicationCommentLike.count({ where: { commentId: likedComment.id } })).toBe(1);
        await bob.reload();
        await expect(like).toHaveAttribute("aria-pressed", "true");
        await like.click();
        await expect(like).toHaveAttribute("aria-pressed", "false");
        expect(await db.nodeFriendsPublicationCommentLike.count({ where: { commentId: likedComment.id } })).toBe(0);

        await guestPage.goto(reverse.href);
        await expect(guestPage.getByRole("button", { name: "J’aime", exact: true })).toHaveCount(0);
        expect((await guest.request.post(reverse.href + "/commentaires", {
          headers: { Origin: base }, form: { intent: "like", choice: "like", commentId: likedComment.id },
        })).status()).toBe(401);
        await expect(guestPage.getByRole("region", { name: "Commentaires", exact: true })).toContainText("Commentaire visible publiquement.");
        await expect(commentBox(guestPage)).toHaveCount(0);
        await expect(guestPage.getByText("Membre NodeFriends", { exact: true })).toHaveCount(2);
        expect((await guest.request.post(reverse.href + "/commentaires", {
          headers: { Origin: base }, form: { intent: "comment", body: "Invité refusé" },
        })).status()).toBe(401);
      });

      await test.step("T-06.02 · réponse à un seul niveau, édition et suppression sans perdre le fil", async () => {
        const endpoint = reverse.href + "/commentaires";
        const request = (page: typeof bob, form: Record<string, string>) =>
          page.request.post(endpoint, { headers: { Origin: base }, form });
        expect((await request(waiting, { intent: "policy", policy: "MEMBERS" })).ok()).toBe(true);
        await waiting.goto(reverse.href);
        const initial = "Commentaire visible publiquement.";
        const edited = "Commentaire modifié par son auteur.";
        const reply = "Réponse conservée après retrait.";
        const original = await db.nodeFriendsPublicationComment.findFirstOrThrow({ where: { body: initial } });
        const ownButtons = (page: typeof bob) => page.locator("#commentaire-" + original.id);

        await ownButtons(waiting).getByRole("button", { name: "Répondre" }).click();
        await waiting.getByLabel("Écrire une réponse").fill(reply);
        await waiting.getByRole("button", { name: "Publier la réponse" }).click();
        const replyList = ownButtons(waiting).getByRole("list", { name: "Réponses" });
        await expect(replyList).toContainText(reply);
        await expect(replyList.getByRole("button", { name: "Répondre" })).toHaveCount(0);
        const child = await db.nodeFriendsPublicationComment.findFirstOrThrow({ where: { parentId: original.id } });
        const likeReply = replyList.getByRole("button", { name: "J’aime", exact: true });
        await likeReply.click();
        await expect(likeReply).toHaveAttribute("aria-pressed", "true");
        expect((await request(waiting, { intent: "like", choice: "like", commentId: original.id })).ok()).toBe(true);
        expect((await request(waiting, { intent: "comment", parentId: child.id, body: "Imbrication refusée" })).status()).toBe(404);
        expect((await request(waiting, { intent: "edit", commentId: original.id, body: "Modification refusée" })).status()).toBe(404);
        expect((await request(waiting, { intent: "delete", commentId: original.id })).status()).toBe(404);

        await bob.goto(reverse.href);
        await ownButtons(bob).getByRole("button", { name: "Modifier", exact: true }).click();
        await bob.getByLabel("Modifier le texte du commentaire").fill(edited);
        await bob.getByRole("button", { name: "Enregistrer la modification" }).click();
        await expect(ownButtons(bob)).toContainText(edited);
        await expect(ownButtons(bob)).toContainText("Modifié");
        await expect(ownButtons(bob)).toContainText(reply);
        await ownButtons(bob).getByRole("button", { name: "Supprimer", exact: true }).click();
        await bob.getByRole("button", { name: "Confirmer la suppression" }).click();
        await expect(ownButtons(bob)).toContainText("Commentaire supprimé");
        await expect(ownButtons(bob)).not.toContainText(edited);
        await expect(ownButtons(bob)).toContainText(reply);
        const tombstone = await db.nodeFriendsPublicationComment.findUniqueOrThrow({ where: { id: original.id } });
        expect(tombstone.body).toBe("");
        expect(tombstone.deletedAt).not.toBeNull();
        expect(await db.nodeFriendsPublicationCommentLike.count({ where: { commentId: original.id } })).toBe(0);
        expect(await db.nodeFriendsPublicationCommentLike.count({ where: { commentId: child.id } })).toBe(1);
        expect((await request(bob, { intent: "like", choice: "like", commentId: original.id })).status()).toBe(404);

        await guestPage.goto("about:blank"); // Force l’ouverture réelle du lien, pas un fragment du DOM déjà chargé.
        await guestPage.goto(reverse.href + "#commentaire-" + original.id);
        await expect(guestPage).toHaveURL(reverse.href + "#commentaire-" + original.id);
        await expect(ownButtons(guestPage)).toContainText("Commentaire supprimé");
        await expect(ownButtons(guestPage)).toContainText(reply);
        await expect(guestPage.getByText(edited, { exact: true })).toHaveCount(0);
        expect((await request(bob, { intent: "comment", parentId: original.id, body: "Réponse à un commentaire retiré" })).status()).toBe(404);

        await waiting.reload();
        const ownReply = waiting.locator("#commentaire-" + child.id);
        await ownReply.getByRole("button", { name: "Supprimer", exact: true }).click();
        await ownReply.getByRole("button", { name: "Confirmer la suppression" }).click();
        await expect(ownButtons(waiting)).toHaveCount(0);
        expect(await db.nodeFriendsPublicationComment.findUnique({ where: { id: original.id } })).toBeNull();
      });

      await test.step("T-25.02 · partager un lien et repartager sans élargir l’accès", async () => {
        await bob.addInitScript(() => {
          Object.defineProperty(navigator, "clipboard", { configurable: true, value: {
            writeText: async (value: string) => { document.documentElement.dataset.copiedUrl = value; },
          } });
          Object.defineProperty(navigator, "canShare", { configurable: true, value: () => true });
          Object.defineProperty(navigator, "share", { configurable: true, value: async (value: { url: string }) => {
            document.documentElement.dataset.sharedUrl = value.url;
          } });
        });
        await bob.goto(base + "/fil");
        const card = bob.getByRole("article").filter({ hasText: friendsBody });
        await card.getByLabel("Partager", { exact: true }).click();
        await card.getByRole("button", { name: "Copier le lien" }).click();
        await expect(bob.locator("html")).toHaveAttribute("data-copied-url", friendsUrl.href);
        await card.getByRole("button", { name: "Partager via une autre application" }).click();
        await expect(bob.locator("html")).toHaveAttribute("data-shared-url", friendsUrl.href);
        expect((await guest.request.get(friendsUrl.href)).status()).toBe(404);

        await card.getByRole("button", { name: "Repartager dans le fil" }).click();
        await expect(bob.getByRole("article").first()).toContainText("bob a repartagé");
        await expect(bob.getByRole("article").first().getByRole("link", { name: "Ouvrir la publication d’origine" })).toHaveAttribute("href", friendsUrl.pathname);

        const quote = "À voir, entre amis.";
        await bob.goto(friendsUrl.href);
        await bob.getByLabel("Partager", { exact: true }).click();
        await bob.getByLabel("Texte du repartage (facultatif)").fill(quote);
        await bob.getByRole("button", { name: "Repartager dans le fil" }).click();
        await expect(bob.getByText("Publication repartagée dans le fil.")).toBeVisible();
        await alice.goto(base + "/fil");
        const reshare = alice.getByRole("article").first();
        await expect(reshare).toContainText(quote);
        await expect(reshare).toContainText(friendsBody);
        await expect(reshare.getByRole("link", { name: "Ouvrir la publication d’origine" })).toHaveAttribute("href", friendsUrl.pathname);

        // Bob voit le Public de ce membre ; Alice est bloquée, même si Bob le repartage.
        const blockedQuote = "Repartage non visible en cas de blocage de l’original.";
        await bob.goto(reverse.href);
        await bob.getByLabel("Partager", { exact: true }).click();
        await bob.getByLabel("Texte du repartage (facultatif)").fill(blockedQuote);
        await bob.getByRole("button", { name: "Repartager dans le fil" }).click();
        await expect(bob.getByText("Publication repartagée dans le fil.")).toBeVisible();
        const hidden = await alice.goto(base + "/fil");
        expect(await hidden?.text()).not.toContain(blockedQuote);
        await expect(alice.getByText(blockedQuote, { exact: true })).toHaveCount(0);
        await db.nodeFriendsPublicationRepost.deleteMany({ where: { authorId: people.bob.id, body: blockedQuote } });

        await test.step("les liens copiés Amis et Public gardent leurs droits", async () => {
          await bob.goto(publicUrl.href);
          await bob.getByLabel("Partager", { exact: true }).click();
          await bob.getByRole("button", { name: "Copier le lien", exact: true }).click();
          await expect(bob.locator("html")).toHaveAttribute("data-copied-url", publicUrl.href);
          const copied = (await bob.locator("html").getAttribute("data-copied-url"))!;
          const publicReply = await guest.request.get(copied);
          expect(publicReply.status()).toBe(200);
          expect(await publicReply.text()).toContain(publicBody);

          const friendTab = await bob.context().newPage();
          try {
            expect((await friendTab.goto(friendsUrl.href))?.status()).toBe(200);
            const original = friendTab.getByRole("article");
            await expect(original).toContainText(friendsBody);
            await expect(original.locator(".post-audience")).toHaveText("Amis");
            const notAllowed = await guest.request.get(friendsUrl.href);
            expect(notAllowed.status()).toBe(404);
            expect(await notAllowed.text()).not.toContain(friendsBody);
          } finally {
            await friendTab.close();
          }
        });

        const saved = await db.nodeFriendsPublicationRepost.findMany({
          where: { authorId: people.bob.id, originalId: friendsUrl.pathname.split("/").at(-1) },
          select: { body: true },
        });
        expect(saved).toEqual(expect.arrayContaining([{ body: "" }, { body: quote }]));
        expect(saved).toHaveLength(2);
      });

      await test.step("T-25.01 · enregistrer des posts dans une liste privée et les retirer", async () => {
        await bob.goto(friendsUrl.href);
        await bob.getByRole("button", { name: "Enregistrer", exact: true }).click();
        await expect(bob.getByRole("button", { name: "Retirer des enregistrés" })).toHaveAttribute("aria-pressed", "true");
        const repeat = () => bob.request.post(friendsUrl.href + "/enregistrer", { headers: { Origin: base }, form: { choice: "save" } });
        expect((await Promise.all([repeat(), repeat()])).every(r => r.ok())).toBe(true);
        await bob.goto(base + "/fil");
        const publicPost = bob.getByRole("article").filter({ hasText: publicBody });
        await publicPost.getByRole("button", { name: "Enregistrer", exact: true }).click();
        await expect(publicPost.getByRole("button", { name: "Retirer des enregistrés" })).toBeVisible();

        await bob.getByRole("link", { name: "Enregistrés", exact: true }).click();
        const list = bob.getByRole("list", { name: "Publications enregistrées" });
        await expect(list.getByRole("listitem")).toHaveCount(2);
        await expect(list.getByRole("listitem").first()).toContainText(publicBody);
        await expect(list.getByRole("listitem").last()).toContainText(friendsBody);
        await bob.reload();
        await expect(list.getByRole("listitem")).toHaveCount(2);
        const entry = list.getByRole("listitem").filter({ hasText: publicBody });
        const open = entry.getByRole("link", { name: "Ouvrir la publication", exact: true });
        await expect(open).toHaveAttribute("href", publicUrl.pathname);

        const savedPath = base + "/enregistres";
        await alice.goto(savedPath);
        const ownList = alice.getByRole("list", { name: "Publications enregistrées" });
        await expect(ownList.getByRole("listitem")).toHaveCount(0);
        await alice.goto(publicUrl.href);
        await alice.getByRole("button", { name: "Enregistrer", exact: true }).click();
        await expect(alice.getByRole("button", { name: "Retirer des enregistrés" })).toBeVisible();

        await entry.getByRole("button", { name: "Retirer des enregistrés" }).click();
        await expect(list.getByRole("listitem")).toHaveCount(1);
        await expect(list).toContainText(friendsBody);
        await alice.goto(savedPath);
        await expect(ownList.getByRole("listitem")).toHaveCount(1);
        await expect(ownList).toContainText(publicBody);
        await ownList.getByRole("link", { name: "Ouvrir la publication", exact: true }).click();
        await expect(alice).toHaveURL(publicUrl.href);
        await expect(alice.getByRole("article")).toContainText(publicBody);
        const publicId = publicUrl.pathname.split("/").at(-1)!;
        const savedAccounts = await db.nodeFriendsSavedPublication.findMany({
          where: { publicationId: publicId }, select: { userId: true },
        });
        expect(savedAccounts).toEqual([{ userId: people.alice.id }]);
        const unauth = await guest.request.get(base + "/enregistres", { maxRedirects: 0 });
        expect(unauth.status()).toBe(302);
        expect(unauth.headers().location).toBe("/?next=%2Fenregistres");
      });

      await bob.goto(base + "/amis");
      await bob.getByLabel("Actions pour @alice", { exact: true }).click();
      await awaitList(bob, "Mes amis").getByRole("listitem").filter({ hasText: "@alice" }).getByRole("button", { name: "Retirer cet ami" }).click();
      await expect(awaitList(bob, "Mes amis")).not.toContainText("@alice");
      expect((await bob.goto(friendsUrl.href))?.status()).toBe(404);
      const staleReaction = await bob.request.post(friendsUrl.href + "/reaction", { headers: { Origin: base }, form: { reaction: "SAD" } });
      expect(staleReaction.status()).toBe(404);
      expect(await db.nodeFriendsPublicationReaction.count({ where: { userId: people.bob.id } })).toBe(0);
      await bob.goto(base + "/fil");
      await expect(bob.getByRole("article")).toHaveCount(0);
      await bob.goto(base + "/fil?mode=galerie");
      await expect(bob.getByRole("region", { name: "Galerie" }).getByRole("listitem")).toHaveCount(0);
      await expect(bob.getByText("Aucune publication avec des médias pour le moment.")).toBeVisible();
      await bob.goto(base + "/fil?mode=shorts");
      await expect(bob.getByText("Aucun Short pour le moment.")).toBeVisible();
      const deniedShort = await bob.request.get(firstShortMedia, { headers: { Range: "bytes=0-4" } });
      expect(deniedShort.status()).toBe(404);
      expect((await deniedShort.body()).byteLength).toBe(0);
      const oldPhotoLink = await bob.request.get(savedFriendsPhotoUrl);
      expect(oldPhotoLink.status()).toBe(404);
      expect((await oldPhotoLink.body()).byteLength).toBe(0);
      expect((await bob.goto(publicUrl.href))?.status()).toBe(200);

      const rows = await db.nodeFriendsPublication.findMany({
        where: { authorId: people.alice.id }, select: { body: true, audience: true },
      });
      expect(rows).toEqual(expect.arrayContaining([{ body: friendsBody, audience: "FRIENDS" }, { body: publicBody, audience: "PUBLIC" }]));

      await test.step("La perte d’accès masque l’enregistrement sans le supprimer", async () => {
        const publicationId = friendsUrl.pathname.split("/").at(-1)!;
        const denied = await bob.goto(base + "/enregistres");
        expect(denied?.headers()["cache-control"]).toContain("no-store");
        expect(await denied?.text()).not.toContain(friendsBody);
        await expect(bob.getByRole("list", { name: "Publications enregistrées" }).getByRole("listitem")).toHaveCount(0);
        expect(await db.nodeFriendsSavedPublication.findUnique({ where: {
          userId_publicationId: { userId: people.bob.id, publicationId },
        } })).not.toBeNull();
        const attempt = await bob.request.post(friendsUrl.href + "/enregistrer", { headers: { Origin: base }, form: { choice: "save" } });
        expect(attempt.status()).toBe(404);

        await alice.goto(base + "/amis");
        await send(alice, "bob");
        await bob.goto(base + "/amis");
        await awaitList(bob, "Demandes d’amis").getByRole("listitem").filter({ hasText: "@alice" }).getByRole("button", { name: "Accepter" }).click();
        await expect(awaitList(bob, "Mes amis")).toContainText("@alice");
        await bob.goto(base + "/enregistres");
        await expect(bob.getByRole("list", { name: "Publications enregistrées" }).getByRole("listitem")).toContainText(friendsBody);
      });
    });
  } finally {
    await Promise.allSettled(contexts.map(context => context.close()));
    if (child.connected) child.disconnect();
    await childExit;
    await db.$disconnect();
  }
});

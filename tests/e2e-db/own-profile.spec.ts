import { randomUUID } from "node:crypto";
import { fork } from "node:child_process";
import { once } from "node:events";
import { expect, test } from "@playwright/test";
import sharp from "sharp";
import { nodeFriendsSessionCookie } from "../../app/sessions/cookies.server";
import { createNodeFriendsDb } from "../../app/sessions/prisma.server";
import { createRenewableSessionStore } from "../../app/sessions/renewable-store.server";

test("T-10 / T-18 · profil personnel, édition et mini-profil", async ({ browser }) => {
  const database = new URL(process.env.NODEFRIENDS_TEST_DATABASE_URL ?? "postgresql://no-test-database.invalid");
  if (database.protocol !== "postgresql:" || !["127.0.0.1", "localhost"].includes(database.hostname) ||
    !/^\/nodefriends_test_[a-z0-9_]+$/.test(database.pathname) || database.search || database.hash) {
    throw new Error("Un PostgreSQL jetable local nodefriends_test_* est requis.");
  }
  const key = Buffer.alloc(32, 90);
  const child = fork("tests/fixtures/friends-ssr.mjs", [], {
    stdio: ["ignore", "inherit", "inherit", "ipc"],
    env: { ...process.env, NODE_ENV: "production", NODEFRIENDS_PROFILE_FIXTURE: "1", NODEFRIENDS_DM_FIXTURE: "1",
      NODEFRIENDS_DATABASE_URL: database.href, NODEFRIENDS_SESSION_KEY: key.toString("base64url"),
      NODEFRIENDS_OIDC_TRANSACTION_SECONDS: "60", COGNITO_REFRESH_TOKEN_VALIDITY_SECONDS: "600",
      COGNITO_CLIENT_AUTH_METHOD: "none", COGNITO_CLIENT_SECRET: "", COGNITO_ISSUER: "https://nodeworld.example/issuer",
      COGNITO_WEB_CLIENT_ID: "groups-local", NODEWORLD_API_URL: "https://nodeworld.example/",
    },
  });
  const db = createNodeFriendsDb(database.href);
  const contexts: Awaited<ReturnType<typeof browser.newContext>>[] = [];
  const childExit = once(child, "exit");
  try {
    const [ready] = await Promise.race([
      once(child, "message"), childExit.then(([exitCode]) => { throw new Error("SSR arrêté : " + exitCode); }),
    ]);
    const { port, people, profileCoverKey } = ready as { profileCoverKey: string; port: number; people: Record<"alice" | "bob" | "attente", { id: string }> };
    const base = `https://127.0.0.1:${port}`;
    const store = createRenewableSessionStore(db, key);
    const guest = await browser.newContext({ ignoreHTTPSErrors: true });
    contexts.push(guest);
  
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
    const bob = await member("bob");
    const waiting = await member("attente");
    expect(profileCoverKey).toMatch(/^nodefriends\/profils\//);
    await db.nodeFriendsProfileDetails.create({
      data: { userId: people.alice.id, displayName: "Alice côté NodeFriends", bio: "Une bio réservée", city: "Nice", interests: ["VR", "Cinéma"], coverKey: profileCoverKey },
    });
    const avatar = await sharp({ create: { width: 4, height: 4, channels: 3, background: "red" } }).webp().toBuffer();
    await alice.route("https://nodeworld.example/static/test-avatar.webp", route =>
      route.fulfill({ contentType: "image/webp", body: avatar }));
    const missingIdentity = await guest.request.get(base + "/profil", { maxRedirects: 0 });
    expect(missingIdentity.status()).toBe(302);
    expect(missingIdentity.headers().location).toBe("/?next=%2Fprofil");
    expect((await guest.request.get(base + "/profil/couverture")).status()).toBe(404);

    await alice.goto(base + "/fil");
    await alice.locator(".member-rail").getByRole("link", { name: "Profil", exact: true }).click();
    await expect(alice).toHaveURL(base + "/profil");
    await expect(alice.getByRole("heading", { name: "Alice côté NodeFriends" })).toBeVisible();
    await expect(alice.getByText("@alice")).toBeVisible();
    await expect(alice.locator(".own-avatar img")).toHaveAttribute("src", "https://nodeworld.example/static/test-avatar.webp");
    await expect(alice.getByRole("region", { name: "À propos" })).toContainText("Une bio réservée");
    await expect(alice.getByRole("region", { name: "À propos" })).toContainText("Nice");
    await expect(alice.getByRole("region", { name: "À propos" })).toContainText("VR, Cinéma");
    await expect(alice.getByText("Membre depuis janvier 2024")).toBeVisible();
    expect((await alice.content()).includes("private-profile@test.invalid")).toBe(false);
    expect((await alice.content()).includes(profileCoverKey)).toBe(false);
    const cover = await alice.request.get(base + "/profil/couverture");
    expect(cover.status()).toBe(200);
    expect(cover.headers()["cache-control"]).toContain("no-store");
    expect((await sharp(await cover.body()).metadata()).format).toBe("webp");

    await bob.goto(base + "/fil");
    await bob.locator(".member-bottom").getByRole("link", { name: "Profil", exact: true }).click();
    await expect(bob.getByRole("heading", { name: "bob", exact: true })).toBeVisible();
    await expect(bob.getByText("Membre depuis mars 2025")).toBeVisible();
    await expect(bob.getByText("Une bio réservée")).toHaveCount(0);
    expect((await bob.request.get(base + "/profil/couverture")).status()).toBe(404);

    await test.step("T-10.02 · onglets, médias et perte d’accès à un groupe", async () => {
      const owner = people.alice.id;
      const group = await db.nodeFriendsGroup.create({
        data: { name: "Cercle du test", visibility: "PRIVATE", members: { create: [
          { userId: people.bob.id, role: "OWNER" }, { userId: owner, role: "MEMBER" },
        ] } },
      });
      const open = await db.nodeFriendsGroup.create({ data: {
        name: "Groupe ouvert test", visibility: "OPEN", members: { create: { userId: people.bob.id, role: "OWNER" } },
      } });
      const personal = await db.nodeFriendsPublication.create({ data: {
        authorId: owner, audience: "FRIENDS", body: "Mon texte sans média",
      } });
      const groupPost = await db.nodeFriendsPublication.create({ data: {
        authorId: owner, audience: "FRIENDS", groupId: group.id, body: "Texte réservé au groupe privé",
      } });
      await db.nodeFriendsPublication.create({ data: {
        authorId: owner, groupId: open.id, body: "Mon texte dans un groupe ouvert",
      } });
      const videoPost = await db.nodeFriendsPublication.create({ data: { authorId: owner, body: "Mon post vidéo" } });
      const hidden = await db.nodeFriendsPublication.create({
        data: { authorId: owner, body: "Texte masqué par modération", hiddenByReportId: randomUUID() },
      });
      await db.nodeFriendsPublication.create({ data: { authorId: people.bob.id, body: "Texte qui appartient à Bob" } });
      await db.nodeFriendsPublicationDraft.create({ data: { authorId: owner, body: "Brouillon privé", mediaIds: [] } });
      async function attach(postId: string, position: number, kind: "PHOTO" | "MUSIC" | "VIDEO", hiddenMedia = false) {
        const mimeType = { PHOTO: "image/png", MUSIC: "audio/mpeg", VIDEO: "video/mp4" }[kind];
        const source = await db.nodeFriendsMedia.create({ data: {
          ownerId: owner, kind, mimeType, sizeBytes: 27, ready: true, fileName: "original-ne-pas-afficher", objectKey: "nodefriends/media/" + randomUUID(),
        } });
        await db.nodeFriendsPublishedMedia.create({ data: {
          publicationId: postId, mediaId: source.id, position, kind, mimeType, sizeBytes: 27,
          objectKey: "nodefriends/published/" + randomUUID(), ...(hiddenMedia ? { hiddenByReportId: randomUUID() } : {}),
        } });
      }
      await attach(groupPost.id, 1, "MUSIC");
      await attach(groupPost.id, 2, "PHOTO");
      await attach(videoPost.id, 1, "VIDEO");
      await attach(personal.id, 1, "PHOTO", true);
      await attach(hidden.id, 1, "PHOTO");
      await db.nodeFriendsMedia.create({ data: {
        ownerId: owner, kind: "PHOTO", mimeType: "image/png", sizeBytes: 27, ready: true,
        fileName: "original-non-publié-test.png", objectKey: "nodefriends/media/" + randomUUID(),
      } });
      await alice.goto(base + "/profil");
      const tabs = alice.getByRole("navigation", { name: "Rubriques du profil" });
      await expect(tabs.getByRole("link", { name: "Publications" })).toHaveAttribute("aria-current", "page");
      await expect(alice.getByText("Mon texte sans média")).toBeVisible();
      const profileCard = alice.getByRole("article").filter({ hasText: "Mon texte sans média" });
      const actions = profileCard.getByRole("group", { name: "Actions de la publication" });
      await expect(actions.getByRole("link", { name: "Commenter" })).toHaveAttribute("href", "/publications/" + personal.id + "#commentaires");
      await actions.getByRole("button", { name: "Réagir", exact: true }).press("Enter");
      const palette = actions.getByRole("group", { name: "Choisir une réaction" });
      await palette.getByRole("button", { name: "J’aime", exact: true }).click();
      await expect(actions.getByRole("button", { name: "Réagir · J’aime", exact: true })).toBeVisible();
      await expect(alice.getByText("Texte réservé au groupe privé")).toBeVisible();
      await expect(alice.getByText("Mon texte dans un groupe ouvert")).toBeVisible();
      await expect(alice.getByText("Texte qui appartient à Bob")).toHaveCount(0);
      await expect(alice.getByText("Texte masqué par modération")).toHaveCount(0);
      await expect(alice.getByText("Brouillon privé")).toHaveCount(0);
      const mediaTab = tabs.getByRole("link", { name: "Médias", exact: true });
      await mediaTab.focus();
      await mediaTab.press("Enter");
      await expect(mediaTab).toHaveAttribute("aria-current", "page");
      await expect(alice.getByRole("region", { name: "Médias", exact: true })).toBeVisible();
      await expect(alice.getByText("Mon texte sans média")).toHaveCount(0);
      await expect(alice.getByText("original-non-publié-test.png")).toHaveCount(0);
      await expect(alice.locator("video")).toHaveAttribute("src", "/publications/" + videoPost.id + "/media/1");
      const privateArticle = alice.getByRole("article").filter({ hasText: "Cercle du test" });
      await expect(privateArticle.locator("audio")).toHaveAttribute("src", "/publications/" + groupPost.id + "/media/1");
      await privateArticle.getByRole("button", { name: "Média suivant" }).click();
      await expect(privateArticle.getByRole("img", { name: /Photo/ })).toHaveAttribute("src", "/publications/" + groupPost.id + "/media/2");
      await db.nodeFriendsGroupMember.delete({ where: { groupId_userId: { groupId: group.id, userId: owner } } });
      await alice.reload();
      await expect(alice.getByText("Cercle du test")).toHaveCount(0);
      await expect(alice.locator("audio")).toHaveCount(0);
      expect((await alice.request.get(base + "/publications/" + groupPost.id)).status()).toBe(404);
      await expect(alice.locator("video")).toHaveCount(1);

      await tabs.getByRole("link", { name: "À propos", exact: true }).click();
      await expect(tabs.getByRole("link", { name: "À propos", exact: true })).toHaveAttribute("aria-current", "page");
      await expect(alice.getByRole("region", { name: "À propos" })).toContainText("Nice");
      await expect(alice.getByRole("region", { name: "Publications", exact: true })).toHaveCount(0);
      await bob.goto(base + "/profil?onglet=medias&userId=" + owner);
      await expect(bob.getByText("Aucun média publié à afficher.")).toBeVisible();
      await expect(bob.getByText("Cercle du test")).toHaveCount(0);
    });

    await test.step("T-10.03 · modifier le profil sans toucher au compte, import et bibliothèque", async () => {
      const owner = people.alice.id;
      const edit = base + "/profil/modifier";
      const jpeg = await sharp({ create: { width: 21, height: 12, channels: 3, background: "green" } }).jpeg()
        .withExifMerge({ IFD0: { Artist: "Donnée de test à ne pas publier" } }).toBuffer();
      await bob.goto(base + "/bibliotheque-medias");
      await bob.getByLabel("Ajouter une photo").setInputFiles({ name: "photo-bob-test.jpg", mimeType: "image/jpeg", buffer: jpeg });
      await bob.getByRole("button", { name: "Ajouter à ma bibliothèque" }).click();
      await expect(bob.getByRole("link", { name: "photo-bob-test.jpg" })).toBeVisible();
      const foreign = await db.nodeFriendsMedia.findFirstOrThrow({ where: { ownerId: people.bob.id, fileName: "photo-bob-test.jpg" } });
      await alice.goto(base + "/profil");
      await expect(alice.locator(".own-identity").getByRole("link", { name: "Paramètres" })).toHaveAttribute("href", "/parametres/compte");
      await alice.getByRole("link", { name: "Modifier le profil" }).click();
      await expect(alice).toHaveURL(edit);
      await expect(alice.getByLabel("Nom d’affichage")).toHaveValue("Alice côté NodeFriends");
      expect((await guest.request.get(edit, { maxRedirects: 0 })).status()).toBe(302);
      const rejected = await alice.request.post(edit, { headers: { Origin: base }, multipart: {
        displayName: "Ne pas enregistrer", bio: "", city: "", interests: "", coverAction: "library", photoId: foreign.id,
      } });
      expect(rejected.status()).toBe(400);
      expect((await db.nodeFriendsProfileDetails.findUniqueOrThrow({ where: { userId: owner } })).displayName).toBe("Alice côté NodeFriends");

      await alice.getByLabel("Nom d’affichage").fill("Alice nouveau nom");
      await alice.getByLabel("Bio", { exact: true }).fill("Nouvelle bio locale");
      await alice.getByLabel("Ville").fill("Lyon");
      await alice.getByLabel("Centres d’intérêt (un par ligne)").fill("Astronomie\nXR");
      await alice.getByRole("radio", { name: "Importer une image" }).check();
      await alice.getByLabel("Image à importer").setInputFiles({
        name: "faux.jpg", mimeType: "image/jpeg", buffer: Buffer.from("pas une image"),
      });
      await alice.getByRole("button", { name: "Enregistrer le profil" }).click();
      await expect(alice.getByRole("alert")).toContainText("JPEG, PNG ou WebP valide");
      await expect(alice.getByLabel("Bio", { exact: true })).toHaveValue("Nouvelle bio locale");
      await alice.getByLabel("Image à importer").setInputFiles({ name: "couverture-originale.jpg", mimeType: "image/jpeg", buffer: jpeg });
      await alice.getByRole("button", { name: "Enregistrer le profil" }).click();
      await expect(alice).toHaveURL(base + "/profil");
      await expect(alice.getByRole("heading", { name: "Alice nouveau nom" })).toBeVisible();
      await expect(alice.getByText("@alice")).toBeVisible();
      await expect(alice.getByRole("region", { name: "À propos" })).toContainText("Astronomie, XR");
      const uploaded = await db.nodeFriendsMedia.findFirstOrThrow({ where: { ownerId: owner, fileName: "couverture-originale.jpg" } });
      const original = base + "/bibliotheque-medias/" + uploaded.id;
      expect((await alice.request.get(original)).ok()).toBe(true);
      expect(await (await alice.request.get(original)).body()).toEqual(jpeg);
      expect((await bob.request.get(original)).status()).toBe(404);
      const derivative = await alice.request.get(base + "/profil/couverture");
      const metadata = await sharp(await derivative.body()).metadata();
      expect(metadata.format).toBe("webp");
      expect(metadata.exif).toBeUndefined();
      expect((await bob.request.get(base + "/profil/couverture")).status()).toBe(404);
      const importedKey = (await db.nodeFriendsProfileDetails.findUniqueOrThrow({ where: { userId: owner } })).coverKey;

      await alice.getByRole("link", { name: "Modifier le profil" }).click();
      await alice.getByRole("radio", { name: "Choisir dans ma bibliothèque" }).check();
      await expect(alice.getByRole("option", { name: "photo-bob-test.jpg" })).toHaveCount(0);
      await alice.getByLabel("Photo de la bibliothèque").selectOption(uploaded.id);
      await alice.getByRole("button", { name: "Enregistrer le profil" }).click();
      await expect(alice).toHaveURL(base + "/profil");
      const selectedKey = (await db.nodeFriendsProfileDetails.findUniqueOrThrow({ where: { userId: owner } })).coverKey;
      expect(selectedKey).toBeTruthy();
      expect(selectedKey).not.toBe(importedKey);
      expect(await db.nodeFriendsMedia.count({ where: { ownerId: owner, fileName: "couverture-originale.jpg" } })).toBe(1);

      await alice.getByRole("link", { name: "Modifier le profil" }).click();
      await alice.getByRole("radio", { name: "Retirer la couverture" }).check();
      await alice.getByRole("button", { name: "Enregistrer le profil" }).click();
      await expect(alice).toHaveURL(base + "/profil");
      expect((await alice.request.get(base + "/profil/couverture")).status()).toBe(404);
      expect(await (await alice.request.get(original)).body()).toEqual(jpeg);
    });

    await waiting.goto(base + "/profil");
    await expect(waiting.getByText("@attente")).toBeVisible();
    await expect(waiting.getByText(/Membre depuis/)).toHaveCount(0);
    expect((await waiting.request.get(base + "/profil/couverture")).status()).toBe(404);
    await test.step("T-18.01 · mini-profil anonyme, blocage et fermeture", async () => {
      const owner = people.alice.id;
      const profile = base + "/profils/" + owner;
      const social = await db.nodeFriendsPublicIdentity.findUniqueOrThrow({ where: { userId: owner } });
      expect(social.username).toBe("alice");
      expect(social.avatarUrl).toBe("https://nodeworld.example/static/test-avatar.webp");
      const pub = await db.nodeFriendsPublication.create({ data: {
        authorId: owner, audience: "PUBLIC", body: "Contenu public du mini-profil",
      } });
      await db.nodeFriendsPublication.create({ data: { authorId: owner, audience: "FRIENDS", body: "Texte non public du mini-profil" } });
      const guestPage = await guest.newPage();
      await guestPage.route("https://nodeworld.example/static/test-avatar.webp", route =>
        route.fulfill({ contentType: "image/webp", body: avatar }));
      await guestPage.goto(base + "/publications/" + pub.id);
      await guestPage.getByRole("link", { name: "Membre NodeFriends", exact: true }).click();
      await expect(guestPage).toHaveURL(profile);
      await expect(guestPage.getByRole("heading", { name: "Alice nouveau nom" })).toBeVisible();
      await expect(guestPage.getByRole("region", { name: "Actions de relation" })).toHaveCount(0);
      await expect(guestPage.getByText("@alice")).toBeVisible();
      await expect(guestPage.getByText("Contenu public du mini-profil")).toBeVisible();
      await expect(guestPage.locator(".mini-avatar img")).toHaveAttribute("src", social.avatarUrl!);
      for (const hidden of ["Texte non public du mini-profil", "Nouvelle bio locale", "Lyon", "Astronomie", "Membre depuis", "Modifier le profil"])
        await expect(guestPage.getByText(hidden, { exact: false })).toHaveCount(0);
      expect((await guest.request.get(profile)).headers()["x-robots-tag"]).toBe("noindex, nofollow");
      await guestPage.close();

      await bob.goto(profile);
      await expect(bob.getByRole("heading", { name: "Alice nouveau nom" })).toBeVisible();
      await expect(bob.getByRole("link", { name: "Modifier le profil" })).toHaveCount(0);
      await alice.goto(profile);
      await expect(alice).toHaveURL(base + "/profil");
      await expect(alice.getByRole("link", { name: "Modifier le profil" })).toBeVisible();

      await test.step("T-18.02/T-18.03 · actions et accès des amis", async () => {
        await alice.getByRole("link", { name: "Modifier le profil" }).click();
        await alice.getByRole("radio", { name: "Choisir dans ma bibliothèque" }).check();
        await alice.getByLabel("Photo de la bibliothèque").selectOption({ label: "couverture-originale.jpg" });
        await alice.getByRole("button", { name: "Enregistrer le profil" }).click();
        await expect(alice).toHaveURL(base + "/profil");
        const coverUrl = profile + "/couverture";
        expect((await guest.request.get(coverUrl)).status()).toBe(404);
        expect((await bob.request.get(coverUrl)).status()).toBe(404);
        const hiddenGroup = await db.nodeFriendsGroup.create({ data: {
          name: "Groupe privé hors droits", visibility: "PRIVATE", members: { create: { userId: owner, role: "OWNER" } },
        } });
        await db.nodeFriendsPublication.create({ data: {
          authorId: owner, groupId: hiddenGroup.id, body: "Contenu du groupe hors droits",
        } });

        const friendsAction = (page: typeof alice, form: Record<string, string>) =>
          page.request.post(base + "/amis", { headers: { Origin: base }, form });
        const peerProfile = base + "/profils/" + people.bob.id;
        await alice.goto(peerProfile);
        await expect(alice.getByRole("link", { name: "Message", exact: true })).toHaveAttribute("href", "/messages?avec=" + people.bob.id);
        const snapshot = once(child, "message");
        child.send("profile-reads");
        expect((await snapshot)[0]).toBe(0);
        await alice.getByRole("link", { name: "Message", exact: true }).click();
        await expect(alice).toHaveURL(base + "/messages?avec=" + people.bob.id);
        await expect(alice.getByRole("heading", { name: "Messagerie", exact: true })).toBeVisible();
        await alice.goto(peerProfile);
        await alice.getByRole("button", { name: "Ajouter en ami" }).click();
        await expect(alice.getByText("Demande en cours.", { exact: true })).toBeVisible();
        const duplicate = await alice.request.post(peerProfile, { headers: { Origin: base }, form: { intent: "send" } });
        expect(duplicate.status()).toBe(409);
        await bob.goto(profile);
        await expect(bob.getByText("Nouvelle bio locale")).toHaveCount(0);
        expect((await bob.request.get(coverUrl)).status()).toBe(404);
        await bob.getByRole("button", { name: "Refuser la demande" }).click();
        await expect(bob.getByRole("button", { name: "Ajouter en ami" })).toBeVisible();
        await alice.reload();
        await alice.getByRole("button", { name: "Ajouter en ami" }).click();
        await expect(alice.getByText("Demande en cours.", { exact: true })).toBeVisible();
        await bob.reload();
        await bob.getByRole("button", { name: "Accepter la demande" }).click();
        await expect(bob.getByText("Vous êtes amis.", { exact: true })).toBeVisible();
        await expect(bob.getByRole("region", { name: "À propos" })).toContainText("Nouvelle bio locale");
        await expect(bob.getByRole("region", { name: "À propos" })).toContainText("Lyon");
        await expect(bob.getByText("Membre depuis janvier 2024")).toBeVisible();
        await expect(bob.getByText("Texte non public du mini-profil")).toBeVisible();
        await expect(bob.getByText("Texte réservé au groupe privé")).toBeVisible();
        await expect(bob.getByText("Contenu du groupe hors droits")).toHaveCount(0);
        await expect(bob.getByRole("link", { name: "Modifier le profil" })).toHaveCount(0);
        const cover = await bob.request.get(coverUrl);
        expect(cover.status()).toBe(200);
        expect(cover.headers()["cache-control"]).toContain("no-store");
        expect((await sharp(await cover.body()).metadata()).exif).toBeUndefined();
        const tabs = bob.getByRole("navigation", { name: "Rubriques du profil" });
        await tabs.getByRole("link", { name: "Médias", exact: true }).click();
        await expect(bob.locator(".own-posts audio")).toHaveCount(1);

        // La préférence appartient au titulaire et ne change ni l’amitié ni l’audience des posts.
        const privacy = base + "/parametres/confidentialite";
        const visibilityLabel = "Qui peut voir les détails de ton profil ?";
        const saveVisibility = "Enregistrer la visibilité du profil";
        const about = profile + "?onglet=a-propos";
        await alice.goto(privacy);
        await expect(alice.getByLabel(visibilityLabel)).toHaveValue("friends");
        await alice.getByLabel(visibilityLabel).selectOption("private");
        await alice.getByRole("button", { name: saveVisibility }).click();
        await expect(alice.getByText("Visibilité du profil enregistrée.", { exact: true })).toBeVisible();
        const hidden = await bob.goto(about);
        expect(hidden?.status()).toBe(200);
        expect(hidden?.headers()["cache-control"]).toContain("no-store");
        expect(await hidden?.text()).not.toContain("Nouvelle bio locale");
        expect(await hidden?.text()).not.toContain("Astronomie");
        expect(await hidden?.text()).not.toContain("2024-01");
        await expect(bob.getByRole("heading", { name: "Alice nouveau nom" })).toBeVisible();
        await expect(bob.getByText("Vous êtes amis.", { exact: true })).toBeVisible();
        await expect(bob.getByText("Texte non public du mini-profil")).toBeVisible();
        await expect(bob.getByText("Texte réservé au groupe privé")).toBeVisible();
        await expect(tabs.getByRole("link", { name: "À propos", exact: true })).toHaveCount(0);
        await expect(bob.locator(".own-cover")).toHaveCount(0);
        const privateCover = await bob.request.get(coverUrl);
        expect(privateCover.status()).toBe(404);
        expect((await privateCover.body()).length).toBe(0);
        expect((await guest.request.get(profile)).status()).toBe(200);
        expect((await alice.request.get(base + "/profil/couverture")).status()).toBe(200);
        await alice.goto(base + "/profil?onglet=a-propos");
        await expect(alice.getByRole("region", { name: "À propos" })).toContainText("Nouvelle bio locale");

        const settingsForm = { intent: "save-profile-details", profileDetails: "friends" };
        expect((await guest.request.post(privacy, { headers: { Origin: base }, form: settingsForm, maxRedirects: 0 })).status()).toBe(403);
        expect((await alice.request.post(privacy, { headers: { Origin: base }, form: { ...settingsForm, profileDetails: "PUBLIC" } })).status()).toBe(400);
        await bob.goto(privacy);
        await expect(bob.getByLabel(visibilityLabel)).toHaveValue("friends");
        await expect(bob.getByLabel("Audience par défaut des publications")).toHaveValue("FRIENDS");
        expect((await db.nodeFriendsAccountPreference.findUnique({ where: { userId: owner } }))?.hideProfileDetails).toBe(true);
        await alice.goto(privacy);
        await alice.getByLabel(visibilityLabel).selectOption("friends");
        await alice.getByRole("button", { name: saveVisibility }).click();
        await expect(alice.getByText("Visibilité du profil enregistrée.", { exact: true })).toBeVisible();
        await bob.goto(about);
        await expect(bob.getByRole("region", { name: "À propos" })).toContainText("Nouvelle bio locale");
        expect((await bob.request.get(coverUrl)).status()).toBe(200);
        await tabs.getByRole("link", { name: "Médias", exact: true }).click();

        expect((await friendsAction(bob, { intent: "remove", id: owner })).ok()).toBe(true);
        await bob.reload();
        await expect(tabs.getByRole("link", { name: "À propos", exact: true })).toHaveCount(0);
        await expect(bob.locator(".own-posts audio")).toHaveCount(1); // Toujours membre du groupe concerné.
        await tabs.getByRole("link", { name: "Publications", exact: true }).click();
        await expect(bob.getByText("Nouvelle bio locale")).toHaveCount(0);
        await expect(bob.getByText("Texte non public du mini-profil")).toHaveCount(0);
        await expect(bob.getByText("Contenu public du mini-profil")).toBeVisible();
        expect((await bob.request.get(coverUrl)).status()).toBe(404);
        expect((await guest.request.get(coverUrl)).status()).toBe(404);
      });

      // Blocage du compte de lecture dans le faux NodeWorld.
      const blocked = await bob.request.post(base + "/confidentialite/bloquer?membre=" + owner, {
        headers: { Origin: base }, form: { intent: "block" }, maxRedirects: 0,
      });
      expect(blocked.status()).toBe(303);
      const denied = await bob.request.get(profile);
      expect(denied.status()).toBe(404);
      expect(await denied.text()).not.toContain("Alice nouveau nom");
      expect((await guest.request.get(profile)).status()).toBe(200);

      const unknown = await guest.request.get(base + "/profils/" + randomUUID());
      expect(unknown.status()).toBe(404);
      expect(await unknown.text()).not.toContain("Alice nouveau nom");
      const renamed = once(child, "message");
      child.send("profile-rename");
      expect((await renamed)[0]).toBe("profile-renamed");
      await alice.goto(base + "/profil");
      await expect(alice.getByText("@alice_renommee")).toBeVisible();
      const renamedPublic = await guest.request.get(profile);
      expect(renamedPublic.status()).toBe(200);
      expect(await renamedPublic.text()).toContain("alice_renommee");

      await alice.goto(base + "/fermeture-du-profil");
      await alice.getByRole("button", { name: "Confirmer la fermeture" }).click();
      await expect(alice.getByRole("link", { name: "Se reconnecter avec NodeWorld VR" })).toBeVisible();
      const closed = await guest.request.get(profile);
      expect(closed.status()).toBe(404);
      expect(await closed.text()).not.toContain("Alice nouveau nom");
      expect((await guest.request.get(base + "/publications/" + pub.id)).status()).toBe(404);
      expect(await db.nodeFriendsPublicIdentity.count({ where: { userId: owner } })).toBe(1);
    });
  } finally {
    await Promise.all(contexts.map(context => context.close()));
    child.kill();
    await childExit;
    await db.$disconnect();
  }
});

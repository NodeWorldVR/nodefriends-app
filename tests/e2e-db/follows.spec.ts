import { randomUUID } from "node:crypto";
import { fork } from "node:child_process";
import { once } from "node:events";
import { expect, test } from "@playwright/test";
import { createNodeFriendsDb } from "../../app/sessions/prisma.server";
import { nodeFriendsSessionCookie } from "../../app/sessions/cookies.server";
import { createRenewableSessionStore } from "../../app/sessions/renewable-store.server";

test("T-40.03 · abonnement avec consentement, audiences et révocation", async ({ browser }) => {
  const database = new URL(process.env.NODEFRIENDS_TEST_DATABASE_URL ?? "postgresql://no-test-database.invalid");
  if (database.protocol !== "postgresql:" || !["127.0.0.1", "localhost"].includes(database.hostname) ||
    !/^\/nodefriends_test_[a-z0-9_]+$/.test(database.pathname) || database.search || database.hash) {
    throw new Error("Un PostgreSQL jetable local nodefriends_test_* est requis.");
  }
  const key = Buffer.alloc(32, 113);
  const child = fork("tests/fixtures/friends-ssr.mjs", [], {
    stdio: ["ignore", "inherit", "inherit", "ipc"],
    env: { ...process.env, NODE_ENV: "production",
      NODEFRIENDS_DATABASE_URL: database.href, NODEFRIENDS_SESSION_KEY: key.toString("base64url"),
      NODEFRIENDS_OIDC_TRANSACTION_SECONDS: "60", COGNITO_REFRESH_TOKEN_VALIDITY_SECONDS: "600",
      COGNITO_CLIENT_AUTH_METHOD: "none", COGNITO_CLIENT_SECRET: "", COGNITO_ISSUER: "https://nodeworld.example/issuer",
      COGNITO_WEB_CLIENT_ID: "welcome-local", NODEWORLD_API_URL: "https://nodeworld.example/" },
  });
  const db = createNodeFriendsDb(database.href);
  const contexts: Awaited<ReturnType<typeof browser.newContext>>[] = [];
  const childExit = once(child, "exit");
  let users: string[] = [];
  const groups: string[] = [];
  try {
    const [ready] = await Promise.race([
      once(child, "message"), childExit.then(([exitCode]) => { throw new Error("SSR arrêté : " + exitCode); }),
    ]);
    const { port, people } = ready as { port: number; people: Record<"alice" | "bob" | "attente", { id: string }> };
    const base = `https://127.0.0.1:${port}`;
    const store = createRenewableSessionStore(db, key);
    users = Object.values(people).map(person => person.id);
    await db.nodeFriendsBetaInvite.createMany({ data: users.map(userId => ({ userId })) });

    async function member(name: keyof typeof people, mobile = false) {
      const session = await store.issue(people[name].id, {
        issuer: "https://nodeworld.example/issuer", subject: name,
        idToken: "friend-fixture-" + name, refreshToken: "local-only",
        idTokenExpiresAt: new Date(Date.now() + 120_000),
      }, new Date(Date.now() + 180_000));
      const context = await browser.newContext({ ignoreHTTPSErrors: true,
        ...(mobile ? { viewport: { width: 393, height: 852 }, isMobile: true, hasTouch: true } : {}),
      });
      contexts.push(context);
      const header = await nodeFriendsSessionCookie.serialize(session);
      const value = header.split(";", 1)[0].slice(nodeFriendsSessionCookie.name.length + 1);
      await context.addCookies([{ name: nodeFriendsSessionCookie.name, value, url: base, secure: true, httpOnly: true }]);
      return context.newPage();
    }
    const a = people.alice.id, b = people.bob.id;
    await db.nodeFriendsPublicIdentity.createMany({ data: [{ userId: a, username: "alice" }, { userId: b, username: "bob" }] });
    const alice = await member("alice"), bob = await member("bob", true), outsider = await member("attente");
    const follows = base + "/amis/abonnements", notices = base + "/notifications";
    const act = (who: typeof alice, intent: string, id: string) => who.request.post(follows,
      { headers: { Origin: base }, form: { intent, id }, maxRedirects: 0 });
    const scope = { followerId: a, followedId: b };
    const newPost = async (label: string, audience: "PUBLIC" | "FRIENDS", kind?: "PHOTO" | "SHORT", groupId?: string) => {
      const post = await db.nodeFriendsPublication.create({ data: { authorId: b, body: label, audience, groupId } });
      if (kind) {
        const mimeType = kind === "PHOTO" ? "image/jpeg" : "video/mp4";
        const original = await db.nodeFriendsMedia.create({ data: {
          ownerId: b, kind, mimeType, objectKey: randomUUID(), fileName: "fixture", ready: true, sizeBytes: 10,
        } });
        await db.nodeFriendsPublishedMedia.create({ data: { publicationId: post.id, position: 1, kind, mediaId: original.id,
          objectKey: randomUUID(), mimeType } });
      }
      return post.id;
    };
    const publicText = "Texte public du compte suivi";
    const publicPhoto = await newPost("Photo publique suivie", "PUBLIC", "PHOTO");
    await newPost(publicText, "PUBLIC");
    const privatePhoto = await newPost("Photo réservée aux amis", "FRIENDS", "PHOTO");
    await newPost("Short public suivi", "PUBLIC", "SHORT");
    await newPost("Short réservé aux amis", "FRIENDS", "SHORT");
    const group = await db.nodeFriendsGroup.create({ data: { name: "Groupe pas rejoint", visibility: "OPEN",
      members: { create: { userId: b, role: "OWNER" } } } });
    groups.push(group.id);
    await db.nodeFriendsPublication.create({ data: {
      groupId: group.id, authorId: b, body: "Contenu du groupe non rejoint",
    } });
    const requestFollow = async () => {
      await alice.goto(base + "/profils/" + b);
      await alice.getByRole("button", { name: "Demander à suivre" }).click();
      await expect(alice.getByText("Demande d’abonnement en attente.")).toBeVisible();
      return db.nodeFriendsFollow.findFirstOrThrow({ where: scope });
    };

    await test.step("T-35.03 · distinguer un fil vide du service Amis indisponible", async () => {
      const modes = [
        ["/fil", /Aucune publication pour le moment/, /Les publications de tes amis sont momentanément indisponibles/],
        ["/fil?mode=galerie", /Aucune publication avec des médias pour le moment/, /Les publications de tes amis sont momentanément indisponibles/],
        ["/fil?mode=shorts", /Aucun Short pour le moment/, /Les Shorts de tes amis sont momentanément indisponibles/],
      ] as const;
      const simulate = async (friendsOutage: boolean) => {
        const updated = once(child, "message");
        child.send({ friendsOutage });
        expect((await updated)[0]).toBe("friends-outage-updated");
      };
      for (const [url, empty, warning] of modes) {
        await alice.goto(base + url);
        await expect(alice.getByText(empty)).toBeVisible();
        await expect(alice.getByText(warning)).toHaveCount(0);
      }
      await simulate(true);
      for (const [url, empty, warning] of modes) {
        await alice.goto(base + url);
        await expect(alice.getByText(warning)).toBeVisible();
        await expect(alice.getByText(empty)).toHaveCount(0);
      }
      await simulate(false);
      for (const [url, empty, warning] of modes) {
        await alice.goto(base + url);
        await expect(alice.getByText(empty)).toBeVisible();
        await expect(alice.getByText(warning)).toHaveCount(0);
      }
    });
    let pending = await requestFollow();
    expect(pending.acceptedAt).toBeNull();
    expect((await act(alice, "request", b)).status()).toBe(404);
    expect((await act(alice, "accept", pending.id)).status()).toBe(404);
    expect((await act(outsider, "remove", pending.id)).status()).toBe(404);
    await alice.goto(base + "/fil");
    await expect(alice.getByText(publicText, { exact: true })).toHaveCount(0);

    await bob.goto(notices);
    await bob.getByRole("listitem").filter({ hasText: "Nouvelle demande d’abonnement" }).getByRole("button", { name: "Ouvrir", exact: true }).click();
    await expect(bob).toHaveURL(follows);
    await expect(bob.locator(".member-bottom").getByRole("link", { name: "Amis", exact: true })).toHaveAttribute("aria-current", "page");
    await bob.getByRole("button", { name: "Accepter l’abonnement" }).click();
    await expect(bob.getByRole("status")).toContainText("Abonnement accepté.");
    await alice.goto(notices);
    await expect(alice.getByText("Demande d’abonnement acceptée")).toHaveCount(1);

    await alice.goto(base + "/fil");
    await expect(alice.getByText(publicText, { exact: true })).toBeVisible();
    await expect(alice.getByText("Photo réservée aux amis", { exact: true })).toHaveCount(0);
    await expect(alice.getByText("Contenu du groupe non rejoint", { exact: true })).toHaveCount(0);
    await alice.goto(base + "/fil?mode=galerie");
    await expect(alice.locator(`main a[href="/publications/${publicPhoto}"]`)).toHaveCount(1);
    await expect(alice.locator(`main a[href="/publications/${privatePhoto}"]`)).toHaveCount(0);
    await test.step("T-35.03 · les nouveautés autorisées gardent l’ordre chronologique dans chaque mode", async () => {
      const pairs = [
        ["/fil", undefined, "Texte"],
        ["/fil?mode=galerie", "PHOTO", "Image"],
        ["/fil?mode=shorts", "SHORT", "Vidéo verticale"],
      ] as const;
      const inserted: string[] = [];
      try {
        for (const [mode, kind, label] of pairs) {
          const recent = await newPost(label + " · recette récente", "PUBLIC", kind);
          const old = await newPost(label + " · recette ancienne", "PUBLIC", kind);
          inserted.push(recent, old);
          // La publication la plus ancienne est insérée en second : on teste bien sa date,
          // pas la position d’insertion ou un identifiant par hasard.
          await db.nodeFriendsPublication.update({ where: { id: recent }, data: { createdAt: new Date("2025-09-10T00:00:00Z") } });
          await db.nodeFriendsPublication.update({ where: { id: old }, data: { createdAt: new Date("2025-09-01T00:00:00Z") } });
          await alice.goto(base + mode);
          if (kind === "PHOTO") {
            const tiles = alice.locator(`main a[href="/publications/${recent}"], main a[href="/publications/${old}"]`);
            await expect(tiles).toHaveCount(2);
            await expect(tiles.first()).toHaveAttribute("href", "/publications/" + recent);
          } else if (kind === "SHORT") {
            const videos = alice.locator(`video[aria-label^="${label} · recette"]`);
            await expect(videos).toHaveCount(2);
            await expect(videos.first()).toHaveAttribute("aria-label", label + " · recette récente");
          } else {
            const posts = alice.locator("article").filter({ hasText: /Texte · recette/ });
            await expect(posts).toHaveCount(2);
            await expect(posts.first()).toContainText(label + " · recette récente");
          }
        }
      } finally {
        await db.nodeFriendsPublication.deleteMany({ where: { id: { in: inserted } } });
      }
    });

    await test.step("T-35.03 · une panne totale propose Réessayer et préserve le mode", async () => {
      // La base est jetable et locale (garde en tête du test). Masquer temporairement la table
      // simule une panne SQL réelle du fil, puis du contrôle de session, sans toucher aux données.
      const recovery = base + "/fil?mode=galerie&avant=7da91961-231e-4e56-852d-c02488d03040";
      const errorTitle = alice.getByRole("heading", { name: "Fil indisponible" });
      const retry = alice.getByRole("button", { name: "Réessayer" });
      await db.$executeRaw`ALTER TABLE nodefriends_publications RENAME TO nodefriends_publications_outage_fixture`;
      try {
        const response = await alice.goto(recovery);
        expect(response?.status()).toBe(503);
        expect(response?.headers()["cache-control"]).toContain("no-store");
        await expect(errorTitle).toBeVisible();
        await expect(retry).toBeEnabled();
        await expect(alice.getByRole("link", { name: "Galerie" })).toHaveAttribute("aria-current", "page");
        await expect(alice.locator("main :is(article, video, audio)")).toHaveCount(0);
        await expect(alice.getByText(/Aucune publication/)).toHaveCount(0);
        await alice.getByRole("link", { name: "Shorts" }).click();
        await expect(alice).toHaveURL(base + "/fil?mode=shorts");
        await expect(errorTitle).toBeVisible();
        await expect(alice.getByRole("navigation", { name: "Modes du fil" })).toHaveCount(0);
        await alice.getByRole("link", { name: "Quitter Shorts" }).click();
        await expect(alice).toHaveURL(recovery);
        await expect(errorTitle).toBeVisible();
        // L’URL et le même titre d’erreur peuvent précéder le remontage du fil.
        await expect(alice.getByRole("link", { name: "Galerie" })).toHaveAttribute("aria-current", "page");
        await expect(retry).toBeEnabled();
      } finally {
        await db.$executeRaw`ALTER TABLE nodefriends_publications_outage_fixture RENAME TO nodefriends_publications`;
      }
      await retry.click();
      await expect(alice).toHaveURL(recovery);
      await expect(errorTitle).toHaveCount(0);
      await expect(alice.locator(`main a[href="/publications/${publicPhoto}"]`)).toBeVisible();

      // La panne touche aussi le loader racine quand la session ne peut plus être lue.
      await db.$executeRaw`ALTER TABLE nodefriends_sessions RENAME TO nodefriends_sessions_outage_fixture`;
      try {
        const response = await alice.goto(base + "/fil");
        expect(response?.status()).toBe(503);
        expect(response?.headers()["set-cookie"]).toBeUndefined();
        await expect(errorTitle).toBeVisible();
        await expect(alice.getByText(publicText, { exact: true })).toHaveCount(0);
        const guest = await browser.newContext({ ignoreHTTPSErrors: true });
        contexts.push(guest);
        const denied = await guest.request.get(base + "/fil", { maxRedirects: 0 });
        expect(denied.status()).toBe(302);
        expect(denied.headers().location).toBe("/?next=%2Ffil");
      } finally {
        await db.$executeRaw`ALTER TABLE nodefriends_sessions_outage_fixture RENAME TO nodefriends_sessions`;
      }
      await retry.click();
      await expect(alice).toHaveURL(base + "/fil");
      await expect(alice.getByText(publicText, { exact: true })).toBeVisible();
      await expect(errorTitle).toHaveCount(0);
    });

    await test.step("T-35.03 · reprendre Classique au même endroit dans l’onglet d’origine", async () => {
      const mobile = await member("alice", true);
      await db.nodeFriendsPublication.createMany({ data: Array.from({ length: 44 }, (_, i) => ({
        authorId: a, body: "Publication de la recette Retour au fil " + i,
        createdAt: new Date(Date.UTC(2025, 0, 1, 0, i)),
      })) });
      await alice.goto(base + "/fil");
      await mobile.goto(base + "/fil");
      await mobile.getByRole("link", { name: "Voir les publications précédentes" }).click();
      await expect(mobile).toHaveURL(/\?avant=[a-f0-9-]+$/);

      for (const [page, refresh] of [[alice, true], [mobile, false]] as const) {
        const feed = page.url();
        const open = page.getByRole("link", { name: "Ouvrir la publication", exact: true }).nth(8);
        await open.scrollIntoViewIfNeeded();
        const position = await page.evaluate(() => window.scrollY);
        expect(position).toBeGreaterThan(200);
        const detail = await open.getAttribute("href");
        await open.click();
        await expect(page).toHaveURL(base + detail);
        if (refresh) await page.reload();
        await page.getByRole("link", { name: "Retour au fil" }).press("Enter");
        await expect(page).toHaveURL(feed);
        await expect.poll(async () => Math.abs(await page.evaluate(() => window.scrollY) - position)).toBeLessThanOrEqual(2);
      }

      const soonPrivate = await db.nodeFriendsPublication.findFirstOrThrow({ where: { authorId: b, body: publicText } });
      await alice.getByRole("article").filter({ hasText: publicText }).getByRole("link", { name: "Ouvrir la publication" }).click();
      await expect(alice).toHaveURL(base + "/publications/" + soonPrivate.id);
      await db.nodeFriendsPublication.update({ where: { id: soonPrivate.id }, data: { audience: "FRIENDS" } });
      expect((await alice.reload())?.status()).toBe(404);
      await expect(alice.getByRole("heading", { name: "Publication indisponible" })).toBeVisible();
      await alice.getByRole("link", { name: "Retour au fil" }).click();
      await expect(alice).toHaveURL(base + "/fil");
      await expect(alice.getByText(publicText, { exact: true })).toHaveCount(0);
      await db.nodeFriendsPublication.update({ where: { id: soonPrivate.id }, data: { audience: "PUBLIC" } });

      const otherTab = await alice.context().newPage();
      try {
        await otherTab.goto(base + "/fil?mode=galerie");
        await otherTab.goto(base + "/publications/" + publicPhoto + "?depuis=classique");
        await otherTab.getByRole("link", { name: "Retour au fil" }).click();
        await expect(otherTab).toHaveURL(base + "/fil");
        expect(await otherTab.evaluate(() => window.scrollY)).toBe(0);
      } finally {
        await otherTab.close();
      }
    });
    await test.step("T-35.03 · les nouveautés attendent le clic et restent filtrées pour chaque vue", async () => {
      const mobile = await member("alice", true);
      await db.nodeFriendsPublication.createMany({ data: Array.from({ length: 20 }, (_, i) => ({
        authorId: a, body: "Ancienne publication " + i, createdAt: new Date("2025-01-01T00:00:00Z"),
      })) });
      await alice.clock.install();
      await mobile.clock.install();
      await alice.goto(base + "/fil");
      await mobile.goto(base + "/fil?mode=galerie");
      const badge = (page: typeof alice) => page.getByRole("button", { name: "Nouvelles publications" });
      async function probe(page: typeof alice, mode: string) {
        const response = page.waitForResponse(r => r.url().includes("/fil/nouvelles-publications?mode=" + mode));
        await page.clock.fastForward(31_000);
        const result = await response;
        expect(result.ok()).toBe(true);
        expect(result.headers()["cache-control"]).toContain("no-store");
        return result.json();
      }
      const guest = await browser.newContext({ ignoreHTTPSErrors: true });
      contexts.push(guest);
      expect((await guest.request.get(base + "/fil/nouvelles-publications?mode=classique&depuis=" + Date.now())).status()).toBe(401);
      const old = await probe(alice, "classique");
      expect(old).toEqual({ available: false });
      await expect(badge(alice)).toHaveCount(0);

      await newPost("Nouveauté inaccessible", "FRIENDS", "PHOTO");
      expect(await probe(alice, "classique")).toEqual({ available: false });
      expect(await probe(mobile, "galerie")).toEqual({ available: false });

      const text = "Nouveau texte visible au clic";
      await newPost(text, "PUBLIC");
      await alice.evaluate(() => window.scrollTo(0, 400));
      const position = await alice.evaluate(() => window.scrollY);
      expect(position).toBeGreaterThan(0);
      expect(await probe(alice, "classique")).toEqual({ available: true });
      await expect(badge(alice)).toBeVisible();
      await expect(alice.getByText(text, { exact: true })).toHaveCount(0);
      expect(await alice.evaluate(() => window.scrollY)).toBe(position);
      expect(await probe(mobile, "galerie")).toEqual({ available: false });
      await expect(badge(mobile)).toHaveCount(0);
      await badge(alice).click();
      await expect(alice.getByText(text, { exact: true })).toBeVisible();
      await expect(badge(alice)).toHaveCount(0);

      const photo = await newPost("Nouvelle photo éligible", "PUBLIC", "PHOTO");
      const newlyPrivate = await newPost("Photo retirée de l’audience avant le clic", "PUBLIC", "PHOTO");
      expect(await probe(mobile, "galerie")).toEqual({ available: true });
      await expect(badge(mobile)).toBeVisible();
      await expect(mobile.locator(`main a[href="/publications/${photo}"]`)).toHaveCount(0);
      await db.nodeFriendsPublication.update({ where: { id: newlyPrivate }, data: { audience: "FRIENDS" } });
      await badge(mobile).click();
      await expect(mobile).toHaveURL(base + "/fil?mode=galerie");
      await expect(mobile.locator(`main a[href="/publications/${photo}"]`)).toBeVisible();
      await expect(mobile.locator(`main a[href="/publications/${newlyPrivate}"]`)).toHaveCount(0);

      await mobile.goto(base + "/fil?mode=shorts");
      const probesInShorts: string[] = [];
      mobile.on("request", request => {
        if (request.url().includes("/fil/nouvelles-publications?")) probesInShorts.push(request.url());
      });
      await mobile.clock.fastForward(61_000);
      expect(probesInShorts).toEqual([]);
      await expect(badge(mobile)).toHaveCount(0);
    });
    await alice.goto(base + "/fil?mode=shorts");
    await expect(alice.getByLabel("Short public suivi", { exact: true })).toBeVisible();
    await expect(alice.getByLabel("Short réservé aux amis", { exact: true })).toHaveCount(0);
    expect((await alice.request.get(base + "/publications/" + privatePhoto)).status()).toBe(404);

    await test.step("T-35.02 · la perte d’adhésion retire les publications privées des trois modes", async () => {
      const room = await db.nodeFriendsGroup.create({ data: { name: "Groupe privé pour la recette", visibility: "PRIVATE",
        members: { create: [{ userId: b, role: "OWNER" }, { userId: a }] } } });
      groups.push(room.id);
      const textLabel = "Texte du groupe avant révocation", photoText = "Photo du groupe avant révocation",
        shortText = "Short du groupe avant révocation";
      const text = await newPost(textLabel, "FRIENDS", undefined, room.id);
      const photo = await newPost(photoText, "FRIENDS", "PHOTO", room.id);
      const short = await newPost(shortText, "FRIENDS", "SHORT", room.id);
      const views = [
        { url: "/fil", entry: () => alice.getByText(textLabel, { exact: true }) },
        { url: "/fil?mode=galerie", entry: () => alice.getByRole("link", { name: new RegExp(photoText) }) },
        { url: "/fil?mode=shorts", entry: () => alice.getByLabel(shortText, { exact: true }) },
      ];
      for (const view of views) {
        await alice.goto(base + view.url);
        await expect(view.entry()).toBeVisible();
      }
      const details = [text, photo, short].map(id => base + "/publications/" + id);
      for (const url of details) expect((await alice.request.get(url)).status()).toBe(200);
      await db.nodeFriendsGroupMember.delete({ where: { groupId_userId: { groupId: room.id, userId: a } } });
      for (const view of views) {
        await alice.goto(base + view.url);
        await expect(view.entry()).toHaveCount(0);
        await expect(alice.getByText(/avant révocation/)).toHaveCount(0);
      }
      for (const url of details) expect((await alice.request.get(url)).status()).toBe(404);
    });
    await bob.goto(follows);
    await bob.getByRole("button", { name: "Retirer cet abonné" }).click();
    await expect(bob.getByRole("status")).toContainText("Abonné retiré.");
    await alice.goto(base + "/fil");
    await expect(alice.getByText(publicText, { exact: true })).toHaveCount(0);

    pending = await requestFollow();
    expect((await act(bob, "reject", pending.id)).status()).toBe(200);
    pending = await requestFollow();
    expect((await act(alice, "cancel", pending.id)).status()).toBe(200);
    pending = await requestFollow();
    expect((await act(bob, "accept", pending.id)).status()).toBe(200);
    expect((await act(bob, "request", a)).status()).toBe(200);

    // L’amitié est une source indépendante : une publication d’un ami suivi ne se duplique pas.
    for (const [page, username] of [[alice, "bob"], [bob, "alice"]] as const) {
      expect((await page.request.post(base + "/amis", { headers: { Origin: base }, form: { intent: "send", username } })).ok()).toBe(true);
    }
    await alice.goto(base + "/fil");
    await expect(alice.getByText(publicText, { exact: true })).toHaveCount(1);

    const block = base + "/confidentialite/bloquer?membre=" + b;
    expect((await alice.request.post(block, { headers: { Origin: base }, form: { intent: "block" }, maxRedirects: 0 })).status()).toBe(303);
    expect(await db.nodeFriendsFollow.count({ where: { OR: [scope, { followerId: b, followedId: a }] } })).toBe(0);
    const unblock = base + "/parametres/confidentialite?debloquer=" + b;
    expect((await alice.request.post(unblock, { headers: { Origin: base }, form: { intent: "unblock" }, maxRedirects: 0 })).status()).toBe(303);
    await alice.goto(base + "/fil");
    await expect(alice.getByText(publicText, { exact: true })).toHaveCount(0);
    const again = await requestFollow();
    expect(again.acceptedAt).toBeNull();
    expect(again.id).not.toBe(pending.id);
  } finally {
    for (const context of contexts) await context.close();
    if (users.length) {
      await db.nodeFriendsFollow.deleteMany({ where: { followerId: { in: users } } });
      await db.nodeFriendsNotification.deleteMany({ where: { recipientId: { in: users } } });
      await db.nodeFriendsPublication.deleteMany({ where: { authorId: { in: users } } });
      await db.nodeFriendsMedia.deleteMany({ where: { ownerId: { in: users } } });
      await db.nodeFriendsGroup.deleteMany({ where: { id: { in: groups } } });
      await db.nodeFriendsPublicIdentity.deleteMany({ where: { userId: { in: users } } });
      await db.nodeFriendsSession.deleteMany({ where: { userId: { in: users } } });
      await db.nodeFriendsBetaInvite.deleteMany({ where: { userId: { in: users } } });
    }
    child.disconnect();
    await childExit;
    await db.$disconnect();
  }
});

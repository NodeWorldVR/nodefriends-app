import { execFileSync, fork } from "node:child_process";
import { once } from "node:events";
import { expect, test } from "@playwright/test";
import sharp from "sharp";
import { nodeFriendsSessionCookie } from "../../app/sessions/cookies.server";
import { createNodeFriendsDb } from "../../app/sessions/prisma.server";
import { createRenewableSessionStore } from "../../app/sessions/renewable-store.server";
import { defaultGroupCover } from "../../app/groups/groups";

test("T-08 · création, couverture, découverte et adhésion réelle en PostgreSQL", async ({ browser }) => {
  const database = new URL(process.env.NODEFRIENDS_TEST_DATABASE_URL ?? "postgresql://no-test-database.invalid");
  if (database.protocol !== "postgresql:" || !["127.0.0.1", "localhost"].includes(database.hostname) ||
    !/^\/nodefriends_test_[a-z0-9_]+$/.test(database.pathname) || database.search || database.hash) {
    throw new Error("Un PostgreSQL jetable local nodefriends_test_* est requis.");
  }
  const key = Buffer.alloc(32, 90);
  const child = fork("tests/fixtures/friends-ssr.mjs", [], {
    stdio: ["ignore", "inherit", "inherit", "ipc"],
    env: { ...process.env, NODE_ENV: "production",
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
    const { port, people } = ready as { port: number; people: Record<"alice" | "bob" | "attente", { id: string }> };
    const base = `https://127.0.0.1:${port}`;
    const store = createRenewableSessionStore(db, key);
    const guest = await browser.newContext({ ignoreHTTPSErrors: true });
    contexts.push(guest);
    const forbidden = await guest.request.get(base + "/groupes", { maxRedirects: 0 });
    expect(forbidden.status()).toBe(302);
    expect(forbidden.headers().location).toBe("/?next=%2Fgroupes");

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

    await alice.goto(base + "/fil");
    await alice.getByRole("link", { name: "Groupes", exact: true }).click();
    await expect(alice.getByRole("navigation", { name: "Vues des groupes" }).getByRole("link", { name: "Mes groupes" })).toHaveAttribute("aria-current", "page");
    await alice.getByRole("link", { name: "Créer un groupe" }).click();
    await alice.getByLabel("Nom du groupe").fill("Atelier ouvert");
    await alice.getByLabel("Visibilité du groupe").selectOption("OPEN");
    await alice.getByRole("button", { name: "Créer le groupe" }).click();
    await expect(alice.getByRole("heading", { name: "Atelier ouvert" })).toBeVisible();
    await expect(alice.getByText("Tu es responsable de ce groupe.")).toBeVisible();
    await expect(alice.locator(".group-cover")).toHaveAttribute("src", defaultGroupCover);
    const neutral = await alice.request.get(base + defaultGroupCover);
    expect(neutral.ok()).toBe(true);
    const open = alice.url();

    await alice.goto(base + "/groupes/creer");
    await alice.getByLabel("Nom du groupe").fill("Cercle privé");
    await alice.getByLabel("Description (facultative)").fill("Fiche découvrable.");
    await alice.getByLabel("Visibilité du groupe").selectOption("PRIVATE");
    const cover = await sharp({ create: { width: 300, height: 100, channels: 3, background: "blue" } }).jpeg()
      .withExifMerge({ IFD0: { Artist: "Donnée privée de test" } }).toBuffer();
    await alice.getByLabel("Image de couverture (facultative)").setInputFiles({ name: "cover.jpeg", mimeType: "image/jpeg", buffer: cover });
    await alice.getByRole("button", { name: "Créer le groupe" }).click();
    await expect(alice.getByRole("heading", { name: "Cercle privé" })).toBeVisible();
    const hidden = alice.url();
    const hiddenId = new URL(hidden).pathname.split("/").at(-1)!;
    expect((await db.nodeFriendsGroupMember.findUnique({ where: { groupId_userId: { groupId: hiddenId, userId: people.alice.id } } }))?.role).toBe("OWNER");

    await bob.goto(base + "/groupes");
    await expect(bob.getByRole("list", { name: "Mes groupes" }).getByRole("listitem")).toHaveCount(0);
    await bob.getByRole("link", { name: "Découvrir", exact: true }).click();
    await bob.getByLabel("Rechercher un groupe").fill("Cercle");
    await bob.getByRole("button", { name: "Rechercher" }).click();
    const found = bob.getByRole("list", { name: "Découvrir les groupes" });
    await expect(found.getByRole("listitem")).toHaveCount(1);
    await found.getByRole("link", { name: "Ouvrir Cercle privé" }).click();
    await expect(bob.getByText("Les publications sont réservées aux membres de ce groupe privé.")).toBeVisible();
    await expect(bob.locator(".member-bottom")).toBeVisible();
    const coverPath = await bob.locator(".group-cover").getAttribute("src");
    expect(coverPath).toBe("/groupes/" + hiddenId + "/couverture");
    expect((await guest.request.get(base + coverPath)).status()).toBe(404);
    const received = await bob.request.get(base + coverPath);
    expect(received.status()).toBe(200);
    expect(received.headers()["cache-control"]).toContain("no-store");
    const photo = await sharp(await received.body()).metadata();
    expect(photo.format).toBe("webp");
    expect(photo.exif).toBeUndefined();

    await bob.getByRole("button", { name: "Demander à rejoindre" }).click();
    await expect(bob.getByText("Demande d’adhésion en attente.")).toBeVisible();
    expect((await bob.request.post(hidden, { headers: { Origin: base }, form: { intent: "approve", target: people.bob.id } })).status()).toBe(403);
    await alice.reload();
    await alice.getByRole("region", { name: "Demandes d’adhésion" }).getByRole("button", { name: "Accepter" }).click();
    await expect(alice.getByText("Aucune demande en attente.")).toBeVisible();
    await bob.reload();
    await expect(bob.getByRole("button", { name: "Quitter le groupe" })).toBeVisible();
    await expect(bob.getByText("Les publications sont réservées aux membres de ce groupe privé.")).toHaveCount(0);
    await test.step("T-26.02 · l’adhérent publie mais seul le responsable traite les demandes", async () => {
      const composePath = base + "/publications/creer?groupe=" + hiddenId;
      expect((await bob.request.get(composePath)).status()).toBe(200);
      const candidate = people.attente.id;
      const request = { groupId: hiddenId, userId: candidate };
      await db.nodeFriendsGroupRequest.create({ data: request });
      await bob.reload();
      await expect(bob.getByRole("region", { name: "Demandes d’adhésion" })).toHaveCount(0);
      await expect(bob.getByRole("link", { name: "Modérer le groupe", exact: true })).toHaveCount(0);
      expect((await bob.request.post(hidden, {
        headers: { Origin: base }, form: { intent: "approve", target: candidate },
      })).status()).toBe(403);
      expect(await db.nodeFriendsGroupRequest.count({ where: request })).toBe(1);
      expect(await db.nodeFriendsGroupMember.count({ where: request })).toBe(0);
      await alice.reload();
      const queue = alice.getByRole("region", { name: "Demandes d’adhésion" });
      await queue.getByRole("button", { name: "Refuser", exact: true }).click();
      await expect(queue).toContainText("Aucune demande en attente.");
      expect(await db.nodeFriendsGroupRequest.count({ where: request })).toBe(0);
    });

    await bob.getByRole("button", { name: "Quitter le groupe" }).click();
    await expect(bob.getByText("Les publications sont réservées aux membres de ce groupe privé.")).toBeVisible();

    await bob.goto(open);
    await expect(bob.getByRole("region", { name: "Publications du groupe" })).toContainText("Aucune publication pour le moment.");
    await bob.getByRole("button", { name: "Rejoindre le groupe" }).click();
    await expect(bob.getByRole("button", { name: "Quitter le groupe" })).toBeVisible();
    await bob.goto(base + "/groupes");
    await expect(bob.getByRole("list", { name: "Mes groupes" }).getByRole("listitem")).toHaveCount(1);
    await expect(bob.getByRole("link", { name: "Ouvrir Atelier ouvert" })).toBeVisible();
    const groupRow = bob.getByRole("list", { name: "Mes groupes" }).getByRole("listitem").first();
    await expect(groupRow).toHaveCSS("display", "grid");
    const coverBox = await groupRow.locator(".group-cover").boundingBox();
    const openBox = await groupRow.getByRole("link", { name: "Ouvrir Atelier ouvert" }).boundingBox();
    expect(coverBox && openBox && coverBox.x + coverBox.width <= openBox.x).toBeTruthy();

    await test.step("T-08.02 · invitation nominative par profil hors amis, révocation et acceptation", async () => {
      const manage = hidden + "/invitations";
      await alice.goto(manage);
      const profile = "https://app.nodeworldvr.com/users/" + people.bob.id;
      const send = async () => {
        await alice.getByLabel("Lien du profil NodeWorld").fill(profile);
        await alice.getByRole("button", { name: "Envoyer l’invitation" }).click();
        await expect(alice.getByRole("status")).toContainText("Invitation disponible");
      };
      await send();
      await bob.goto(base + "/groupes");
      await bob.getByRole("link", { name: "Invitations", exact: true }).click();
      await expect(bob.getByRole("list", { name: "Invitations reçues" })).toContainText("Cercle privé");
      await bob.goto(hidden);
      await expect(bob.getByText("Les publications sont réservées aux membres de ce groupe privé.")).toBeVisible();
      const revoked = await db.nodeFriendsGroupInvitation.findFirstOrThrow({ where: { groupId: hiddenId, invitedUserId: people.bob.id } });
      expect(await db.nodeFriendsNotification.count({ where: { recipientId: people.bob.id, kind: "group_invite", eventId: revoked.id } })).toBe(1);
      await alice.getByRole("button", { name: "Révoquer l’invitation" }).click();
      await expect(alice.getByRole("status")).toContainText("Invitation révoquée");
      const stale = await bob.request.post(base + "/groupes/invitations", {
        headers: { Origin: base }, form: { intent: "accept", id: revoked.id },
      });
      expect(stale.status()).toBe(404);
      const membership = { groupId: hiddenId, userId: people.bob.id };
      expect(await db.nodeFriendsGroupMember.count({ where: membership })).toBe(0);

      await send();
      const offered = await db.nodeFriendsGroupInvitation.findFirstOrThrow({ where: { groupId: hiddenId, invitedUserId: people.bob.id } });
      await bob.goto(base + "/groupes/invitations");
      await bob.getByRole("button", { name: "Accepter l’invitation" }).click();
      await expect(bob).toHaveURL(hidden);
      await expect(bob.getByRole("button", { name: "Quitter le groupe" })).toBeVisible();
      const repeat = await bob.request.post(base + "/groupes/invitations", {
        headers: { Origin: base }, form: { intent: "accept", id: offered.id },
      });
      expect(repeat.status()).toBe(404);
      expect(await db.nodeFriendsGroupInvitation.count({ where: { id: offered.id } })).toBe(0);
      expect(await db.nodeFriendsGroupMember.count({ where: membership })).toBe(1);
      await bob.goto(base + "/groupes");
      await expect(bob.getByRole("list", { name: "Mes groupes" }).getByRole("link", { name: "Ouvrir Cercle privé", exact: true })).toHaveCount(1);
      await bob.goto(hidden);
      await bob.getByRole("button", { name: "Quitter le groupe" }).click();
      await expect(bob.getByRole("button", { name: "Demander à rejoindre" })).toBeVisible();
    });

    await test.step("Lien : confidentialité, pas de consommation à l’ouverture, durée et usage unique", async () => {
      const waiting = await member("attente");
      const management = hidden + "/invitations";
      const createLink = async () => {
        await alice.goto(management);
        await alice.getByRole("button", { name: "Créer un lien d’invitation" }).click();
        const link = alice.getByLabel("Lien créé");
        await expect(link).toBeVisible();
        const href = await link.inputValue();
        const token = new URL(href).hash.slice(1);
        return { href, token };
      };
      const entry = await createLink();
      const guestPage = await guest.newPage();
      await guestPage.goto(entry.href);
      await expect(guestPage.getByRole("link", { name: "Connexion" })).toBeVisible();
      await expect(guestPage.getByText("Cercle privé", { exact: true })).toHaveCount(0);
      const row = await db.nodeFriendsGroupInviteLink.findFirstOrThrow({ where: { groupId: hiddenId }, orderBy: { createdAt: "desc" } });
      expect(row.tokenHash).toMatch(/^[a-f0-9]{64}$/);
      expect(row.tokenHash).not.toContain(entry.token);
      expect(row.consumedAt).toBeNull();
      expect(Math.abs(row.expiresAt.getTime() - row.createdAt.getTime() - 7 * 86400_000)).toBeLessThan(2000);

      await bob.goto(entry.href);
      await expect(bob.getByText("Cercle privé", { exact: true })).toBeVisible();
      await expect(bob).toHaveURL(base + "/groupes/invitation");
      expect((await db.nodeFriendsGroupInviteLink.findUniqueOrThrow({ where: { id: row.id } })).consumedAt).toBeNull();
      await bob.getByRole("button", { name: "Accepter le lien d’invitation" }).click();
      await expect(bob).toHaveURL(hidden);
      await waiting.goto(entry.href);
      await expect(waiting.getByRole("alert")).toContainText("déjà utilisé");
      await expect(waiting.getByRole("button", { name: "Accepter le lien d’invitation" })).toHaveCount(0);
      await bob.getByRole("button", { name: "Quitter le groupe" }).click();
      await expect(bob.getByRole("button", { name: "Demander à rejoindre" })).toBeVisible();

      const revoked = await createLink();
      await alice.getByRole("list", { name: "Liens actifs" }).getByRole("button", { name: "Révoquer le lien" }).click();
      await expect(alice.getByRole("status")).toContainText("Invitation révoquée");
      await waiting.goto(revoked.href);
      await expect(waiting.getByRole("alert")).toContainText("révoqué");

      const expired = await createLink();
      await db.nodeFriendsGroupInviteLink.updateMany({ where: { groupId: hiddenId, consumedAt: null, revokedAt: null }, data: { expiresAt: new Date(0) } });
      await waiting.goto(expired.href);
      await expect(waiting.getByRole("alert")).toContainText("expiré");

      const simultaneous = await createLink();
      const redeem = (page: typeof bob) => page.request.post(base + "/groupes/invitation", {
        headers: { Origin: base }, form: { token: simultaneous.token, intent: "accept" },
      });
      const outcomes = await Promise.all([redeem(bob), redeem(waiting)]);
      expect(outcomes.map(result => result.status()).sort()).toEqual([200, 404]);
      expect(await db.nodeFriendsGroupMember.count({ where: { groupId: hiddenId, role: "MEMBER" } })).toBe(1);
    });

    await test.step("T-26 · lecture et publication respectent le groupe, y compris les médias et le fil", async () => {
      const openId = new URL(open).pathname.split("/").at(-1)!;
      const composePath = (id: string) => base + "/publications/creer?groupe=" + id;
      const leave = (page: typeof bob, url: string) => page.request.post(url, {
        headers: { Origin: base }, form: { intent: "leave" },
      });
      await leave(bob, open);
      await leave(bob, hidden);

      const image = await sharp({ create: { width: 30, height: 35, channels: 3, background: "green" } }).png().toBuffer();
      await alice.goto(base + "/bibliotheque-medias");
      await alice.getByLabel("Ajouter une photo").setInputFiles({ name: "groupe.png", mimeType: "image/png", buffer: image });
      await alice.getByRole("button", { name: "Ajouter à ma bibliothèque" }).click();
      await expect(alice.getByRole("link", { name: "groupe.png" })).toBeVisible();

      const publish = async (page: typeof bob, groupId: string, text: string, file?: string) => {
        await page.goto(composePath(groupId));
        await expect(page.getByLabel("Audience", { exact: true })).toHaveCount(0);
        await page.getByLabel("Texte de la publication").fill(text);
        if (file) await page.getByRole("button", { name: "Ajouter " + file, exact: true }).click();
        await Promise.all([
          page.waitForURL(/\/publications\/[a-f0-9-]+$/),
          page.getByRole("button", { name: "Publier", exact: true }).click(),
        ]);
        return page.url();
      };
      const openBody = "Cette photo appartient au groupe ouvert.";
      const privateBody = "Cette photo appartient au groupe privé.";
      const openPost = await publish(alice, openId, openBody, "groupe.png");
      const privatePost = await publish(alice, hiddenId, privateBody, "groupe.png");
      await alice.goto(openPost);
      await alice.getByText("Qui peut commenter ?", { exact: false }).click();
      await alice.getByLabel("Autoriser les nouveaux commentaires").selectOption("MEMBERS");
      await alice.getByRole("button", { name: "Enregistrer le réglage" }).click();
      await expect(alice.getByText("Réglage enregistré.")).toBeVisible();

      for (const url of [openPost, privatePost]) {
        expect((await guest.request.get(url)).status()).toBe(404);
        expect((await guest.request.get(url + "/media/1")).status()).toBe(404);
      }
      await bob.goto(open);
      await expect(bob.getByRole("region", { name: "Publications du groupe" })).toContainText(openBody);
      await expect(bob.getByRole("link", { name: "Créer une publication dans ce groupe" })).toHaveCount(0);
      expect((await bob.goto(openPost))?.status()).toBe(200);
      await bob.getByRole("button", { name: "Réagir", exact: true }).click();
      await bob.getByRole("group", { name: "Choisir une réaction" }).getByRole("button", { name: "J’aime" }).click();
      await expect(bob.getByRole("button", { name: "Réagir · J’aime" })).toBeVisible();
      await bob.getByRole("button", { name: "Enregistrer", exact: true }).click();
      await expect(bob.getByRole("button", { name: "Retirer des enregistrés" })).toBeVisible();
      await bob.getByLabel("Partager", { exact: true }).click();
      await expect(bob.getByRole("button", { name: "Copier le lien" })).toBeVisible();
      await expect(bob.getByRole("button", { name: "Repartager dans le fil" })).toHaveCount(0);
      const rejectedRepost = await bob.request.post(openPost + "/repartages", {
        headers: { Origin: base }, form: { requestId: "11c9195a-2de4-4072-b83c-fc44b7d6a5a8", body: "Interdit" },
      });
      expect(rejectedRepost.status()).toBe(404);
      await expect(bob.getByLabel("Écrire un commentaire")).toHaveCount(0);
      expect((await bob.request.post(openPost + "/commentaires", {
        headers: { Origin: base }, form: { intent: "comment", body: "Un non-adhérent ne commente pas." },
      })).status()).toBe(403);
      await bob.goto(base + "/enregistres");
      await expect(bob.getByRole("list", { name: "Publications enregistrées" })).toContainText(openBody);
      expect((await bob.request.get(openPost + "/media/1")).status()).toBe(200);
      expect((await bob.request.get(composePath(openId))).status()).toBe(403);
      const rejectedPost = await bob.request.post(composePath(openId), {
        headers: { Origin: base }, form: { intent: "publish", audience: "PUBLIC", body: "Envoi hors adhésion interdit." },
      });
      expect(rejectedPost.status()).toBe(403);
      await bob.goto(base + "/fil");
      await expect(bob.getByText(openBody)).toHaveCount(0);
      await bob.goto(base + "/fil?mode=galerie");
      await expect(bob.locator(".feed-mosaic li")).toHaveCount(0);

      await bob.goto(hidden);
      await expect(bob.getByText(privateBody)).toHaveCount(0);
      await bob.getByRole("button", { name: "Demander à rejoindre" }).click();
      await expect(bob.getByText("Demande d’adhésion en attente.")).toBeVisible();
      expect((await bob.request.get(privatePost)).status()).toBe(404);
      const barred = await bob.request.get(privatePost + "/media/1");
      expect(barred.status()).toBe(404);
      expect((await barred.body()).byteLength).toBe(0);
      await alice.goto(hidden);
      await alice.getByRole("region", { name: "Demandes d’adhésion" }).getByRole("button", { name: "Accepter" }).click();
      await expect(alice.getByText("Aucune demande en attente.")).toBeVisible();

      await bob.goto(base + "/fil");
      await expect(bob.getByText(privateBody)).toBeVisible();
      await bob.goto(base + "/fil?mode=galerie");
      await expect(bob.getByRole("link", { name: /Cette photo appartient au groupe privé/ })).toBeVisible();
      const bobPost = await publish(bob, hiddenId, "Contribution conservée après le départ.");
      expect((await bob.request.get(privatePost + "/media/1")).status()).toBe(200);
      await bob.goto(privatePost);
      await bob.getByRole("button", { name: "Enregistrer", exact: true }).click();
      await expect(bob.getByRole("button", { name: "Retirer des enregistrés" })).toBeVisible();
      await test.step("CA-26.5 · une vue ouverte applique la perte d’adhésion au rechargement", async () => {
        await expect(bob.getByRole("article")).toContainText(privateBody);
        expect((await leave(bob, hidden)).ok()).toBe(true);
        const reloaded = await bob.reload();
        expect(reloaded?.status()).toBe(404);
        expect(await reloaded?.text()).not.toContain(privateBody);
        await expect(bob.getByRole("heading", { name: "Publication indisponible" })).toBeVisible();

        await bob.goto(hidden);
        await expect(bob.getByText("Les publications sont réservées aux membres de ce groupe privé.")).toBeVisible();
        await expect(bob.getByText(privateBody)).toHaveCount(0);
        await bob.goto(base + "/groupes");
        await expect(bob.getByRole("list", { name: "Mes groupes", exact: true })
          .getByRole("link", { name: "Ouvrir Cercle privé", exact: true })).toHaveCount(0);
        await bob.getByRole("link", { name: "Découvrir", exact: true }).click();
        await expect(bob.getByRole("list", { name: "Découvrir les groupes", exact: true })
          .getByRole("link", { name: "Ouvrir Cercle privé", exact: true })).toBeVisible();
      });
      await bob.goto(base + "/enregistres");
      await expect(bob.getByRole("list", { name: "Publications enregistrées" })).toContainText(openBody);
      await expect(bob.getByText(privateBody)).toHaveCount(0);
      expect((await bob.request.get(privatePost)).status()).toBe(404);
      expect((await bob.request.get(privatePost + "/media/1")).status()).toBe(404);
      expect((await bob.request.get(bobPost)).status()).toBe(404);
      expect((await alice.request.get(bobPost)).status()).toBe(200);

      const vertical = execFileSync("ffmpeg", ["-v", "error", "-f", "lavfi", "-i", "color=c=red:size=144x256:rate=5",
        "-t", "1", "-threads", "1", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-movflags", "frag_keyframe+empty_moov", "-f", "mp4", "pipe:1"]);
      const added = await alice.request.post(base + "/bibliotheque-medias/import-audio-video?type=short", {
        headers: { Origin: base, "Content-Type": "application/octet-stream", "X-NodeFriends-File": "groupe-short.mp4" }, data: vertical,
      });
      expect(added.status()).toBe(201);
      const shortPost = await publish(alice, openId, "Short du groupe ouvert.", "groupe-short.mp4");
      await bob.goto(base + "/fil?mode=shorts");
      await expect(bob.getByText("Aucun Short pour le moment.")).toBeVisible();
      await bob.goto(open);
      await bob.getByRole("button", { name: "Rejoindre le groupe" }).click();
      await expect(bob.getByRole("button", { name: "Quitter le groupe" })).toBeVisible();
      await bob.goto(base + "/fil?mode=shorts");
      await expect(bob.getByLabel("Short du groupe ouvert.")).toBeVisible();
      await bob.goto(openPost);
      await bob.getByLabel("Écrire un commentaire").fill("Commentaire par un adhérent.");
      await bob.getByRole("button", { name: "Publier le commentaire" }).click();
      await expect(bob.getByRole("region", { name: "Commentaires", exact: true })).toContainText("Commentaire par un adhérent.");
      await leave(bob, open);
      expect((await bob.request.get(shortPost)).status()).toBe(200);
      await bob.goto(base + "/fil");
      await expect(bob.getByText(openBody)).toHaveCount(0);

      const admitted = once(child, "message");
      child.send("admit");
      await admitted;
      const blocked = await member("attente");
      await blocked.goto(open);
      await blocked.getByRole("button", { name: "Rejoindre le groupe" }).click();
      await expect(blocked.getByRole("button", { name: "Quitter le groupe" })).toBeVisible();
      expect((await blocked.request.get(openPost)).status()).toBe(404);
      expect((await blocked.request.get(openPost + "/media/1")).status()).toBe(404);
      await blocked.goto(base + "/fil");
      await expect(blocked.getByText(openBody)).toHaveCount(0);
    });
  } finally {
    await Promise.allSettled(contexts.map(context => context.close()));
    if (child.connected) child.disconnect();
    await childExit;
    await db.$disconnect();
  }
});

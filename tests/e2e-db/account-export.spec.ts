import { readFile } from "node:fs/promises";
import sharp from "sharp";
import { execFileSync, fork } from "node:child_process";
import { once } from "node:events";
import { expect, test } from "@playwright/test";
import { nodeFriendsSessionCookie } from "../../app/sessions/cookies.server";
import { createNodeFriendsDb } from "../../app/sessions/prisma.server";
import { createRenewableSessionStore } from "../../app/sessions/renewable-store.server";

test("T-33 · préparation privée du ZIP, repli Messenger et expiration réelle", async ({ browser }) => {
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
    let alice = await member("alice");
    const context = alice.context(), bob = await member("bob"), waiting = await member("attente");
    const account = base + "/parametres/compte";
    const original = await sharp({ create: { width: 9, height: 7, channels: 3, background: "blue" } }).png().toBuffer();
    await alice.goto(base + "/bibliotheque-medias");
    await alice.getByLabel("Ajouter une photo").setInputFiles({ name: "original-test.png", mimeType: "image/png", buffer: original });
    await alice.getByRole("button", { name: "Ajouter à ma bibliothèque" }).click();
    await expect(alice.getByRole("link", { name: "original-test.png" })).toBeVisible();

    const post = await db.nodeFriendsPublication.create({ data: {
      authorId: people.alice.id, audience: "FRIENDS", body: "Mon propre texte.",
    } });
    await db.nodeFriendsPublicationComment.create({ data: { publicationId: post.id, authorId: people.alice.id, body: "Mon commentaire" } });
    await db.nodeFriendsPublicationComment.create({ data: { publicationId: post.id, authorId: people.bob.id, body: "Commentaire du tiers" } });
    await db.nodeFriendsProfileDetails.create({ data: {
      userId: people.alice.id, displayName: "Fiche locale", bio: "Ma bio", city: "Nice", interests: ["VR"],
      coverKey: "nodefriends/profils/clé-interne-ne-pas-exporter",
    } });
    await db.nodeFriendsAccountPreference.create({ data: { userId: people.alice.id, shortsAutoplay: false } });
    await alice.goto(account);
    expect(await db.nodeFriendsExport.count({ where: { userId: people.alice.id } })).toBe(0);
    const section = (p: typeof alice) => p.getByRole("region", { name: "Télécharger mes données" });
    const paused = once(child, "message");
    child.send("export-pause");
    await paused;
    await Promise.all([
      alice.waitForResponse(r => r.request().method() === "POST"),
      section(alice).getByRole("button", { name: "Préparer mon ZIP" }).click(),
    ]);
    await expect.poll(async () => (await db.nodeFriendsExport.findUnique({ where: { userId: people.alice.id } }))?.state)
      .toBe("PROCESSING");
    await expect(section(alice).getByRole("status")).toContainText("Préparation en cours.");
    await expect(section(alice).getByRole("link", { name: "Télécharger mon ZIP", exact: true })).toHaveCount(0);
    await alice.close();
    const released = once(child, "message");
    child.send("export-release");
    await released;
    alice = await context.newPage();
    await alice.goto(account);
    const ready = section(alice).getByRole("link", { name: "Télécharger mon ZIP", exact: true });
    await expect(ready).toBeVisible({ timeout: 10_000 });
    const job = await db.nodeFriendsExport.findUniqueOrThrow({ where: { userId: people.alice.id } });
    expect(job.state).toBe("READY");
    expect(job.sessionHash).toBeNull();
    expect(job.expiresAt!.getTime() - job.readyAt!.getTime()).toBe(86_400_000);
    const path = (await ready.getAttribute("href"))!;
    expect((await bob.request.get(base + path)).status()).toBe(404);
    const guest = await browser.newContext({ ignoreHTTPSErrors: true });
    contexts.push(guest);
    expect((await guest.request.get(base + path)).status()).toBe(404);

    function zipFiles(bytes: Buffer): Record<string, string> {
      return JSON.parse(execFileSync("python3", ["-c", `
import zipfile,io,sys,json,base64
with zipfile.ZipFile(io.BytesIO(sys.stdin.buffer.read())) as z:
 assert z.testzip() is None
 print(json.dumps({n:base64.b64encode(z.read(n)).decode() for n in z.namelist()}))
`], { input: bytes, encoding: "utf8" }));
    }
    function zipJson(files: Record<string, string>, name: string) {
      return JSON.parse(Buffer.from(files[name], "base64").toString("utf8"));
    }
    const [download] = await Promise.all([alice.waitForEvent("download"), ready.click()]);
    expect(download.suggestedFilename()).toBe("nodefriends-donnees.zip");
    const all = zipFiles(await readFile(await download.path()));
    const local = zipJson(all, "nodefriends.json");
    expect(local.publications).toHaveLength(1);
    expect(local.publications[0].body).toBe("Mon propre texte.");
    expect(local.commentaires.map((it: { body: string }) => it.body)).toEqual(["Mon commentaire"]);
    expect(local.reglages.shortsAutoplay).toBe(false);
    expect(local.profil).toEqual({ displayName: "Fiche locale", bio: "Ma bio", city: "Nice", interests: ["VR"] });
    expect(JSON.stringify(local)).not.toContain("clé-interne-ne-pas-exporter");
    expect(local.medias[0].fileName).toBe("original-test.png");
    expect(Buffer.from(all[local.medias[0].fichier], "base64")).toEqual(original);
    const chat = zipJson(all, "messenger/messages.json");
    expect(chat.map((msg: { direction: string }) => msg.direction)).toEqual(["received", "sent"]);
    expect(Buffer.from(all[chat[0].photo], "base64")).toEqual(Buffer.from([82, 73, 70, 70, 0, 255, 1, 5]));
    expect(chat[1].photo).toBeNull();
    expect(zipJson(all, "manifeste.json").messenger).toEqual({ statut: "complet", messages: 2, photos: 1 });
    expect(JSON.stringify(local)).not.toContain("objectKey");

    async function partial(page: typeof alice, reason: string) {
      await page.goto(account);
      await section(page).getByRole("button", { name: "Préparer mon ZIP" }).click();
      const link = section(page).getByRole("link", { name: "Télécharger le ZIP NodeFriends sans Messenger" });
      await expect(link).toBeVisible({ timeout: 10_000 });
      await expect(section(page).getByRole("alert")).toContainText("Messages et photos Messenger non inclus.");
      const r = await page.request.get(base + await link.getAttribute("href"));
      expect(r.headers()["cache-control"]).toContain("no-store");
      expect(r.ok()).toBe(true);
      const files = zipFiles(await r.body());
      expect(Object.keys(files).some(name => name.startsWith("messenger/"))).toBe(false);
      expect(zipJson(files, "manifeste.json").messenger).toMatchObject({ statut: "non_inclus", raison: reason });
    }

    await db.nodeFriendsExport.update({ where: { id: job.id }, data: { expiresAt: new Date(Date.now() - 1_000) } });
    expect((await alice.request.get(base + path)).status()).toBe(404);
    await partial(bob, "interrupted");
    await partial(waiting, "waitlist");
    const ipc = once(child, "message");
    child.send("export-stats");
    const [stats] = await ipc as [{ deleted: number; pages: number; history: number }];
    expect(stats.deleted).toBe(1);
    expect(stats.history).toBe(0);
    expect(stats.pages).toBe(5);
    expect((await db.nodeFriendsExport.findUniqueOrThrow({ where: { id: job.id } })).objectKey).toBeNull();
  } finally {
    await Promise.allSettled(contexts.map(context => context.close()));
    if (child.connected) child.disconnect();
    await childExit;
    await db.$disconnect();
  }
});

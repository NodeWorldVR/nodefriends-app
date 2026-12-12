import sharp from "sharp";
import { execFileSync, fork } from "node:child_process";
import { once } from "node:events";
import { expect, test } from "@playwright/test";
import { nodeFriendsSessionCookie } from "../../app/sessions/cookies.server";
import { createNodeFriendsDb } from "../../app/sessions/prisma.server";
import { createRenewableSessionStore } from "../../app/sessions/renewable-store.server";

test("T-23 / T-32 · alternatives des médias et sous-titres privés", async ({ browser }) => {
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
  let owner: string | null = null;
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
    owner = people.alice.id;
    const author = await member("alice");
    const anonymous = await browser.newContext({ ignoreHTTPSErrors: true });
    contexts.push(anonymous);
    const publicPage = await anonymous.newPage();
    await author.goto(base + "/bibliotheque-medias");
    const img = await sharp({ create: { width: 8, height: 8, channels: 3, background: "blue" } }).png().toBuffer();
    await author.getByLabel("Ajouter une photo").setInputFiles({ name: "accessible.png", mimeType: "image/png", buffer: img });
    await author.getByRole("button", { name: "Ajouter à ma bibliothèque" }).click();
    await expect(author.getByRole("link", { name: "accessible.png", exact: true })).toBeVisible();

    const audio = execFileSync("ffmpeg", ["-v", "error", "-f", "lavfi", "-i", "sine=frequency=600:duration=1", "-c:a", "libmp3lame", "-f", "mp3", "pipe:1"]);
    const mp4 = (size: string) => execFileSync("ffmpeg", ["-v", "error", "-f", "lavfi", "-i", "color=c=blue:size=" + size + ":rate=8",
      "-t", "1", "-threads", "1", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-movflags", "frag_keyframe+empty_moov", "-f", "mp4", "pipe:1"]);
    async function upload(kind: string, file: string, mimeType: string, buffer: Buffer) {
      await author.getByLabel("Type de média").selectOption(kind);
      await author.getByLabel("Fichier audio ou vidéo").setInputFiles({ name: file, mimeType, buffer });
      await author.getByRole("button", { name: "Importer ce média" }).click();
      await expect(author.getByRole("link", { name: file, exact: true })).toBeVisible();
    }
    await upload("musique", "accessible.mp3", "audio/mpeg", audio);
    await upload("video", "accessible.mp4", "video/mp4", mp4("256x144"));
    await upload("short", "vertical.mp4", "video/mp4", mp4("144x256"));

    await author.goto(base + "/publications/creer");
    await author.getByLabel("Audience").selectOption("PUBLIC");
    for (const file of ["accessible.png", "accessible.mp3", "accessible.mp4"]) await author.getByRole("button", { name: "Ajouter " + file, exact: true }).click();
    const reminder = author.getByText(/Certains médias n’ont pas encore de texte alternatif/);
    await expect(reminder).toBeVisible();
    await author.getByLabel("Texte alternatif pour accessible.png").fill("Un carré bleu.");
    await author.getByLabel("Transcription pour accessible.mp3").fill("Un signal sonore continu.");
    async function captions(language: string, words: string) {
      await author.getByLabel("Langue des sous-titres").fill(language);
      await author.getByLabel("Importer un fichier WebVTT").setInputFiles({ name: language + ".vtt", mimeType: "text/vtt",
        buffer: Buffer.from("WEBVTT\n\n00:00.000 --> 00:01.000\n" + words + "\n") });
      await expect(author.getByRole("button", { name: "Retirer la piste " + language })).toBeVisible();
    }
    await captions("fr", "Bonjour.");
    await test.step("T-23.02 · une piste invalide ne fait perdre ni les médias ni les alternatives valides", async () => {
      const body = author.getByLabel("Texte de la publication");
      await body.fill("Alternatives de la publication.");
      await author.getByLabel("Langue des sous-titres").fill("en");
      await author.getByLabel("Importer un fichier WebVTT").setInputFiles({
        name: "invalide.vtt", mimeType: "text/vtt", buffer: Buffer.from("WEBVTT\n\nRepères invalides"),
      });
      const subtitles = author.getByRole("group", { name: "Sous-titres pour accessible.mp4", exact: true });
      await expect(subtitles.getByRole("alert")).toContainText("Ce fichier WebVTT ne peut pas être lu");
      await expect(subtitles.getByRole("listitem")).toHaveCount(1);
      await expect(subtitles.getByRole("button", { name: "Retirer la piste fr" })).toBeVisible();
      await expect(author.getByLabel("Texte alternatif pour accessible.png")).toHaveValue("Un carré bleu.");
      await expect(author.getByLabel("Transcription pour accessible.mp3")).toHaveValue("Un signal sonore continu.");
      await expect(body).toHaveValue("Alternatives de la publication.");
    });
    await captions("en", "Hello.");
    await expect(reminder).toHaveCount(0);
    await author.getByRole("button", { name: "Enregistrer le brouillon", exact: true }).click();
    await expect(author).toHaveURL(/brouillon=/);
    await author.reload();
    await expect(author.getByLabel("Texte alternatif pour accessible.png")).toHaveValue("Un carré bleu.");
    await expect(author.getByRole("button", { name: "Retirer la piste fr" })).toBeVisible();
    await expect(author.getByRole("button", { name: "Retirer la piste en" })).toBeVisible();
    await author.getByRole("button", { name: "Publier", exact: true }).click();
    await expect(author).toHaveURL(/\/publications\/[a-f0-9-]+$/);
    const post = author.url();
    const publicId = new URL(post).pathname.split("/").at(-1)!;
    await publicPage.goto(post);
    await expect(publicPage.getByRole("img", { name: "Un carré bleu." })).toBeVisible();
    await publicPage.getByRole("button", { name: "Média suivant" }).click();
    await publicPage.getByText("Lire la transcription", { exact: true }).click();
    await expect(publicPage.getByText("Un signal sonore continu.")).toBeVisible();
    await publicPage.getByRole("button", { name: "Média suivant" }).click();
    const tracks = publicPage.locator("video track");
    await expect(tracks).toHaveCount(2);
    const french = await publicPage.locator('track[srclang="fr"]').getAttribute("src");
    expect(french).toBeTruthy();
    const response = await publicPage.request.get(base + french);
    expect(response.ok()).toBe(true);
    expect(response.headers()["content-type"]).toContain("text/vtt");
    expect(response.headers()["cache-control"]).toContain("no-store");
    expect(await response.text()).toContain("Bonjour.");
    await db.nodeFriendsPublishedMedia.update({ where: { publicationId_position: { publicationId: publicId, position: 3 } }, data: { hiddenByReportId: publicId } });
    expect((await publicPage.request.get(base + french)).status()).toBe(404);
    await db.nodeFriendsPublishedMedia.update({ where: { publicationId_position: { publicationId: publicId, position: 3 } }, data: { hiddenByReportId: null } });

    async function switchLanguages(player: ReturnType<typeof publicPage.locator>, expected: Record<string, string>) {
      await expect(player.locator("track")).toHaveCount(Object.keys(expected).length);
      for (const [language, text] of Object.entries(expected)) {
        await player.evaluate((element: HTMLVideoElement, code) => {
          for (const track of Array.from(element.textTracks)) track.mode = track.language === code ? "showing" : "disabled";
        }, language);
        await expect.poll(() => player.evaluate((element: HTMLVideoElement) => {
          const tracks = Array.from(element.textTracks).filter(track => track.mode === "showing");
          return tracks.map(track => ({ language: track.language, text: (track.cues?.[0] as VTTCue | undefined)?.text }));
        })).toEqual([{ language, text }]);
      }
      await player.evaluate((element: HTMLVideoElement) => { for (const track of Array.from(element.textTracks)) track.mode = "disabled"; });
      expect(await player.evaluate((element: HTMLVideoElement) => Array.from(element.textTracks).some(track => track.mode !== "disabled"))).toBe(false);
    }
    await switchLanguages(publicPage.locator("video"), { fr: "Bonjour.", en: "Hello." });

    await author.goto(post + "/modifier");
    await author.getByLabel("Audience").selectOption("FRIENDS");
    await author.getByLabel("Texte alternatif pour accessible.png").fill("Un carré bleu vif.");
    await author.getByRole("button", { name: "Enregistrer la modification" }).click();
    await expect(author).toHaveURL(post);
    expect((await publicPage.request.get(base + french)).status()).toBe(404);
    await expect(author.getByRole("img", { name: "Un carré bleu vif." })).toBeVisible();

    await author.goto(base + "/publications/creer");
    await author.getByRole("button", { name: "Ajouter vertical.mp4", exact: true }).click();
    await captions("fr", "Short sous-titré.");
    await captions("en", "Captioned Short.");
    await author.getByRole("button", { name: "Publier", exact: true }).click();
    await expect(author).toHaveURL(/\/publications\/[a-f0-9-]+$/);
    await author.goto(base + "/fil?mode=shorts");
    await switchLanguages(author.locator(".feed-shorts video"), { fr: "Short sous-titré.", en: "Captioned Short." });
    const shortTrack = await author.locator('.feed-shorts track[srclang="fr"]').getAttribute("src");
    expect((await author.request.get(base + shortTrack)).ok()).toBe(true);
    expect((await publicPage.request.get(base + shortTrack)).status()).toBe(404);
    const original = await db.nodeFriendsMedia.findFirstOrThrow({ where: { ownerId: owner, fileName: "accessible.mp4" } });
    expect(original.objectKey).not.toContain("published");
  } finally {
    for (const context of contexts) await context.close();
    child.kill();
    await childExit;
    try {
      if (owner) {
        await db.nodeFriendsPublicationDraft.deleteMany({ where: { authorId: owner } });
        await db.nodeFriendsPublication.deleteMany({ where: { authorId: owner } });
        await db.nodeFriendsMedia.deleteMany({ where: { ownerId: owner } });
      }
    } finally { await db.$disconnect(); }
  }
});

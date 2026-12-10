import { fork, execFileSync } from "node:child_process";
import { once } from "node:events";
import { randomBytes } from "node:crypto";
import { test, expect, devices } from "@playwright/test";

const client = process.env.NODEFRIENDS_RENDER_TEST_CLIENT;
test.skip(!client, "Nécessite le front NodeWorld préparé par build-demo-render-front.");
test("démo Render : accès privé et vrai login sur un même lien mobile", async ({ browser }) => {
  test.setTimeout(60_000);
  const database = process.env.NODEFRIENDS_DEMO_DATABASE_URL!;
  execFileSync(process.execPath, ["node_modules/prisma/build/index.js", "migrate", "deploy"], {
    env: { ...process.env, NODEFRIENDS_DATABASE_URL: database }, stdio: "ignore",
  });
  const origin = "https://127.0.0.1:55831", password = randomBytes(32).toString("base64url");
  const child = fork("tests/fixtures/friends-ssr.mjs", [], { stdio: ["ignore", "inherit", "inherit", "ipc"], env: {
    PATH: process.env.PATH, NODE_ENV: "production", PORT: "55831",
    NODEFRIENDS_HOSTED_ORIGIN: origin, NODEFRIENDS_HOSTED_TEST: "1",
    NODEFRIENDS_DEMO_ACCESS_PASSWORD: password, NODEWORLD_DEMO_CLIENT: client,
    NODEFRIENDS_DATABASE_URL: database, NODEFRIENDS_DEMO_DATABASE_URL: database,
    NODEFRIENDS_DEMO_FIXTURE: "1", NODEFRIENDS_MODERATION_FIXTURE: "1",
    NODEFRIENDS_DM_FIXTURE: "1", NODEFRIENDS_MENTIONS_FIXTURE: "1",
    NODEFRIENDS_SESSION_KEY: randomBytes(32).toString("base64url"),
    NODEFRIENDS_OIDC_TRANSACTION_SECONDS: "300", COGNITO_REFRESH_TOKEN_VALIDITY_SECONDS: "28800",
    COGNITO_CLIENT_AUTH_METHOD: "none", COGNITO_ISSUER: "https://nodeworld.example/issuer",
    COGNITO_WEB_CLIENT_ID: "demo-local", NODEWORLD_API_URL: "https://nodeworld.example/",
  }});
  const done = once(child, "exit");
  try {
    await Promise.race([once(child, "message"), done.then(() => { throw Error("Serveur de démo arrêté."); })]);
    const context = await browser.newContext({ ...devices["Pixel 7"], ignoreHTTPSErrors: true });
    try {
      const external: string[] = [];
      await context.route("**/*", route => {
        if (new URL(route.request().url()).origin === origin) return route.continue();
        external.push(route.request().url()); return route.abort();
      });
      const page = await context.newPage();
      expect((await context.request.get(origin + "/__health")).status()).toBe(200);
      expect((await context.request.get(origin + "/NodeWorldLogo_white.png")).status()).toBe(401);
      expect((await context.request.post(origin + "/__demo/cognito", { data: {} })).status()).toBe(401);
      expect((await context.request.post(origin + "/__access", { form: { password } })).status()).toBe(403);
      await context.addCookies([
        { url: origin, name: "__Host-nodefriends_session", value: "obsolete", secure: true },
        { url: origin, name: "__Host-nodefriends_oidc", value: "obsolete", secure: true },
      ]);
      await page.goto(origin);
      await page.evaluate(() => {
        localStorage.setItem("nodefriends:test-retained", "keep");
        localStorage.setItem("CognitoIdentityServiceProvider.demo-local.LastAuthUser", "obsolete");
      });
      await page.getByLabel("Code d’accès").fill("code incorrect");
      await page.getByRole("button", { name: "Ouvrir la démo" }).click();
      await expect(page.getByText("Code incorrect.", { exact: true })).toBeVisible();
      await page.getByLabel("Code d’accès").fill(password);
      await page.getByRole("button", { name: "Ouvrir la démo" }).click();
      await expect(page.getByRole("link", { name: "Connexion", exact: true }).first()).toBeVisible();
      expect((await context.cookies()).find(cookie => cookie.name === "__Host-nodefriends_session")).toBeUndefined();
      expect((await context.cookies()).find(cookie => cookie.name === "__Host-nodefriends_oidc")).toBeUndefined();
      await page.goto(origin + "/auth/start");
      await expect(page).toHaveURL(/\/login\?/);
      expect(await page.evaluate(() => localStorage.getItem("nodefriends:test-retained"))).toBe("keep");
      expect(await page.evaluate(() => localStorage.getItem("CognitoIdentityServiceProvider.demo-local.LastAuthUser"))).toBeNull();
      await page.locator("#email").fill("alice@example.test");
      await page.locator("#password").fill("Demo-NodeFriends-2026!");
      await page.locator("form button[type=submit]").click();
      await expect(page).toHaveURL(/\/bienvenue(?:[/?]|$)/, { timeout: 15_000 });
      expect(new URL(page.url()).origin).toBe(origin);
      await page.goto(origin + "/fil");
      await expect(page.getByText("Bienvenue dans la démo NodeFriends ! Ce contenu est fictif.")).toBeVisible();
      const post = page.locator("article.feed-post").last();
      const actions = post.getByRole("group", { name: "Actions de la publication" });
      const react = actions.getByRole("button", { name: "Réagir" });
      const share = actions.locator("summary").filter({ hasText: "Partager" });
      const save = actions.getByRole("checkbox", { name: "Enregistrer" })
        .or(actions.getByRole("button", { name: "Enregistrer" }));
      for (const control of [react, share, save]) await expect(control).toBeVisible();
      const boxes = await Promise.all([react, share, save].map(control => control.boundingBox()));
      expect(boxes.every(box => box && box.width >= 44 && box.height >= 44)).toBe(true);
      expect(Math.max(...boxes.map(box => box!.y)) - Math.min(...boxes.map(box => box!.y))).toBeLessThan(3);
      await react.click();
      await expect(actions.getByRole("group", { name: "Choisir une réaction" })).toBeVisible();
      await page.keyboard.press("Escape");
      await share.click();
      await expect(actions.getByRole("button", { name: "Copier le lien" })).toBeVisible();
      await page.getByRole("link", { name: "Galerie", exact: true }).click();
      const tile = page.getByRole("link", { name: /Ouvrir la publication.*tram jaune à Lisbonne/ });
      await expect(tile).toBeVisible();
      await expect.poll(() => tile.locator("img").evaluate(img => img instanceof HTMLImageElement && img.complete && img.naturalWidth > 0)).toBe(true);
      await tile.click();
      await expect(page.getByText("Dernier tram à Lisbonne.", { exact: true })).toBeVisible();
      expect(external).toEqual([]);
    } finally { await context.close(); }
  } finally { if (child.connected) child.disconnect(); await done; }
});

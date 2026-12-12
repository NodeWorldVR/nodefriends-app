import { fork, execFileSync } from "node:child_process";
import { once } from "node:events";
import { randomBytes } from "node:crypto";
import { test, expect, devices } from "@playwright/test";

const client = process.env.NODEFRIENDS_RENDER_TEST_CLIENT;
test.skip(!client, "Nécessite le front NodeWorld préparé par build-demo-render-front.");
test("démo Render : accès privé et vrai login sur un même lien mobile", async ({ browser }) => {
  test.setTimeout(100_000);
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
    NODEFRIENDS_FEED_PERSONALIZATION: "1", NODEFRIENDS_DEMO_RANKING_CASE: "1",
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
      await page.addInitScript(() => Object.defineProperty(window, "LanguageModel", { value: undefined, configurable: true }));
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
      const tile = page.getByRole("link", { name: /tram jaune à Lisbonne.*Dernier tram à Lisbonne/ });
      await expect(tile).toBeVisible();
      await expect.poll(() => tile.locator("img").evaluate(img => img instanceof HTMLImageElement && img.complete && img.naturalWidth > 0)).toBe(true);
      await tile.click();
      await expect(page.getByText("Dernier tram à Lisbonne.", { exact: true })).toBeVisible();
      const prefix = "nodefriends:feed:history:v1:14a6dd50-6207-4755-843b-46d2080ed030";
      expect(await page.evaluate(key => localStorage.getItem(key), prefix)).toBeNull();
      await page.goto(origin + "/parametres/fil");
      const personalize = page.getByRole("checkbox", { name: "Personnaliser le fil", exact: true });
      await expect(personalize).not.toBeChecked();
      await personalize.check();
      await page.goto(origin + "/publications/2045b116-dbc8-4ded-a47c-f9d779bf57f1");
      await expect.poll(() => page.evaluate(key => JSON.parse(localStorage.getItem(key) ?? "[]").length, prefix)).toBe(1);
      await page.goto(origin + "/parametres/fil");
      await expect(page.getByText("1/10 contenus distincts consultés. Le fil reste chronologique.", { exact: true })).toBeVisible();

      await page.goto(origin + "/parametres/intelligence-artificielle");
      await expect(page.getByRole("button", { name: "Télécharger le modèle", exact: true })).toBeDisabled();
      await expect(page.locator("details.local-ai-conditions")).toHaveAttribute("open", "");
      await expect(page.getByText("Chrome sur Android et iOS n’est pas pris en charge.", { exact: true })).toBeVisible();

      // Simulated Prompt API in the next document, not a claim about a physical Android.
      await page.addInitScript(() => {
        Object.defineProperty(window, "LanguageModel", { configurable: true, value: {
          availability: async () => localStorage.getItem("test-model-ready") ? "available" : "downloadable",
          async create({ monitor }: { monitor?: (events: EventTarget) => void }) {
            localStorage.setItem("test-model-ready", "true");
            monitor?.(new EventTarget());
            return {
              destroy() {},
              async prompt(input: string) {
                const payload = JSON.parse(input.slice(input.indexOf("\n") + 1));
                const mode = new URL(location.href).searchParams.get("mode") ?? "classique";
                localStorage.setItem("test-ranked-" + mode, String(payload.contenus.length));
                return JSON.stringify(payload.contenus.map((item: { numero: number }) => item.numero).reverse());
              },
            };
          },
        } });
      });
      await page.reload();
      const download = page.getByRole("button", { name: "Télécharger le modèle", exact: true });
      await expect(download).toBeEnabled();
      await expect(page.locator("details.local-ai-conditions")).not.toHaveAttribute("open", "");
      expect(await page.evaluate(() => localStorage.getItem("test-model-ready"))).toBeNull();
      await download.click();
      await expect(page.getByText("Modèle prêt", { exact: true })).toBeVisible();
      await page.getByRole("checkbox", { name: "Affiner la mise en avant avec l’IA locale" }).check();

      await page.goto(origin + "/fil");
      expect(await page.evaluate(() => localStorage.getItem("test-ranked-classique"))).toBeNull();
      await page.evaluate(key => {
        localStorage.setItem(key, JSON.stringify(Array.from({ length: 10 }, (_, i) => ({
          id: "14a6dd50-6207-4755-843b-" + String(i).padStart(12, "0"), viewedAt: Date.now(), topics: ["astronomie"],
        }))));
      }, prefix);
      for (const [mode, selector, count] of [
        ["classique", "article.feed-post", 5], ["galerie", ".feed-mosaic li", 2], ["shorts", ".shorts-clip", 2],
      ] as const) {
        const path = origin + "/fil?mode=" + mode;
        const idList = () => page.locator(selector).evaluateAll(rows => rows.map(row => row.getAttribute("data-publication")));
        await page.evaluate(key => {
          localStorage.setItem(key + ":choices", JSON.stringify({ enabled: true, refine: false }));
        }, prefix);
        await page.goto(path);
        await expect(page.locator(selector)).toHaveCount(count);
        await expect(page.locator(selector).first()).toContainText(mode === "galerie" ? "" : "astronomie");
        if (mode === "galerie") await expect(page.locator(selector).first().locator("a")).toHaveAttribute("aria-label", /astronomie/i);
        const before = await idList();
        expect(new Set(before).size).toBe(count);
        await page.evaluate(key => {
          localStorage.setItem(key + ":choices", JSON.stringify({ enabled: true, refine: true }));
        }, prefix);
        await page.goto(path);
        await expect.poll(idList).toEqual([...before].reverse());
        await expect.poll(() => page.evaluate(name => localStorage.getItem("test-ranked-" + name), mode)).toBe(String(count));
      }
      // Capture the chronological order, then leave both ranking paths open during erasure.
      const classicIds = (view: typeof page) => view.locator("article.feed-post")
        .evaluateAll(rows => rows.map(row => row.getAttribute("data-publication")));
      const feedUrl = origin + "/fil";
      await page.evaluate(key => {
        localStorage.setItem(key + ":choices", JSON.stringify({ enabled: false, refine: false }));
      }, prefix);
      await page.goto(feedUrl);
      const chronological = await classicIds(page);
      expect(chronological).toHaveLength(5);
      await page.evaluate(key => {
        const history = JSON.parse(localStorage.getItem(key) ?? "[]") as { id: string; viewedAt: number }[];
        localStorage.setItem(key, JSON.stringify(history.map(view => ({ ...view, topics: ["fictif"] }))));
        localStorage.setItem(key + ":choices", JSON.stringify({ enabled: true, refine: true }));
      }, prefix);

      const simpleFeed = await context.newPage(); // No injected model in this tab.
      await simpleFeed.goto(feedUrl);
      await expect(simpleFeed.locator("article.feed-post").first()).toContainText("Ce contenu est fictif.");
      const baselineOrder = await classicIds(simpleFeed);
      expect(baselineOrder).not.toEqual(chronological);

      await page.goto(feedUrl);
      await expect.poll(() => classicIds(page)).toEqual([...baselineOrder].reverse());

      const settings = await context.newPage();
      await settings.goto(origin + "/parametres/fil");
      const choice = settings.getByRole("checkbox", { name: "Personnaliser le fil", exact: true });
      await expect(choice).toBeChecked();
      await settings.getByRole("button", { name: "Effacer l’historique sur cet appareil" }).click();
      await expect(choice).toBeChecked();
      await expect(settings.getByText("0/10 contenus distincts consultés. Le fil reste chronologique.", { exact: true })).toBeVisible();
      expect(await settings.evaluate(key => localStorage.getItem(key), prefix)).toBeNull();
      await expect.poll(() => classicIds(simpleFeed)).toEqual(chronological);
      await expect.poll(() => classicIds(page)).toEqual(chronological);
      await settings.close();
      await simpleFeed.close();
      expect(external).toEqual([]);
    } finally { await context.close(); }
  } finally { if (child.connected) child.disconnect(); await done; }
});

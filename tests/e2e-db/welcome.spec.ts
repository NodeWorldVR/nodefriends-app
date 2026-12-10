import { fork } from "node:child_process";
import { once } from "node:events";
import { expect, test } from "@playwright/test";
import { createNodeFriendsDb } from "../../app/sessions/prisma.server";
import { nodeFriendsSessionCookie } from "../../app/sessions/cookies.server";
import { createRenewableSessionStore } from "../../app/sessions/renewable-store.server";

test("T-37 · bienvenue unique avec le fil et, si permis, le lien d’origine", async ({ browser }) => {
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
  try {
    const [ready] = await Promise.race([
      once(child, "message"), childExit.then(([exitCode]) => { throw new Error("SSR arrêté : " + exitCode); }),
    ]);
    const { port, people } = ready as { port: number; people: Record<"alice" | "bob" | "attente", { id: string }> };
    const base = `https://127.0.0.1:${port}`;
    const welcome = base + "/bienvenue";
    const store = createRenewableSessionStore(db, key);
    users = Object.values(people).map(person => person.id);
    await db.nodeFriendsBetaInvite.createMany({ data: users.map(userId => ({ userId })) });
    async function signIn(name: keyof typeof people, target: string, mobile = false) {
      const session = await store.issueFromLogin(people[name].id, {
        issuer: "https://nodeworld.example/issuer", subject: name,
        idToken: "friend-fixture-" + name, refreshToken: "local-only",
        idTokenExpiresAt: new Date(Date.now() + 120_000),
      }, new Date(Date.now() + 180_000), target);
      const context = await browser.newContext({ ignoreHTTPSErrors: true,
        ...(mobile ? { viewport: { width: 393, height: 852 }, isMobile: true, hasTouch: true } : {}),
      });
      contexts.push(context);
      const header = await nodeFriendsSessionCookie.serialize(session.token);
      const value = header.split(";", 1)[0].slice(nodeFriendsSessionCookie.name.length + 1);
      await context.addCookies([{ name: nodeFriendsSessionCookie.name, value, url: base, secure: true, httpOnly: true }]);
      return { page: await context.newPage(), firstLogin: session.firstLogin };
    }
    const guest = await browser.newContext({ ignoreHTTPSErrors: true });
    contexts.push(guest);
    expect((await guest.request.get(welcome, { maxRedirects: 0 })).status()).toBe(302);
    const heading = "Bienvenue sur NodeFriends", feed = "Aller au fil d’actualité", resume = "Reprendre le lien";
    const target = "/recherche?q=alice";
    const pair = await Promise.all([signIn("attente", target, true), signIn("attente", target, true)]);
    expect(pair.map(result => result.firstLogin).sort()).toEqual([false, true]);
    const [first, later] = [pair.find(result => result.firstLogin)!.page, pair.find(result => !result.firstLogin)!.page];
    const result = await first.goto(welcome);
    expect(result?.headers()["cache-control"]).toContain("no-store");
    await expect(first.getByRole("heading", { name: heading })).toBeVisible();
    await expect(first.getByRole("button", { name: feed })).toBeInViewport();
    await expect(first.getByRole("button", { name: resume })).toBeInViewport();
    await later.goto(welcome);
    await expect(later).toHaveURL(base + "/fil");

    await first.getByRole("button", { name: feed }).focus();
    await first.keyboard.press("Tab");
    await expect(first.getByRole("button", { name: resume })).toBeFocused();
    await first.keyboard.press("Enter");
    await expect(first).toHaveURL(base + target);
    await first.goto(welcome);
    await expect(first).toHaveURL(base + "/fil");
    await expect(first.getByRole("heading", { name: heading })).toHaveCount(0);

    const normal = await signIn("alice", "/fil");
    // T-37.03 : navigateur sans modèle local, notifications refusées,
    // localisation et carnet inaccessibles. Aucune API ne doit être sollicitée.
    await normal.page.context().addInitScript(() => {
      Object.defineProperty(window, "LanguageModel", { value: undefined, configurable: true });
      const calls: string[] = [];
      Object.defineProperty(window, "__welcomePermissionCalls", { value: calls });
      Object.defineProperty(Notification, "permission", { get: () => "denied", configurable: true });
      Object.defineProperty(Notification, "requestPermission", { value: async () => { calls.push("notifications"); return "denied"; } });
      Object.defineProperty(navigator, "contacts", { value: { select: async () => {
        calls.push("contacts"); throw new DOMException("Refusé", "NotAllowedError");
      } } });
      Object.defineProperty(navigator.geolocation, "getCurrentPosition", { value: () => { calls.push("geolocation"); } });
    });
    const checkPermissions = async () => expect(await normal.page.evaluate(() => ({
      calls: Reflect.get(window, "__welcomePermissionCalls"),
      notification: Notification.permission, model: Reflect.get(window, "LanguageModel") !== undefined,
    }))).toEqual({ calls: [], notification: "denied", model: false });
    await normal.page.goto(welcome);
    await expect(normal.page.getByRole("button", { name: resume })).toHaveCount(0);
    await checkPermissions();
    await normal.page.getByRole("button", { name: feed }).click();
    await expect(normal.page).toHaveURL(base + "/fil");
    await expect(normal.page.getByText("Aucune publication pour le moment.")).toBeVisible();
    await checkPermissions();
    const modes = normal.page.getByRole("navigation", { name: "Modes du fil" });
    await modes.getByRole("link", { name: "Galerie" }).click();
    await expect(normal.page.getByText("Aucune publication avec des médias pour le moment.")).toBeVisible();
    await checkPermissions();
    await modes.getByRole("link", { name: "Shorts" }).click();
    await expect(normal.page.getByText("Aucun Short pour le moment.")).toBeVisible();
    await checkPermissions();

    await test.step("T-41.01 · le lancement n’expose aucun modèle, même si le navigateur en propose un", async () => {
      // Installer un espion dans un contexte où la Prompt API pourrait annoncer « disponible ».
      const supported = await signIn("alice", "/fil");
      await supported.page.context().addInitScript(() => {
        const calls: string[] = [];
        Object.defineProperty(window, "__promptApiCalls", { value: calls });
        Object.defineProperty(window, "LanguageModel", { value: {
          availability: async () => { calls.push("availability"); return "available"; },
          create: async () => { calls.push("create"); throw new Error("Un modèle ne doit pas être chargé."); },
        } });
      });
      // Vérifier aussi les pages des paramètres, pas seulement la bienvenue.
      for (const path of ["/parametres/compte", "/parametres/confidentialite", "/parametres/apparence", "/parametres/notifications"]) {
        await supported.page.goto(base + path);
        await expect(supported.page.getByRole("navigation", { name: "Paramètres" })).toBeVisible();
        await expect(supported.page.getByText(/Intelligence artificielle|Télécharger le modèle/i)).toHaveCount(0);
        expect(await supported.page.evaluate(() => Reflect.get(window, "__promptApiCalls"))).toEqual([]);
      }
      await supported.page.goto(base + "/fil");
      await expect(supported.page.getByRole("navigation", { name: "Modes du fil" }).getByRole("link")).toHaveText(["Classique", "Galerie", "Shorts"]);
      const modes = supported.page.getByRole("navigation", { name: "Modes du fil" });
      await modes.getByRole("link", { name: "Galerie" }).click();
      await expect(supported.page.getByText("Aucune publication avec des médias pour le moment.")).toBeVisible();
      await modes.getByRole("link", { name: "Shorts" }).click();
      await expect(supported.page.getByText("Aucun Short pour le moment.")).toBeVisible();
      expect(await supported.page.evaluate(() => Reflect.get(window, "__promptApiCalls"))).toEqual([]);
    });

    const post = await db.nodeFriendsPublication.create({ data: {
      authorId: people.bob.id, audience: "PUBLIC", body: "Contenu local de la recette",
    } });
    const lost = await signIn("bob", "/publications/" + post.id);
    await lost.page.goto(welcome);
    await expect(lost.page.getByRole("button", { name: resume })).toBeVisible();
    await db.nodeFriendsPublication.update({ where: { id: post.id }, data: { removedAt: new Date() } });
    await lost.page.getByRole("button", { name: resume }).click();
    await expect(lost.page).toHaveURL(base + "/fil");
    await expect(lost.page.getByText("Contenu local de la recette")).toHaveCount(0);
  } finally {
    for (const context of contexts) await context.close();
    if (users.length) {
      await db.nodeFriendsPublication.deleteMany({ where: { authorId: { in: users } } });
      await db.nodeFriendsSession.deleteMany({ where: { userId: { in: users } } });
      await db.nodeFriendsFirstLogin.deleteMany({ where: { userId: { in: users } } });
      await db.nodeFriendsBetaInvite.deleteMany({ where: { userId: { in: users } } });
    }
    child.disconnect();
    await childExit;
    await db.$disconnect();
  }
});

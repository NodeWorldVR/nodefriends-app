import { randomUUID } from "node:crypto";
import { fork } from "node:child_process";
import { once } from "node:events";
import { expect, test } from "@playwright/test";
import { nodeFriendsSessionCookie } from "../../app/sessions/cookies.server";
import { createNodeFriendsDb } from "../../app/sessions/prisma.server";
import { createRenewableSessionStore } from "../../app/sessions/renewable-store.server";

test("T-32.01 · navigation au clavier, focus et repli mobile", async ({ browser }) => {
  test.setTimeout(40_000);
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
  const assets: string[] = [];
  let fixtureDraft: string | null = null;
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
    const desktop = await member("alice");
    await desktop.goto(base + "/fil");
    const skip = desktop.getByRole("link", { name: "Aller au contenu principal" });
    await desktop.keyboard.press("Tab");
    await expect(skip).toBeFocused();
    expect((await skip.boundingBox())?.width).toBeGreaterThan(100);
    await desktop.keyboard.press("Enter");
    await expect(desktop.locator("#contenu-principal")).toBeFocused();

    const modes = desktop.getByRole("navigation", { name: "Modes du fil" });
    await desktop.keyboard.press("Tab");
    await expect(modes.getByRole("link", { name: "Classique" })).toBeFocused();
    await expect(modes.getByRole("link", { name: "Classique" })).toHaveAttribute("aria-current", "page");
    await expect(modes.getByRole("link", { name: "Classique" })).toHaveCSS("text-decoration-line", "underline");
    await desktop.keyboard.press("Tab");
    await expect(modes.getByRole("link", { name: "Galerie" })).toBeFocused();
    await desktop.keyboard.press("Enter");
    await expect(modes.getByRole("link", { name: "Galerie" })).toHaveAttribute("aria-current", "page");
    await desktop.keyboard.press("Tab");
    await expect(modes.getByRole("link", { name: "Shorts" })).toBeFocused();
    await desktop.keyboard.press("Enter");
    const closeShorts = desktop.getByRole("button", { name: "Retour au fil" });
    await expect(closeShorts).toBeFocused();
    await expect(desktop.getByRole("navigation", { name: "Navigation principale" })).toHaveCount(0);
    await desktop.keyboard.press("Escape");
    await expect(modes.getByRole("link", { name: "Galerie" })).toHaveAttribute("aria-current", "page");
    await expect(modes.getByRole("link", { name: "Shorts" })).toBeFocused();

    for (const file of ["premiere.jpg", "deuxieme.jpg", "troisieme.jpg"]) {
      const row = await db.nodeFriendsMedia.create({ data: {
        ownerId: people.alice.id, kind: "PHOTO", fileName: file, objectKey: "accessibilite-fixture/" + randomUUID(),
        mimeType: "image/jpeg", sizeBytes: 120, ready: true,
      } });
      assets.push(row.id);
    }
    const saved = await db.nodeFriendsPublicationDraft.create({ data: { authorId: people.alice.id, body: "Trois photos", mediaIds: assets } });
    fixtureDraft = saved.id;
    await desktop.goto(base + "/publications/creer?brouillon=" + saved.id);
    const move = desktop.getByRole("button", { name: "Monter deuxieme.jpg" });
    // Pas de clic, ni de focus forcé : seuls Tab et Entrée pilotent le changement.
    for (let i = 0; i < 35 && !await move.evaluate(el => document.activeElement === el); i++) {
      await desktop.keyboard.press("Tab");
    }
    await expect(move).toBeFocused();
    await desktop.keyboard.press("Enter");
    const movedRow = desktop.getByRole("list", { name: "Photos sélectionnées" }).getByRole("listitem").first();
    await expect(movedRow).toContainText("deuxieme.jpg");
    await expect(movedRow).toBeFocused();
    await expect(desktop.getByText("Photo en position 1 sur 3.")).toBeVisible();

    const mobile = await member("bob");
    await mobile.setViewportSize({ width: 320, height: 720 });
    await mobile.emulateMedia({ reducedMotion: "reduce" });
    await mobile.goto(base + "/publications/creer");
    expect(await mobile.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    const compose = mobile.getByRole("main");
    const publish = compose.getByRole("button", { name: "Publier", exact: true });
    const draft = compose.getByRole("button", { name: "Enregistrer le brouillon", exact: true });
    // Vérifie le contraste du rendu réel, pas une couleur recopiée dans le test.
    const ratio = await publish.evaluate(element => {
      const css = getComputedStyle(element);
      function luminance(color: string) {
        const [r, g, b] = Array.from(color.matchAll(/\d+(?:\.\d+)?/g), ([number]) => {
          const channel = Number(number) / 255;
          return channel <= .04045 ? channel / 12.92 : ((channel + .055) / 1.055) ** 2.4;
        });
        return .2126 * r + .7152 * g + .0722 * b;
      }
      const light = luminance(css.color), dark = luminance(css.backgroundColor);
      return (Math.max(light, dark) + .05) / (Math.min(light, dark) + .05);
    });
    expect(ratio).toBeGreaterThanOrEqual(4.5);
    for (const control of [publish, draft]) {
      await control.scrollIntoViewIfNeeded();
      await expect(control).toBeInViewport();
      const bounds = await control.boundingBox();
      const bar = await mobile.locator(".member-bottom").boundingBox();
      expect(bounds && bar && bounds.y + bounds.height <= bar.y).toBeTruthy();
    }

    await test.step("T-02.02 · la rubrique Paramètres reste active sur ses sous-pages", async () => {
      for (const [page, compact] of [[desktop, false], [mobile, true]] as const) {
        const nav = page.getByRole("navigation", { name: "Navigation principale", exact: true });
        const parent = compact ? page.getByRole("banner").locator('a[href="/parametres/compte"]') : nav.getByRole("link", { name: "Paramètres", exact: true });
        await page.goto(base + "/parametres/compte");
        await expect(nav).toHaveCount(1);
        await expect(parent).toHaveAttribute("aria-current", "page");
        const submenu = page.getByRole("navigation", { name: "Paramètres", exact: true });
        await expect(submenu).toHaveCount(1);
        await expect(submenu.getByRole("link", { name: "Compte", exact: true })).toHaveAttribute("aria-current", "page");
        await submenu.getByRole("link", { name: "Apparence", exact: true }).press("Enter");
        await expect(page).toHaveURL(base + "/parametres/apparence");
        await expect(parent).toHaveAttribute("aria-current", "location");
        await expect(submenu.getByRole("link", { name: "Apparence", exact: true })).toHaveAttribute("aria-current", "page");
        await expect(submenu.getByRole("link", { name: "Compte", exact: true })).not.toHaveAttribute("aria-current", "page");
        if (compact) {
          await expect(page.locator(".member-rail")).toBeHidden();
          await expect(nav.getByRole("link")).toHaveCount(5);
        } else {
          await expect(page.locator(".member-bottom")).toBeHidden();
        }
        await page.goto(base + "/fil");
        await expect(submenu).toHaveCount(0);
        await expect(parent).not.toHaveAttribute("aria-current");
      }
    });

    await test.step("T-02.03 · une seule navigation au seuil mobile et aucune dans Shorts", async () => {
      const nav = desktop.getByRole("navigation", { name: "Navigation principale", exact: true });
      const rail = desktop.locator(".member-rail");
      const bottom = desktop.locator(".member-bottom");
      await desktop.setViewportSize({ width: 701, height: 900 });
      await desktop.goto(base + "/amis");
      await expect(nav).toHaveCount(1);
      await expect(rail).toBeVisible();
      await expect(bottom).toBeHidden();
      const bounds = await rail.boundingBox();
      expect(bounds!.y + bounds!.height).toBeCloseTo(900, 0);
      expect(await rail.evaluate(el => parseFloat(getComputedStyle(el).borderRightWidth))).toBeGreaterThan(0);

      await desktop.setViewportSize({ width: 700, height: 900 });
      await expect(rail).toBeHidden();
      await expect(bottom).toBeVisible();
      await expect(nav).toHaveCount(1);
      await expect(nav.getByRole("link")).toHaveText(["Fil", "Amis", "Groupes", "Messages", "Profil"]);
      await expect(nav.getByRole("link", { name: "Amis", exact: true })).toHaveAttribute("aria-current", "page");

      await nav.getByRole("link", { name: "Fil", exact: true }).click();
      const modes = desktop.getByRole("navigation", { name: "Modes du fil" });
      await modes.getByRole("link", { name: "Galerie", exact: true }).click();
      await modes.getByRole("link", { name: "Shorts", exact: true }).click();
      await expect(nav).toHaveCount(0);
      await expect(desktop.locator(".member-shell")).toHaveCount(0);
      await desktop.keyboard.press("Escape");
      await expect(desktop).toHaveURL(base + "/fil?mode=galerie");
      await expect(nav).toHaveCount(1);
      await expect(bottom).toBeVisible();
    });

    const guest = await browser.newContext({ ignoreHTTPSErrors: true });
    contexts.push(guest);
    const home = await guest.newPage();
    await home.goto(base);
    await home.keyboard.press("Tab");
    await expect(home.getByRole("link", { name: "Aller au contenu principal" })).toBeFocused();
    await home.keyboard.press("Enter");
    await expect(home.getByRole("main")).toBeFocused();
    await home.keyboard.press("Tab");
    await expect(home.getByRole("main").getByRole("link", { name: "Créer un compte" })).toBeFocused();
  } finally {
    for (const context of contexts) await context.close();
    child.kill();
    await childExit;
    try {
      if (fixtureDraft) await db.nodeFriendsPublicationDraft.deleteMany({ where: { id: fixtureDraft } });
      if (assets.length) await db.nodeFriendsMedia.deleteMany({ where: { id: { in: assets } } });
    } finally {
      await db.$disconnect();
    }
  }
});

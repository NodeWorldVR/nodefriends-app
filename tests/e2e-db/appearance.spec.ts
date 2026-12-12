import { fork } from "node:child_process";
import { once } from "node:events";
import { expect, test } from "@playwright/test";
import { nodeFriendsSessionCookie } from "../../app/sessions/cookies.server";
import { createNodeFriendsDb } from "../../app/sessions/prisma.server";
import { createRenewableSessionStore } from "../../app/sessions/renewable-store.server";

test("T-14 · thèmes, lecture et portée par compte", async ({ browser }) => {
  test.setTimeout(45_000);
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
    const desktop = await member("alice"), otherDevice = await member("alice"), otherAccount = await member("bob");
    const path = "/parametres/apparence", alice = people.alice.id;
    const origin = { Origin: base };
    await db.nodeFriendsAccountPreference.upsert({ where: { userId: alice }, create: { userId: alice, shortsAutoplay: false }, update: { shortsAutoplay: false } });
    await desktop.goto(base + "/parametres/compte");
    const desktopNav = desktop.getByRole("navigation", { name: "Paramètres", exact: true });
    await expect(desktopNav).toHaveCount(1);
    await desktopNav.getByRole("link", { name: "Apparence" }).click();
    await expect(desktop.locator("html")).toHaveAttribute("data-theme", "dark");
    await expect(desktop.getByRole("radio", { name: "Sombre" })).toBeChecked();
    await desktop.getByRole("radio", { name: "Clair" }).check();
    await desktop.getByLabel("Taille du texte").selectOption("larger");
    await desktop.getByLabel("Densité du fil").selectOption("compact");
    await desktop.getByRole("checkbox", { name: "Forcer la réduction des animations" }).check();
    await desktop.getByRole("button", { name: "Enregistrer", exact: true }).click();
    await expect(desktop.getByRole("status")).toHaveText("Réglages enregistrés.");
    await expect(desktop.locator("html")).toHaveAttribute("data-theme", "light");
    expect(await desktop.locator("html").evaluate(el => getComputedStyle(el).fontSize)).toBe("24px");
    await expect(desktop.locator(".member-shell")).toHaveCSS("background-color", "rgb(246, 248, 252)");
    expect(await desktop.locator("html").evaluate(el => parseFloat(getComputedStyle(el).animationDuration))).toBeLessThan(.001);

    await otherDevice.setViewportSize({ width: 320, height: 720 });
    const direct = await otherDevice.goto(base + path);
    expect(direct?.headers()["cache-control"]).toContain("no-store");
    expect(await direct?.text()).toContain('data-theme="light"');
    await expect(otherDevice.getByRole("navigation", { name: "Paramètres", exact: true })).toHaveCount(1);
    await expect(otherDevice.locator("html")).toHaveAttribute("data-text-size", "larger");
    await expect(otherDevice.locator("html")).toHaveAttribute("data-feed-density", "compact");
    expect(await otherDevice.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    await otherDevice.goto(base + "/fil?mode=galerie");
    await expect(otherDevice.getByRole("link", { name: "Galerie" })).toHaveAttribute("aria-current", "page");
    await expect(otherDevice.locator(".feed-mosaic")).toHaveCSS("gap", "3px");
    await otherDevice.goto(base + "/publications/creer");
    expect(await otherDevice.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    const bar = otherDevice.locator(".member-bottom");
    for (const label of ["Publier", "Enregistrer le brouillon"]) {
      const control = otherDevice.getByRole("button", { name: label, exact: true });
      await control.scrollIntoViewIfNeeded();
      await expect(control).toBeInViewport();
      const bounds = await control.boundingBox(), nav = await bar.boundingBox();
      expect(bounds && nav && bounds.y + bounds.height <= nav.y).toBeTruthy();
    }

    await otherAccount.goto(base + path);
    await expect(otherAccount.locator("html")).toHaveAttribute("data-theme", "dark");
    const refused = await otherAccount.request.post(base + path, { headers: origin, form: { intent: "save", theme: "bad", text: "larger", density: "compact" } });
    expect(refused.status()).toBe(400);
    const anonymous = await browser.newContext({ ignoreHTTPSErrors: true });
    contexts.push(anonymous);
    const blocked = await anonymous.request.post(base + path, { headers: origin, form: { intent: "reset" }, maxRedirects: 0 });
    expect(blocked.status()).toBe(403);

    await desktop.getByRole("radio", { name: "Système" }).check();
    await desktop.getByRole("checkbox", { name: "Forcer la réduction des animations" }).uncheck();
    await desktop.getByRole("button", { name: "Enregistrer", exact: true }).click();
    await expect(desktop.locator("html")).toHaveAttribute("data-theme", "system");
    await desktop.emulateMedia({ colorScheme: "dark", reducedMotion: "no-preference" });
    await expect(desktop.locator(".member-shell")).toHaveCSS("background-color", "rgb(7, 13, 41)");
    await desktop.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
    await expect(desktop.locator(".member-shell")).toHaveCSS("background-color", "rgb(246, 248, 252)");
    // Préférence système appliquée même si la case locale n’est pas cochée.
    await expect.poll(() => desktop.locator("html").evaluate(el => parseFloat(getComputedStyle(el).animationDuration))).toBeLessThan(.001);
    await desktop.getByRole("button", { name: "Rétablir les réglages par défaut" }).click();
    await expect(desktop.getByRole("status")).toHaveText("Réglages par défaut rétablis.");
    await otherDevice.goto(base + path);
    await expect(otherDevice.getByRole("radio", { name: "Sombre" })).toBeChecked();
    await expect(otherDevice.getByLabel("Taille du texte")).toHaveValue("standard");
    const stored = await db.nodeFriendsAccountPreference.findUniqueOrThrow({ where: { userId: alice } });
    expect(stored.shortsAutoplay).toBe(false);
  } finally {
    for (const context of contexts) await context.close();
    child.kill();
    await childExit;
    await db.$disconnect();
  }
});

import { fork } from "node:child_process";
import { once } from "node:events";
import { expect, test } from "@playwright/test";
import { nodeFriendsSessionCookie } from "../../app/sessions/cookies.server";
import { createNodeFriendsDb } from "../../app/sessions/prisma.server";
import { createRenewableSessionStore } from "../../app/sessions/renewable-store.server";

test("T-12.02 · audience proposée, portée par compte et confidentialité", async ({ browser }) => {
  test.setTimeout(45_000);
  const database = new URL(process.env.NODEFRIENDS_TEST_DATABASE_URL ?? "postgresql://no-test-database.invalid");
  if (database.protocol !== "postgresql:" || !["127.0.0.1", "localhost"].includes(database.hostname) ||
    !/^\/nodefriends_test_[a-z0-9_]+$/.test(database.pathname) || database.search || database.hash) {
    throw new Error("Un PostgreSQL jetable local nodefriends_test_* est requis.");
  }
  const key = Buffer.alloc(32, 97);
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
  let aliceId: string | undefined, groupId: string | undefined;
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
    const alice = aliceId = people.alice.id;
    const settings = base + "/parametres/confidentialite";
    const compose = base + "/publications/creer";
    const label = "Audience par défaut des publications";
    const save = "Enregistrer l’audience par défaut";
    const audience = (page: typeof desktop) => page.getByLabel("Audience", { exact: true });
    const guest = await browser.newContext({ ignoreHTTPSErrors: true });
    contexts.push(guest);
    await db.nodeFriendsAccountPreference.create({ data: { userId: alice, shortsAutoplay: false, appearanceTheme: "light" } });
    const old = await db.nodeFriendsPublication.create({ data: { authorId: alice, body: "Ancien post réservé aux amis" } });

    await desktop.goto(compose);
    await expect(audience(desktop)).toHaveValue("FRIENDS");
    await desktop.getByLabel("Texte de la publication").fill("Mon brouillon garde son audience");
    await desktop.getByRole("button", { name: "Enregistrer le brouillon", exact: true }).click();
    await expect(desktop).toHaveURL(/brouillon=/);
    const draftUrl = desktop.url();

    const settingsResponse = await desktop.goto(settings);
    expect(settingsResponse?.headers()["cache-control"]).toContain("no-store");
    await expect(desktop.getByLabel(label)).toHaveValue("FRIENDS");
    await test.step("T-12.01 · raccourcis des règles de contact sans réglage supplémentaire", async () => {
      const rules = desktop.getByRole("region", { name: "Règles de contact" });
      await expect(rules).toContainText("NodeWorld VR");
      await expect(rules).toContainText("un premier échange passe par une demande Messenger");
      await expect(rules.getByRole("button")).toHaveCount(0);
      await expect(rules.getByRole("combobox")).toHaveCount(0);
      await rules.getByRole("link", { name: "Voir mes demandes d’amis" }).click();
      await expect(desktop).toHaveURL(base + "/amis");
      await expect(desktop.getByRole("heading", { name: "Amis", exact: true })).toBeVisible();
      await desktop.goto(settings);
      await rules.getByRole("link", { name: "Ouvrir la messagerie" }).click();
      await expect(desktop).toHaveURL(base + "/messages");
      await expect(desktop.getByRole("heading", { name: "Messagerie", exact: true })).toBeVisible();
      await desktop.goto(settings);
    });
    await desktop.getByLabel(label).selectOption("PUBLIC");
    // Sélectionner dans le formulaire ne change pas encore le compte.
    await otherDevice.goto(compose);
    await expect(audience(otherDevice)).toHaveValue("FRIENDS");
    await desktop.getByRole("button", { name: save }).click();
    await expect(desktop.getByText("Audience par défaut enregistrée.", { exact: true })).toBeVisible();

    await otherDevice.goto(compose);
    await expect(audience(otherDevice)).toHaveValue("PUBLIC");
    await otherAccount.goto(compose);
    await expect(audience(otherAccount)).toHaveValue("FRIENDS");
    await desktop.goto(draftUrl);
    await expect(audience(desktop)).toHaveValue("FRIENDS");
    expect((await guest.request.get(base + "/publications/" + old.id)).status()).toBe(404);

    await otherDevice.getByLabel("Texte de la publication").fill("Exception : cette publication reste privée");
    await audience(otherDevice).selectOption("FRIENDS");
    await otherDevice.getByRole("button", { name: "Publier", exact: true }).click();
    await expect(otherDevice).toHaveURL(/\/publications\/[a-f0-9-]{36}$/);
    expect((await guest.request.get(otherDevice.url())).status()).toBe(404);
    await otherDevice.goto(compose);
    await expect(audience(otherDevice)).toHaveValue("PUBLIC");
    await otherDevice.getByLabel("Texte de la publication").fill("Nouveau post visible sans compte");
    await otherDevice.getByRole("button", { name: "Publier", exact: true }).click();
    await expect(otherDevice).toHaveURL(/\/publications\/[a-f0-9-]{36}$/);
    const publicUrl = otherDevice.url();
    expect((await guest.request.get(publicUrl)).status()).toBe(200);

    const group = await db.nodeFriendsGroup.create({ data: {
      name: "Groupe privé pour le réglage", visibility: "PRIVATE", members: { create: { userId: alice, role: "OWNER" } },
    } });
    groupId = group.id;
    await desktop.goto(compose + "?groupe=" + group.id);
    await expect(audience(desktop)).toHaveCount(0);
    await expect(desktop.getByText("Visible par les membres du groupe", { exact: false })).toBeVisible();

    const form = { intent: "save-default-audience", defaultAudience: "FRIENDS" };
    expect((await desktop.request.post(settings, { form, headers: { Origin: "https://not-nodefriends.example" } })).status()).toBeGreaterThanOrEqual(400);
    expect((await guest.request.post(settings, { form, headers: { Origin: base }, maxRedirects: 0 })).status()).toBe(403);
    expect((await desktop.request.post(settings, { form: { ...form, defaultAudience: "GROUP" }, headers: { Origin: base } })).status()).toBe(400);
    const row = await db.nodeFriendsAccountPreference.findUniqueOrThrow({ where: { userId: alice } });
    expect(row).toMatchObject({ defaultPublicationAudience: "PUBLIC", appearanceTheme: "light", shortsAutoplay: false });

    await desktop.goto(settings);
    await desktop.getByLabel(label).selectOption("FRIENDS");
    await desktop.getByRole("button", { name: save }).click();
    await expect(desktop.getByText("Audience par défaut enregistrée.", { exact: true })).toBeVisible();
    await otherDevice.goto(compose);
    await expect(audience(otherDevice)).toHaveValue("FRIENDS");
    expect((await guest.request.get(publicUrl)).status()).toBe(200);
  } finally {
    for (const context of contexts) await context.close();
    child.kill();
    await childExit;
    try {
      if (groupId) await db.nodeFriendsGroup.delete({ where: { id: groupId } });
      if (aliceId) {
        await db.nodeFriendsPublicationDraft.deleteMany({ where: { authorId: aliceId } });
        await db.nodeFriendsPublication.deleteMany({ where: { authorId: aliceId } });
        await db.nodeFriendsAccountPreference.deleteMany({ where: { userId: aliceId } });
        await db.nodeFriendsPublicIdentity.deleteMany({ where: { userId: aliceId } });
      }
    } finally { await db.$disconnect(); }
  }
});

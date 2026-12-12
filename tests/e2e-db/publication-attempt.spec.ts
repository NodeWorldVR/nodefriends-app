import { randomUUID } from "node:crypto";
import { fork } from "node:child_process";
import { once } from "node:events";
import { expect, test } from "@playwright/test";
import { nodeFriendsSessionCookie } from "../../app/sessions/cookies.server";
import { createNodeFriendsDb } from "../../app/sessions/prisma.server";
import { createRenewableSessionStore } from "../../app/sessions/renewable-store.server";

test("T-22.02 · coupure avant et après publication, reprise sans doublon", async ({ browser }) => {
  test.setTimeout(45_000);
  const database = new URL(process.env.NODEFRIENDS_TEST_DATABASE_URL ?? "postgresql://no-test-database.invalid");
  if (database.protocol !== "postgresql:" || !["127.0.0.1", "localhost"].includes(database.hostname) ||
    !/^\/nodefriends_test_[a-z0-9_]+$/.test(database.pathname) || database.search || database.hash) {
    throw new Error("Un PostgreSQL jetable local nodefriends_test_* est requis.");
  }
  const key = Buffer.alloc(32, 101);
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
  let users: string[] = [];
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
    const alice = people.alice.id, bob = people.bob.id;
    users = [alice, bob];
    const page = await member("alice"), other = await member("bob");
    const compose = base + "/publications/creer";
    const send = base + "/publications/envoi";
    const header = "X-NodeFriends-Publication";
    const bodyField = () => page.getByLabel("Texte de la publication");
    const button = (label: string) => page.getByRole("button", { name: label, exact: true });
    const rowCount = (body: string) => db.nodeFriendsPublication.count({ where: { authorId: alice, body } });
    const canonical = /\/publications\/[a-f0-9-]{36}$/;
    let sends = 0;
    let loseResponse: "after" | "before" | null = null;
    let firstCommitted: string | undefined;
    const tokens: string[] = [];
    await page.route(send, async route => {
      if (route.request().method() !== "POST" || route.request().headers()[header.toLowerCase()] !== "result") {
        return route.continue();
      }
      sends++;
      const postBody = await route.request().postDataBuffer();
      const request = new Request(send, {
        method: "POST", headers: { "content-type": route.request().headers()["content-type"] }, body: Uint8Array.from(postBody!),
      });
      tokens.push(String((await request.formData()).get("publicationSubmission")));
      if (loseResponse === "before") {
        loseResponse = null;
        return route.abort("connectionreset");
      }
      if (loseResponse === "after") {
        loseResponse = null;
        const server = await route.fetch();
        expect(server.status()).toBe(200);
        firstCommitted = (await server.json()).publishedId;
        return route.abort("connectionreset");
      }
      return route.continue();
    });

    await page.goto(compose);
    await bodyField().fill("Un post volontairement identique");
    loseResponse = "after";
    await button("Publier").click();
    await expect(button("Réessayer sans doublon")).toBeEnabled();
    await expect(page.getByText("Publication non confirmée.", { exact: false })).toBeVisible();
    await expect(page.locator('textarea[name="body"]')).toHaveValue("Un post volontairement identique");
    expect(await rowCount("Un post volontairement identique")).toBe(1);
    expect(sends).toBe(1);
    await button("Réessayer sans doublon").click();
    await expect(page).toHaveURL(base + "/publications/" + firstCommitted);
    expect(await rowCount("Un post volontairement identique")).toBe(1);
    expect(tokens[0]).toBe(tokens[1]);

    await page.goto(compose);
    await bodyField().fill("Un post volontairement identique");
    await button("Publier").click();
    await expect(page).toHaveURL(canonical);
    expect(tokens[2]).not.toBe(tokens[0]);
    expect(await rowCount("Un post volontairement identique")).toBe(2);

    await page.goto(compose);
    await bodyField().fill("Requête perdue avant écriture");
    loseResponse = "before";
    await button("Publier").click();
    await expect(button("Réessayer sans doublon")).toBeEnabled();
    expect(await rowCount("Requête perdue avant écriture")).toBe(0);
    expect(sends).toBe(4);
    await button("Réessayer sans doublon").click();
    await expect(page).toHaveURL(canonical);
    expect(await rowCount("Requête perdue avant écriture")).toBe(1);

    await page.goto(compose);
    await bodyField().fill("Brouillon publié une seule fois");
    await button("Enregistrer le brouillon").click();
    await expect(page).toHaveURL(/brouillon=/);
    const draftUrl = page.url();
    const draftId = new URL(draftUrl).searchParams.get("brouillon")!;
    loseResponse = "after";
    await button("Publier").click();
    await expect(button("Réessayer sans doublon")).toBeEnabled();
    expect(await db.nodeFriendsPublicationDraft.count({ where: { id: draftId } })).toBe(0);
    expect((await other.request.get(draftUrl, { maxRedirects: 0 })).status()).toBe(404);
    await button("Réessayer sans doublon").click();
    await expect(page).toHaveURL(base + "/publications/" + firstCommitted);
    expect(await rowCount("Brouillon publié une seule fois")).toBe(1);
    const resolved = await page.request.get(draftUrl, { maxRedirects: 0 });
    expect(resolved.headers().location).toBe("/publications/" + firstCommitted);

    const publicationSubmission = randomUUID();
    const form = { intent: "publish", audience: "FRIENDS", body: "Action concurrente unique", publicationSubmission };
    const headers = { Origin: base, [header]: "result" };
    const [one, two] = await Promise.all([
      page.request.post(send, { form, headers }),
      page.request.post(send, { form, headers }),
    ]);
    expect(one.status()).toBe(200);
    expect(two.status()).toBe(200);
    expect(await one.json()).toEqual(await two.json());
    expect(await rowCount(form.body)).toBe(1);
    const quota = await page.request.post(send, { form: { ...form, publicationSubmission: randomUUID() }, headers });
    expect(quota.status()).toBe(429);

    const separateOwner = await other.request.post(send, { form, headers });
    expect(separateOwner.status()).toBe(200);
    expect(await separateOwner.json()).not.toEqual(await one.json());
    expect(await db.nodeFriendsPublication.count({ where: { authorId: bob, submissionId: publicationSubmission } })).toBe(1);
  } finally {
    for (const context of contexts) await context.close();
    child.kill();
    await childExit;
    try {
      await db.nodeFriendsPublicationDraft.deleteMany({ where: { authorId: { in: users } } });
      await db.nodeFriendsPublication.deleteMany({ where: { authorId: { in: users } } });
    } finally { await db.$disconnect(); }
  }
});

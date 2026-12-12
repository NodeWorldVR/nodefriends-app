import { fork } from "node:child_process";
import { once } from "node:events";
import { expect, test } from "@playwright/test";

const db = process.env.NODEFRIENDS_DEMO_DATABASE_URL;
test.skip(!db, "Recette de la démo : nécessite sa base jetable dédiée nodefriends_demo_*.");

test("la démo donne trois comptes, des interactions et un accès admin distinct", async ({ browser }) => {
  const { NODEWORLD_DEMO_FRONT_DIR: _front, ...fixtureEnv } = process.env;
  const child = fork("scripts/demo-nodeworld.mjs", [], { env: fixtureEnv, stdio: ["ignore", "inherit", "inherit", "ipc"] });
  const done = once(child, "exit");
  const contexts: Awaited<ReturnType<typeof browser.newContext>>[] = [];
  test.setTimeout(90_000);
  try {
    const [ready] = await Promise.race([
      once(child, "message"), done.then(([code]) => { throw Error("Démo arrêtée : " + code); }),
    ]);
    const demo = new URL((ready as { url: string }).url);
    expect(demo.hostname).toBe("127.0.0.1");
    const pageFor = async () => {
      const ctx = await browser.newContext({ ignoreHTTPSErrors: true });
      contexts.push(ctx);
      return ctx.newPage();
    };
    const alice = await pageFor(), bob = await pageFor(), lina = await pageFor(), visitor = await pageFor();
    await alice.goto(demo.origin);
    await alice.getByRole("link", { name: "Connexion", exact: true }).first().click();
    await expect(alice).toHaveURL(demo.href);
    await expect(alice.getByRole("button", { name: /^Continuer avec/ })).toHaveCount(3);
    expect((await alice.request.post(demo.href, { form: { account: "alice" } })).status()).toBe(403);
    for (const [page, name] of [[alice, "Alice"], [bob, "Bob"], [lina, "Lina"]] as const) {
      await page.goto(demo.href);
      await page.getByRole("button", { name: "Continuer avec " + name }).click();
      if (new URL(page.url()).pathname === "/bienvenue") {
        await page.getByRole("button", { name: "Aller au fil d’actualité" }).click();
      }
      await expect(page).toHaveURL(demo.origin + "/fil");
    }
    if (process.env.NODEFRIENDS_FEED_PERSONALIZATION === "1") {
      const feed = alice.locator("article.feed-post:not(.shorts-clip)");
      await expect(feed).toHaveCount(11);
      expect(new Set(await feed.evaluateAll(posts => posts.map(post => post.getAttribute("data-publication")))).size).toBe(11);
      await alice.goto(demo.origin + "/fil?mode=shorts");
      await expect(alice.locator(".shorts-clip")).toHaveCount(1);
    }
    const admin = demo.origin + "/parametres/moderateurs";
    await alice.goto(admin);
    await expect(alice.getByRole("heading", { name: "Modérateurs NodeFriends" })).toBeVisible();
    for (const page of [bob, lina, visitor]) expect((await page.request.get(admin)).status()).toBe(404);

    const pub = demo.origin + "/publications/";
    const publicId = "100bda66-35ec-476d-926b-59ca34aa6972", privateId = "b83c6ac7-a606-4aeb-a0c1-8f685dc883ff";
    expect((await visitor.request.get(pub + publicId)).status()).toBe(200);
    expect((await alice.request.get(pub + privateId)).status()).toBe(200);
    for (const page of [lina, visitor]) expect((await page.request.get(pub + privateId)).status()).toBe(404);
    await bob.goto(demo.origin + "/groupes");
    await expect(bob.getByText("Coin des explorateurs", { exact: true })).toBeVisible();

    const send = async (from: typeof alice, username: string) => from.request.post(demo.origin + "/amis", {
      headers: { Origin: demo.origin }, form: { intent: "send", username },
    });
    expect((await send(bob, "lina")).ok()).toBe(true);
    await lina.goto(demo.origin + "/amis");
    await expect(lina.getByRole("region", { name: "Demandes d’amis" })).toContainText("@bob");
    await lina.getByRole("region", { name: "Demandes d’amis" }).getByRole("button", { name: "Accepter" }).click();
    await expect(lina.getByRole("status")).toContainText("Vous êtes maintenant amis");

    const bobId = "62436b47-be49-480a-b26f-065e06671ddc", aliceId = "14a6dd50-6207-4755-843b-46d2080ed030";
    await alice.goto(demo.origin + "/messages?avec=" + bobId);
    await bob.goto(demo.origin + "/messages?avec=" + aliceId);
    await expect(bob.getByText("Salut Bob, ceci est un message de démonstration.").first()).toBeVisible();
    await alice.getByLabel("Écrire un message", { exact: true }).fill("Ce message traverse le Messenger simulé.");
    await alice.getByRole("button", { name: "Envoyer", exact: true }).click();
    await expect(bob.getByText("Ce message traverse le Messenger simulé.").first()).toBeVisible();
  } finally {
    await Promise.all(contexts.map(ctx => ctx.close()));
    child.kill("SIGTERM");
    await done;
  }
});

test.describe("parcours via le vrai front NodeWorld", () => {
  const checkout = process.env.NODEWORLD_DEMO_FRONT_DIR;
  test.skip(!checkout, "Nécessite le checkout NodeWorldVR/app préparé avec npm ci.");
  test("connexion par formulaire, retour OIDC, reprise du lien et SSO local", async ({ browser }) => {
    test.setTimeout(120_000);
    const child = fork("scripts/demo-nodeworld.mjs", [], { env: process.env, stdio: ["ignore", "inherit", "inherit", "ipc"] });
    const done = once(child, "exit");
    const contexts: Awaited<ReturnType<typeof browser.newContext>>[] = [];
    try {
      const [ready] = await Promise.race([
        once(child, "message"), done.then(([code]) => { throw Error("Démo arrêtée : " + code); }),
      ]);
      const { url, frontOrigin } = ready as { url: string; frontOrigin: string };
      expect(new URL(frontOrigin).hostname).toBe("127.0.0.1");
      expect(frontOrigin).not.toBe(new URL(url).origin);
      const nf = new URL(url).origin;
      const privatePost = nf + "/publications/b83c6ac7-a606-4aeb-a0c1-8f685dc883ff";
      const unexpected: string[] = [];
      async function page() {
        const c = await browser.newContext({ ignoreHTTPSErrors: true });
        contexts.push(c);
        await c.route("**/*", route => {
          const request = new URL(route.request().url());
          if (["http:", "https:"].includes(request.protocol) && ![nf, frontOrigin].includes(request.origin)) {
            unexpected.push(request.origin);
            return route.abort();
          }
          return route.continue();
        });
        return c.newPage();
      }
      const alice = await page(), lina = await page();
      async function login(p: typeof alice, username: string, wrong = false) {
        await expect(p).toHaveURL(new RegExp("^" + frontOrigin + "/login\\?"));
        const email = p.locator("#email"), password = p.locator("#password");
        await email.fill(username + "@example.test");
        if (wrong) {
          await password.fill("mot-de-passe-invalide");
          const rejection = p.waitForResponse(r => r.url().startsWith(frontOrigin + "/__demo/cognito") && r.status() === 400);
          await p.locator("form button[type=submit]").click();
          await rejection;
          await expect(p.locator("[role=alert]")).toBeVisible();
        }
        await password.fill("Demo-NodeFriends-2026!");
        await p.locator("form button[type=submit]").click();
      }
      await alice.goto(nf + "/auth/start?next=" + encodeURIComponent(new URL(privatePost).pathname));
      await login(alice, "alice", true);
      await expect(alice).toHaveURL(new RegExp(nf + "/(?:bienvenue|publications/)"));
      if (new URL(alice.url()).pathname === "/bienvenue") {
        await alice.getByRole("button", { name: "Reprendre le lien" }).click();
      }
      await expect(alice).toHaveURL(privatePost);
      await expect(alice.getByText("Publication de Bob réservée à ses amis.")).toBeVisible();
      const admin = nf + "/parametres/moderateurs";
      expect((await alice.request.get(admin)).status()).toBe(200);
      const callbacks: string[] = [];
      alice.on("request", r => { if (r.url().startsWith(nf + "/auth/callback?")) callbacks.push(r.url()); });
      // The NodeWorld session remains available after entering NodeFriends.
      await alice.goto(nf + "/auth/start?next=" + encodeURIComponent(new URL(privatePost).pathname));
      await expect(alice).toHaveURL(privatePost);
      expect(callbacks).toHaveLength(1);
      expect((await alice.request.get(callbacks[0])).status()).toBe(400);

      await lina.goto(nf + "/auth/start?next=" + encodeURIComponent(new URL(privatePost).pathname));
      await login(lina, "lina");
      await expect(lina).toHaveURL(new RegExp(nf + "/(?:bienvenue|fil)"));
      if (new URL(lina.url()).pathname === "/bienvenue") {
        await expect(lina.getByRole("button", { name: "Reprendre le lien" })).toHaveCount(0);
        await lina.getByRole("button", { name: "Aller au fil d’actualité" }).click();
      }
      await expect(lina).toHaveURL(nf + "/fil");
      expect((await lina.request.get(admin)).status()).toBe(404);
      expect((await lina.request.get(privatePost)).status()).toBe(404);
      expect(unexpected).toEqual([]);
    } finally {
      await Promise.all(contexts.map(c => c.close()));
      child.kill("SIGTERM");
      await done;
    }
  });
});

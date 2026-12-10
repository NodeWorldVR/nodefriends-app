import { fork } from "node:child_process";
import { once } from "node:events";
import { expect, test } from "@playwright/test";

const db = process.env.NODEFRIENDS_DEMO_DATABASE_URL;
test.skip(!db, "Recette de la démo : nécessite sa base jetable dédiée nodefriends_demo_*.");

test("la démo donne trois comptes, des interactions et un accès admin distinct", async ({ browser }) => {
  const child = fork("scripts/demo-nodeworld.mjs", [], { env: process.env, stdio: ["ignore", "inherit", "inherit", "ipc"] });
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

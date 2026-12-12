import { createHash } from "node:crypto";
import { reportHref } from "../../app/moderation/reports";
import { fork } from "node:child_process";
import { once } from "node:events";
import { expect, test } from "@playwright/test";
import { nodeFriendsSessionCookie } from "../../app/sessions/cookies.server";
import { createNodeFriendsDb } from "../../app/sessions/prisma.server";
import { createRenewableSessionStore } from "../../app/sessions/renewable-store.server";

test("T-32.02 · reprise privée après expiration", async ({ browser }) => {
  const database = new URL(process.env.NODEFRIENDS_TEST_DATABASE_URL ?? "postgresql://no-test-database.invalid");
  if (database.protocol !== "postgresql:" || !["127.0.0.1", "localhost"].includes(database.hostname) ||
    !/^\/nodefriends_test_[a-z0-9_]+$/.test(database.pathname) || database.search || database.hash) {
    throw new Error("Un PostgreSQL jetable local nodefriends_test_* est requis.");
  }
  const key = Buffer.alloc(32, 96);
  const child = fork("tests/fixtures/friends-ssr.mjs", [], {
    stdio: ["ignore", "inherit", "inherit", "ipc"],
    env: { ...process.env, NODE_ENV: "production", NODEFRIENDS_DM_FIXTURE: "1",
      NODEFRIENDS_DATABASE_URL: database.href, NODEFRIENDS_SESSION_KEY: key.toString("base64url"),
      NODEFRIENDS_OIDC_TRANSACTION_SECONDS: "60", COGNITO_REFRESH_TOKEN_VALIDITY_SECONDS: "600",
      COGNITO_CLIENT_AUTH_METHOD: "none", COGNITO_CLIENT_SECRET: "", COGNITO_ISSUER: "https://nodeworld.example/issuer",
      COGNITO_WEB_CLIENT_ID: "messages-local", NODEWORLD_API_URL: "https://nodeworld.example/",
    },
  });
  const db = createNodeFriendsDb(database.href);
  const contexts: Awaited<ReturnType<typeof browser.newContext>>[] = [];
  const childExit = once(child, "exit");
  let fixtureReporter: string | null = null;
  let fixturePost: string | null = null;
  try {
    const [ready] = await Promise.race([
      once(child, "message"), childExit.then(([exitCode]) => { throw new Error("SSR arrêté : " + exitCode); }),
    ]);
    const { port, people } = ready as { port: number; people: Record<"alice" | "bob" | "attente", { id: string }> };
    fixtureReporter = people.alice.id;
    const base = `https://127.0.0.1:${port}`;
    const store = createRenewableSessionStore(db, key);
    test.setTimeout(60_000);
    const context = await browser.newContext({ ignoreHTTPSErrors: true });
    contexts.push(context);
    const page = await context.newPage();
    let token = "";
    async function signIn(name: "alice" | "bob") {
      const userId = people[name].id;
      await db.nodeFriendsBetaInvite.upsert({ where: { userId }, update: {}, create: { userId } });
      token = await store.issue(userId, {
        issuer: "https://nodeworld.example/issuer", subject: name, idToken: "friend-fixture-" + name,
        refreshToken: "local-only", idTokenExpiresAt: new Date(Date.now() + 120_000),
      }, new Date(Date.now() + 180_000));
      const header = await nodeFriendsSessionCookie.serialize(token);
      const value = header.split(";", 1)[0].slice(nodeFriendsSessionCookie.name.length + 1);
      await context.addCookies([{ name: nodeFriendsSessionCookie.name, value, url: base, secure: true, httpOnly: true }]);
    }
    const expire = () => db.nodeFriendsSession.deleteMany({ where: { tokenHash: createHash("sha256").update(token).digest("hex") } });
    async function fixture(op: string, from = "alice", to = "bob", body?: string) {
      const waiting = once(child, "message");
      child.send({ dm: { op, from, to, body } });
      const [result] = await waiting;
      return result as { status?: number; removed?: boolean; messages?: string[] };
    }
    const resume = page.getByRole("button", { name: "Reprendre ma rédaction" });
    await signIn("alice");
    await page.goto(base + "/publications/creer");
    await page.getByLabel("Texte de la publication").fill("Brouillon volatil");
    await page.getByLabel("Audience").selectOption("PUBLIC");
    expect((await expire()).count).toBe(1);
    await page.getByRole("button", { name: "Publier", exact: true }).click();
    await expect(resume).toBeVisible();
    await expect(page.getByRole("link", { name: "Se reconnecter (nouvel onglet)" })).toHaveAttribute("target", "_blank");
    await expect(page.getByLabel("Texte de la publication")).toHaveCount(0);
    expect(await page.evaluate(() => JSON.stringify([localStorage, sessionStorage]))).not.toContain("Brouillon volatil");
    await resume.click();
    await expect(page.getByText("La connexion n’est pas encore rétablie.")).toBeVisible();
    await signIn("alice");
    await resume.click();
    await expect(page.getByLabel("Texte de la publication")).toHaveValue("Brouillon volatil");
    await expect(page.getByLabel("Audience")).toHaveValue("PUBLIC");
    expect(await db.nodeFriendsPublication.count({ where: { authorId: people.alice.id, body: "Brouillon volatil" } })).toBe(0);
    await page.getByLabel("Texte de la publication").fill("Ne pas transférer à Bob");
    expect((await expire()).count).toBe(1);
    await page.getByRole("button", { name: "Publier", exact: true }).click();
    await expect(resume).toBeVisible();
    await signIn("bob");
    await resume.click();
    await expect(page.getByText("La saisie a été effacée : un autre compte est connecté.")).toBeVisible();
    await page.goto(base + "/publications/creer");
    await expect(page.getByLabel("Texte de la publication")).toHaveValue("");

    // Prépare une vraie conversation sur le serveur Messenger simulé.
    await signIn("alice");
    const peer = people.bob.id;
    expect((await fixture("external", "bob", "alice", "Message principal de la fixture.")).status).toBe(200);
    await page.goto(base + "/messages?avec=" + peer);
    await page.getByRole("button", { name: "Accepter la demande" }).click();
    await expect(page.getByLabel("Écrire un message", { exact: true })).toBeVisible();
    expect((await fixture("external", "bob", "alice", "Contexte conservé.")).status).toBe(200);
    expect((await fixture("external", "bob", "alice", "Contexte retiré.")).status).toBe(200);
    await page.reload();
    await page.getByLabel("Écrire un message", { exact: true }).fill("Texte Messenger volatil");
    expect((await expire()).count).toBe(1);
    await page.getByRole("button", { name: "Envoyer", exact: true }).click();
    await expect(resume).toBeVisible();
    await signIn("alice");
    await resume.click();
    await expect(page.getByLabel("Écrire un message", { exact: true })).toHaveValue("Texte Messenger volatil");
    expect((await fixture("snapshot")).messages).not.toContain("Texte Messenger volatil");
    await page.getByLabel("Écrire un message", { exact: true }).fill("Message au retour perdu");
    await fixture("drop");
    await page.getByRole("button", { name: "Envoyer", exact: true }).click();
    await expect(page.getByText(/Envoi non confirmé/)).toBeVisible();
    expect((await expire()).count).toBe(1);
    await page.evaluate(() => window.dispatchEvent(new Event("focus")));
    await expect(resume).toBeVisible();
    await signIn("alice");
    await resume.click();
    await expect(page.getByLabel("Écrire un message", { exact: true })).toHaveValue("Message au retour perdu");
    await expect(page.getByText(/Envoi non confirmé/)).toBeVisible();
    await expect(page.getByRole("button", { name: "Envoyer", exact: true })).toBeDisabled();
    expect((await fixture("snapshot")).messages?.filter(message => message === "Message au retour perdu")).toHaveLength(1);


    const messageToReport = page.getByRole("listitem").filter({ hasText: "Message principal de la fixture." });
    await messageToReport.getByLabel("Actions du message").click();
    await messageToReport.getByRole("link", { name: "Signaler ce message" }).click();
    await page.getByRole("checkbox", { name: /Contexte conservé/ }).check();
    await page.getByRole("checkbox", { name: /Contexte retiré/ }).check();
    await page.getByLabel("Motif du signalement").selectOption("privacy");
    await page.getByLabel("Détails (facultatifs)").fill("Ma rédaction de signalement");
    await page.getByRole("button", { name: "Vérifier le signalement" }).click();
    await expect(page.getByRole("heading", { name: "Vérifier avant l’envoi" })).toBeVisible();
    const oldSignature = await page.locator('input[name="signature"]').inputValue();
    expect((await expire()).count).toBe(1);
    await page.getByRole("button", { name: "Confirmer le signalement" }).click();
    await expect(resume).toBeVisible();
    await expect(page.getByText("Contexte retiré.", { exact: true })).toHaveCount(0);
    expect((await fixture("remove-fixture-message", "alice", "bob", "Contexte retiré.")).removed).toBe(true);
    await signIn("alice");
    await resume.click();
    await expect(page.getByLabel("Détails (facultatifs)")).toHaveValue("Ma rédaction de signalement");
    await expect(page.getByRole("checkbox", { name: /Contexte conservé/ })).toBeChecked();
    await expect(page.getByRole("checkbox", { name: /Contexte retiré/ })).toHaveCount(0);
    await expect(page.locator('input[name="signature"]')).toHaveCount(0);
    await expect(page.getByText(/ont été écartés/)).toBeVisible();
    expect(await db.nodeFriendsReport.count({ where: { reporterId: people.alice.id } })).toBe(0);
    await page.getByRole("button", { name: "Vérifier le signalement" }).click();
    await expect(page.getByRole("heading", { name: "Vérifier avant l’envoi" })).toBeVisible();
    expect(await page.locator('input[name="signature"]').inputValue()).not.toBe(oldSignature);
    await page.getByRole("button", { name: "Confirmer le signalement" }).click();
    await expect(page.getByText("Signalement reçu.", { exact: true })).toBeVisible();

    const post = await db.nodeFriendsPublication.create({ data: {
      authorId: peer, body: "Support du commentaire", audience: "PUBLIC", commentPolicy: "MEMBERS",
    } });
    fixturePost = post.id;
    await page.goto(base + "/publications/" + post.id);
    await page.getByLabel("Écrire un commentaire").fill("Commentaire volatil");
    expect((await expire()).count).toBe(1);
    await page.getByRole("button", { name: "Publier le commentaire" }).click();
    await expect(resume).toBeVisible();
    await signIn("alice");
    await resume.click();
    await expect(page.getByLabel("Écrire un commentaire")).toHaveValue("Commentaire volatil");
    expect(await db.nodeFriendsPublicationComment.count({ where: { publicationId: post.id } })).toBe(0);
  } finally {
    await Promise.all(contexts.map(ctx => ctx.close()));
    try {
      if (fixtureReporter) await db.nodeFriendsReport.deleteMany({ where: { reporterId: fixtureReporter } });
      if (fixturePost) await db.nodeFriendsPublication.deleteMany({ where: { id: fixturePost } });
    } finally { await db.$disconnect(); }
    if (child.connected) child.disconnect();
    await childExit;
  }
});

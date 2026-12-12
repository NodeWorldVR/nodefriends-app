import { fork } from "node:child_process";
import { once } from "node:events";
import { expect, test } from "@playwright/test";
import { nodeFriendsSessionCookie } from "../../app/sessions/cookies.server";
import { createNodeFriendsDb } from "../../app/sessions/prisma.server";
import { createRenewableSessionStore } from "../../app/sessions/renewable-store.server";

test("T-24 · recherche globale : autorisations, pagination et erreur récupérable", async ({ browser }) => {
  test.setTimeout(85_000);
  const database = new URL(process.env.NODEFRIENDS_TEST_DATABASE_URL ?? "postgresql://no-test-database.invalid");
  if (database.protocol !== "postgresql:" || !["127.0.0.1", "localhost"].includes(database.hostname) ||
    !/^\/nodefriends_test_[a-z0-9_]+$/.test(database.pathname) || database.search || database.hash) {
    throw new Error("Un PostgreSQL jetable local nodefriends_test_* est requis.");
  }
  const key = Buffer.alloc(32, 96);
  const child = fork("tests/fixtures/friends-ssr.mjs", [], {
    stdio: ["ignore", "inherit", "inherit", "ipc"],
    env: { ...process.env, NODE_ENV: "production", 
      NODEFRIENDS_DATABASE_URL: database.href, NODEFRIENDS_SEARCH_FIXTURE: "1", NODEFRIENDS_SESSION_KEY: key.toString("base64url"),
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
    const alice = await member("alice"), bob = await member("bob"), waiting = await member("attente");
    const a = people.alice.id, b = people.bob.id, w = people.attente.id;
    const owner = a;
    for (const [userId, username, displayName] of [[a, "alice", "Zélie Cinéma"], [b, "bob", "André Cinéma"], [w, "attente", "Ciné en attente"]]) {
      await db.nodeFriendsPublicIdentity.create({ data: { userId, username } });
      await db.nodeFriendsProfileDetails.create({ data: { userId, displayName, bio: "MarqueurBioPrive" } });
    }
    const group = await db.nodeFriendsGroup.create({ data: { name: "Zèbre Cinéclub", visibility: "PRIVATE", members: { create: [
      { userId: owner, role: "OWNER" }, { userId: b }, { userId: w },
    ] } } });
    await db.nodeFriendsGroup.create({ data: { name: "À l’écran Cinéclub", visibility: "OPEN", members: { create: { userId: owner, role: "OWNER" } } } });
    await db.nodeFriendsGroup.create({ data: { name: "Cinéclub confidentiel brouillon", visibility: "PRIVATE", ready: false } });
    const detail = await db.nodeFriendsPublication.create({ data: { authorId: a, groupId: group.id, body: "CINÉTOILE interne au groupe",
      createdAt: new Date("2026-01-03T02:00:00Z") } });
    const publicPost = await db.nodeFriendsPublication.create({ data: { authorId: a, audience: "PUBLIC", body: "CinéTOILE résultat public",
      createdAt: new Date("2026-01-02T02:00:00Z") } });
    const friendsOnly = await db.nodeFriendsPublication.create({ data: { authorId: a, body: "CinéTOILE réservé aux amis" } });
    await db.nodeFriendsPublicationComment.create({ data: { publicationId: publicPost.id, authorId: a, audienceCap: "PUBLIC", body: "MarqueurCommentairePrive" } });
    const origin = { Origin: base };
    const q = (query: string, tab = "publications") => base + "/recherche?" + new URLSearchParams({ q: query, onglet: tab });
    const setState = async (value: string) => {
      const confirmed = once(child, "message");
      child.send({ search: value });
      await confirmed;
    };

    await alice.goto(base + "/fil");
    await alice.getByRole("searchbox", { name: "Rechercher des amis, des groupes, des publications…" }).fill("CINE");
    await alice.getByRole("button", { name: "Lancer la recherche" }).click();
    await expect(alice.getByRole("heading", { name: "Recherche globale" })).toBeVisible();
    await expect(alice.getByRole("list", { name: "Résultats" }).getByRole("heading")).toHaveText(["André Cinéma", "Zélie Cinéma"]);
    await alice.getByRole("link", { name: "Groupes", exact: true }).last().click();
    await expect(alice.getByRole("list", { name: "Résultats" }).getByRole("heading")).toHaveText(["À l’écran Cinéclub", "Zèbre Cinéclub"]);
    await expect(alice.getByText("Cinéclub confidentiel brouillon")).toHaveCount(0);

    await alice.goto(q("CINE", "membres"));
    await alice.getByRole("link", { name: "André Cinéma", exact: true }).click();
    await expect(alice).toHaveURL(base + "/profils/" + b);
    await expect(alice.getByRole("button", { name: "Ajouter en ami" })).toBeVisible();
    expect(await db.nodeFriendsPendingFriendRequest.count({ where: { userId: a } })).toBe(0);
    await alice.goto(base + "/amis");
    await expect(alice.getByText("Aucune demande envoyée.")).toBeVisible();
    await bob.goto(base + "/amis");
    await expect(bob.getByText("Aucune demande reçue.")).toBeVisible();

    await alice.goto(base + "/profils/" + b);
    await alice.getByRole("button", { name: "Ajouter en ami" }).click();
    await expect(alice.getByText("Demande en cours.", { exact: true })).toBeVisible();
    await bob.reload();
    await expect(bob.getByRole("button", { name: "Accepter" })).toBeVisible();
    await alice.goto(base + "/amis");
    await alice.getByRole("button", { name: "Annuler la demande" }).click();
    await expect(alice.getByText("Aucune demande envoyée.")).toBeVisible();

    await alice.goto(base + "/amis");
    await alice.getByRole("searchbox", { name: "Rechercher dans mes amis" }).fill("bob");
    await expect(alice.getByText("Aucun ami ne correspond à cette recherche.")).toBeVisible();

    await bob.goto(base + "/fil");
    await bob.getByRole("link", { name: "Recherche globale" }).click();
    await expect(bob.getByText("Saisis un mot pour commencer la recherche.")).toBeVisible();
    await bob.getByRole("link", { name: "Publications" }).click();
    await bob.getByRole("searchbox", { name: "Recherche globale", exact: true }).fill("CiNeToi");
    await bob.getByRole("button", { name: "Rechercher", exact: true }).click();
    await expect(bob.locator(".global-search-results mark")).toHaveText(["CINÉTOI", "CinéTOI"]);
    await expect(bob.getByText("réservé aux amis")).toHaveCount(0);
    const privateLink = bob.locator(`a[href="/publications/${detail.id}"]`);
    await expect(privateLink).toBeVisible();
    expect((await bob.request.get(base + "/publications/" + detail.id)).status()).toBe(200);
    await db.nodeFriendsGroupMember.delete({ where: { groupId_userId: { groupId: group.id, userId: b } } });
    await privateLink.click();
    await expect(bob).toHaveURL(base + "/publications/" + detail.id);
    expect((await bob.request.get(bob.url())).status()).toBe(404);
    await expect(bob.getByText("interne au groupe")).toHaveCount(0);
    await bob.goto(q("cinetoile"));
    await expect(bob.locator(".global-search-post")).toHaveCount(1);

    // T-40.03 : un clic découvre le sujet sans modifier le fil ni les droits.
    const topic = "#Découverte" + publicPost.id.slice(0, 8);
    await db.nodeFriendsPublication.update({ where: { id: publicPost.id }, data: { body: `CinéTOILE résultat public ${topic}` } });
    await db.nodeFriendsPublication.update({ where: { id: detail.id }, data: { body: `CINÉTOILE interne au groupe ${topic.toUpperCase()}` } });
    await db.nodeFriendsPublication.update({ where: { id: friendsOnly.id }, data: { body: `CinéTOILE réservé aux amis ${topic}` } });
    const longer = await db.nodeFriendsPublication.create({ data: {
      authorId: a, audience: "PUBLIC", body: `${topic}Suite et https://exemple.fr/${topic}`,
    } });
    await bob.goto(base + "/fil");
    await expect(bob.getByText("CinéTOILE résultat public", { exact: false })).toHaveCount(0);
    await bob.goto(base + "/publications/" + publicPost.id);
    await bob.getByRole("link", { name: topic, exact: true }).click();
    await expect(bob).toHaveURL(q(topic));
    await expect(bob.locator(".global-search-results mark")).toHaveText([topic]);
    await expect(bob.locator(`a[href="/publications/${longer.id}"]`)).toHaveCount(0);
    await expect(bob.getByText(/réservé aux amis|interne au groupe/)).toHaveCount(0);
    await db.nodeFriendsGroupMember.create({ data: { groupId: group.id, userId: b } });
    await bob.goto(q(topic.replace("é", "e").toUpperCase()));
    await expect(bob.locator(".global-search-results mark")).toHaveText([topic.toUpperCase(), topic]);
    await db.nodeFriendsGroupMember.delete({ where: { groupId_userId: { groupId: group.id, userId: b } } });
    await bob.reload();
    await expect(bob.locator(".global-search-results mark")).toHaveText([topic]);
    await bob.goto(base + "/fil");
    await expect(bob.getByText("CinéTOILE résultat public", { exact: false })).toHaveCount(0);

    await waiting.goto(q("terme-absent"));
    await expect(waiting.getByText(/NodeWorld ne permet pas de vérifier/)).toBeVisible();
    await expect(waiting.getByText("Aucun résultat dans cette catégorie.")).toHaveCount(0);
    await waiting.goto(q("ciné", "groupes"));
    await expect(waiting.getByRole("link", { name: "Zèbre Cinéclub" })).toBeVisible();
    await db.nodeFriendsPublication.update({ where: { id: publicPost.id }, data: { removedAt: new Date() } });
    const noPost = await bob.goto(q("cinetoile"));
    expect(noPost?.headers()["cache-control"]).toContain("no-store");
    await expect(bob.getByText("Aucun résultat dans cette catégorie.")).toBeVisible();
    await db.nodeFriendsPublication.update({ where: { id: publicPost.id }, data: { removedAt: null } });
    await bob.reload();
    await expect(bob.locator(".global-search-post")).toHaveCount(1);
    await db.nodeFriendsPublication.update({ where: { id: publicPost.id }, data: { hiddenByReportId: detail.id } });
    await bob.reload();
    await expect(bob.getByText("Aucun résultat dans cette catégorie.")).toBeVisible();
    for (const [query, tab] of [["MarqueurCommentairePrive", "publications"], ["MarqueurBioPrive", "membres"], ["%", "groupes"]]) {
      await bob.goto(q(query, tab));
      await expect(bob.getByText("Aucun résultat dans cette catégorie.")).toBeVisible();
    }

    // Les candidats de la première vague sont tous privés pour Bob ; la page suivante ne compte que les visibles.
    await db.nodeFriendsPublication.createMany({ data: [
      ...Array.from({ length: 34 }, (_, i) => ({ authorId: a, body: "RequêtePage confidentiel " + i,
        createdAt: new Date(Date.UTC(2026, 3, 10, 0, i)) })),
      ...Array.from({ length: 21 }, (_, i) => ({ authorId: a, audience: "PUBLIC" as const, body: "RequêtePage visible " + i,
        createdAt: new Date(Date.UTC(2026, 3, 5, 0, i)) })),
    ] });
    await bob.goto(q("requetepage"));
    const posts = bob.locator(".global-search-post");
    await expect(posts).toHaveCount(20);
    await expect(posts.first()).toContainText("visible 20");
    await expect(posts.last()).toContainText("visible 1");
    await expect(bob.getByText(/confidentiel/)).toHaveCount(0);
    await bob.getByRole("link", { name: "Page suivante" }).click();
    await expect(posts).toHaveCount(1);
    await expect(posts.first()).toContainText("visible 0");
    await expect(bob.getByRole("link", { name: "Page suivante" })).toHaveCount(0);

    await setState("unavailable");
    expect((await bob.goto(q("RequêtePage")))?.status()).toBe(503);
    await expect(bob.getByRole("searchbox", { name: "Recherche globale" })).toHaveValue("RequêtePage");
    await expect(bob.getByText("La recherche est momentanément indisponible.")).toBeVisible();
    await setState("normal");
    await bob.getByRole("link", { name: "Réessayer" }).click();
    await expect(posts).toHaveCount(20);

    await setState("delay");
    const queryInput = bob.getByRole("searchbox", { name: "Recherche globale" });
    await queryInput.fill("cinetoile");
    await queryInput.press("Enter");
    await expect(bob.getByText("Recherche en cours…")).toBeVisible();
    await expect(posts).toHaveCount(0);
    await queryInput.fill("requetepage");
    await queryInput.press("Enter");
    await expect(posts).toHaveCount(20);
    expect(new URL(bob.url()).searchParams.get("q")).toBe("requetepage");

    const guest = await browser.newContext({ ignoreHTTPSErrors: true });
    contexts.push(guest);
    const anonymous = await guest.request.get(q("cinetoile"), { maxRedirects: 0 });
    expect(anonymous.headers().location).toBe("/?next=%2Frecherche");
    expect(await anonymous.text()).not.toContain("cinetoile");

    // Les règles de blocage partagées s’appliquent aussi aux résultats, y compris Public.
    const blockPath = "/confidentialite/bloquer?membre=" + b;
    expect((await alice.request.post(base + blockPath, {
      headers: origin, form: { intent: "block" }, maxRedirects: 0,
    })).status()).toBe(303);
    await bob.goto(q("requetepage"));
    await expect(bob.getByText("Aucun résultat dans cette catégorie.")).toBeVisible();
    await bob.goto(q("alice", "membres"));
    await expect(bob.getByText("Aucun résultat dans cette catégorie.")).toBeVisible();
    await alice.goto(base + "/parametres/confidentialite");
    await alice.getByRole("link", { name: /Débloquer/ }).first().click();
    await alice.getByRole("button", { name: "Confirmer le déblocage" }).click();
    await expect(alice).toHaveURL(base + "/parametres/confidentialite?resultat=debloque");
    await bob.goto(q("requetepage"));
    await expect(posts).toHaveCount(20);
    await test.step("CA-07.2 · le filtre local ne montre Bob qu’une fois l’amitié confirmée", async () => {
      await setState("normal");
      await alice.goto(base + "/amis");
      const myFriends = alice.getByRole("region", { name: "Mes amis", exact: true });
      const filter = myFriends.getByRole("searchbox", { name: "Rechercher dans mes amis" });
      await filter.fill("BÓ");
      await expect(myFriends).toContainText("Aucun ami ne correspond à cette recherche.");
      await expect(alice).toHaveURL(base + "/amis");

      const send = (page: typeof alice, username: string) => page.request.post(base + "/amis", {
        headers: origin, form: { intent: "send", username },
      });
      expect((await send(alice, "bob")).ok()).toBe(true);
      await alice.reload();
      await expect(alice.getByRole("region", { name: "Demandes envoyées" })).toContainText("@bob");
      await filter.fill("BÓ");
      await expect(myFriends.getByText("@bob", { exact: true })).toHaveCount(0);

      expect((await send(bob, "alice")).ok()).toBe(true);
      await alice.reload();
      await filter.fill("BÓ");
      await expect(myFriends.getByText("@bob", { exact: true })).toHaveCount(1);
      await filter.fill("sans-correspondance");
      await expect(myFriends).toContainText("Aucun ami ne correspond à cette recherche.");
      await filter.clear();
      await expect(myFriends.getByText("@bob", { exact: true })).toHaveCount(1);
    });
    await db.nodeFriendsClosure.create({ data: { userId: a, closedAt: new Date(), deadline: new Date(Date.now() + 86400000) } });
    await bob.goto(q("requetepage"));
    await expect(bob.getByText("Aucun résultat dans cette catégorie.")).toBeVisible();
    await bob.goto(q("alice", "membres"));
    await expect(bob.getByText("Aucun résultat dans cette catégorie.")).toBeVisible();
    expect(await db.nodeFriendsPublication.count({ where: { id: friendsOnly.id } })).toBe(1);
  } finally {
    for (const context of contexts) await context.close();
    child.kill();
    await childExit;
    await db.$disconnect();
  }
});

import { fork } from "node:child_process";
import { once } from "node:events";
import { expect, test } from "@playwright/test";
import sharp from "sharp";
import { nodeFriendsSessionCookie } from "../../app/sessions/cookies.server";
import { createNodeFriendsDb } from "../../app/sessions/prisma.server";
import { createRenewableSessionStore } from "../../app/sessions/renewable-store.server";
import { defaultGroupCover } from "../../app/groups/groups";

test("T-08 · création, couverture, découverte et adhésion réelle en PostgreSQL", async ({ browser }) => {
  const database = new URL(process.env.NODEFRIENDS_TEST_DATABASE_URL ?? "postgresql://no-test-database.invalid");
  if (database.protocol !== "postgresql:" || !["127.0.0.1", "localhost"].includes(database.hostname) ||
    !/^\/nodefriends_test_[a-z0-9_]+$/.test(database.pathname) || database.search || database.hash) {
    throw new Error("Un PostgreSQL jetable local nodefriends_test_* est requis.");
  }
  const key = Buffer.alloc(32, 90);
  const child = fork("tests/fixtures/friends-ssr.mjs", [], {
    stdio: ["ignore", "inherit", "inherit", "ipc"],
    env: { ...process.env, NODE_ENV: "production",
      NODEFRIENDS_DATABASE_URL: database.href, NODEFRIENDS_SESSION_KEY: key.toString("base64url"),
      NODEFRIENDS_OIDC_TRANSACTION_SECONDS: "60", COGNITO_REFRESH_TOKEN_VALIDITY_SECONDS: "600",
      COGNITO_CLIENT_AUTH_METHOD: "none", COGNITO_CLIENT_SECRET: "", COGNITO_ISSUER: "https://nodeworld.example/issuer",
      COGNITO_WEB_CLIENT_ID: "groups-local", NODEWORLD_API_URL: "https://nodeworld.example/",
    },
  });
  const db = createNodeFriendsDb(database.href);
  const contexts: Awaited<ReturnType<typeof browser.newContext>>[] = [];
  const childExit = once(child, "exit");
  try {
    const [ready] = await Promise.race([
      once(child, "message"), childExit.then(([exitCode]) => { throw new Error("SSR arrêté : " + exitCode); }),
    ]);
    const { port, people } = ready as { port: number; people: Record<"alice" | "bob", { id: string }> };
    const base = `https://127.0.0.1:${port}`;
    const store = createRenewableSessionStore(db, key);
    const guest = await browser.newContext({ ignoreHTTPSErrors: true });
    contexts.push(guest);
    const forbidden = await guest.request.get(base + "/groupes", { maxRedirects: 0 });
    expect(forbidden.status()).toBe(302);
    expect(forbidden.headers().location).toBe("/?next=%2Fgroupes");

    async function member(name: "alice" | "bob") {
      const { id } = people[name];
      await db.nodeFriendsBetaInvite.create({ data: { userId: id } });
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
    const alice = await member("alice");
    const bob = await member("bob");

    await alice.goto(base + "/fil");
    await alice.getByRole("link", { name: "Groupes", exact: true }).click();
    await expect(alice.getByRole("navigation", { name: "Vues des groupes" }).getByRole("link", { name: "Mes groupes" })).toHaveAttribute("aria-current", "page");
    await alice.getByRole("link", { name: "Créer un groupe" }).click();
    await alice.getByLabel("Nom du groupe").fill("Atelier ouvert");
    await alice.getByLabel("Visibilité du groupe").selectOption("OPEN");
    await alice.getByRole("button", { name: "Créer le groupe" }).click();
    await expect(alice.getByRole("heading", { name: "Atelier ouvert" })).toBeVisible();
    await expect(alice.getByText("Tu es responsable de ce groupe.")).toBeVisible();
    await expect(alice.locator(".group-cover")).toHaveAttribute("src", defaultGroupCover);
    const neutral = await alice.request.get(base + defaultGroupCover);
    expect(neutral.ok()).toBe(true);
    const open = alice.url();

    await alice.goto(base + "/groupes/creer");
    await alice.getByLabel("Nom du groupe").fill("Cercle privé");
    await alice.getByLabel("Description (facultative)").fill("Fiche découvrable.");
    await alice.getByLabel("Visibilité du groupe").selectOption("PRIVATE");
    const cover = await sharp({ create: { width: 300, height: 100, channels: 3, background: "blue" } }).jpeg()
      .withExifMerge({ IFD0: { Artist: "Donnée privée de test" } }).toBuffer();
    await alice.getByLabel("Image de couverture (facultative)").setInputFiles({ name: "cover.jpeg", mimeType: "image/jpeg", buffer: cover });
    await alice.getByRole("button", { name: "Créer le groupe" }).click();
    await expect(alice.getByRole("heading", { name: "Cercle privé" })).toBeVisible();
    const hidden = alice.url();
    const hiddenId = new URL(hidden).pathname.split("/").at(-1)!;
    expect((await db.nodeFriendsGroupMember.findUnique({ where: { groupId_userId: { groupId: hiddenId, userId: people.alice.id } } }))?.role).toBe("OWNER");

    await bob.goto(base + "/groupes");
    await expect(bob.getByRole("list", { name: "Mes groupes" }).getByRole("listitem")).toHaveCount(0);
    await bob.getByRole("link", { name: "Découvrir", exact: true }).click();
    await bob.getByLabel("Rechercher un groupe").fill("Cercle");
    await bob.getByRole("button", { name: "Rechercher" }).click();
    const found = bob.getByRole("list", { name: "Découvrir les groupes" });
    await expect(found.getByRole("listitem")).toHaveCount(1);
    await found.getByRole("link", { name: "Ouvrir Cercle privé" }).click();
    await expect(bob.getByText("Les publications sont réservées aux membres de ce groupe privé.")).toBeVisible();
    await expect(bob.locator(".member-bottom")).toBeVisible();
    const coverPath = await bob.locator(".group-cover").getAttribute("src");
    expect(coverPath).toBe("/groupes/" + hiddenId + "/couverture");
    expect((await guest.request.get(base + coverPath)).status()).toBe(404);
    const received = await bob.request.get(base + coverPath);
    expect(received.status()).toBe(200);
    expect(received.headers()["cache-control"]).toContain("no-store");
    const photo = await sharp(await received.body()).metadata();
    expect(photo.format).toBe("webp");
    expect(photo.exif).toBeUndefined();

    await bob.getByRole("button", { name: "Demander à rejoindre" }).click();
    await expect(bob.getByText("Demande d’adhésion en attente.")).toBeVisible();
    expect((await bob.request.post(hidden, { headers: { Origin: base }, form: { intent: "approve", target: people.bob.id } })).status()).toBe(403);
    await alice.reload();
    await alice.getByRole("region", { name: "Demandes d’adhésion" }).getByRole("button", { name: "Accepter" }).click();
    await expect(alice.getByText("Aucune demande en attente.")).toBeVisible();
    await bob.reload();
    await expect(bob.getByRole("button", { name: "Quitter le groupe" })).toBeVisible();
    await expect(bob.getByText("Les publications sont réservées aux membres de ce groupe privé.")).toHaveCount(0);
    await bob.getByRole("button", { name: "Quitter le groupe" }).click();
    await expect(bob.getByText("Les publications sont réservées aux membres de ce groupe privé.")).toBeVisible();

    await bob.goto(open);
    await expect(bob.getByRole("region", { name: "Publications du groupe" })).toContainText("Aucune publication pour le moment.");
    await bob.getByRole("button", { name: "Rejoindre le groupe" }).click();
    await expect(bob.getByRole("button", { name: "Quitter le groupe" })).toBeVisible();
    await bob.goto(base + "/groupes");
    await expect(bob.getByRole("list", { name: "Mes groupes" }).getByRole("listitem")).toHaveCount(1);
    await expect(bob.getByRole("link", { name: "Ouvrir Atelier ouvert" })).toBeVisible();
  } finally {
    await Promise.allSettled(contexts.map(context => context.close()));
    if (child.connected) child.disconnect();
    await childExit;
    await db.$disconnect();
  }
});

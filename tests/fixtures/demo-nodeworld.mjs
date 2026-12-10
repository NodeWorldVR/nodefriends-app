import { createServer } from "vite";
import { readFileSync } from "node:fs";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { demoAccounts, demoDatabase } from "../../scripts/demo-nodeworld-config.mjs";

const photoPath = new URL("../../app/assets/lisbonne-tram-apercu.webp", import.meta.url);
export const demoBio = {
  alice: { displayName: "Alice Moreau", bio: "Photo, randonnées et mondes virtuels.", city: "Grenoble, France", interests: ["Photographie", "Randonnée", "VR"] },
  bob: { displayName: "Bob Martin", bio: "Ciné, voyages et paysages.", city: "Nice", interests: ["Cinéma", "Voyage"] },
  lina: { displayName: "Lina Bernard", bio: "Balades et nouvelles découvertes.", city: "Lyon", interests: ["Musique", "Photographie"] },
};
export const demoCover = userId => "nodefriends/profils/" + userId + "/4ac8ea09-5536-4887-b16b-9a75a380e0d9.webp";
export const demoArtwork = name => readFileSync(new URL("./demo-assets/" + name + ".webp", import.meta.url));

const shortPath = new URL("./demo-assets/tram-vertical.mp4", import.meta.url);

export function demoMultimedia(withRecipeEntries = false) {
  const visualProfile = process.env.NODEFRIENDS_DEMO_VISUAL_PROFILE === "1" ||
    Boolean(process.env.NODEFRIENDS_HOSTED_ORIGIN && process.env.NODEFRIENDS_HOSTED_TEST !== "1");
  const sources = [
    { postId: "2045b116-dbc8-4ded-a47c-f9d779bf57f1", mediaId: "65f711f0-681a-49e1-9ab2-9abb1c586a5b",
      path: photoPath, file: "demo-lisbonne.webp", kind: "PHOTO", mimeType: "image/webp",
      body: "Dernier tram à Lisbonne.", altText: "Illustration d’un tram jaune à Lisbonne" },
    { postId: "85237afe-c5a4-4dcf-97db-a55efcc38422", mediaId: "92f60bcf-e75a-409f-8045-e56794127ee1",
      path: shortPath, file: "tram-vertical.mp4", kind: "SHORT", mimeType: "video/mp4",
      body: "Lisbonne en cinq secondes · Short de démonstration", altText: null },
  ];
  if (visualProfile && !withRecipeEntries) sources.push({
    postId: "5c37181b-0690-4ba5-8bed-bfe270c63131", mediaId: "771ff3e1-e00d-4c52-88b6-3fce65a0745b",
    path: new URL("./demo-assets/alpes-demo.webp", import.meta.url), file: "alpes-demo.webp", kind: "PHOTO",
    mimeType: "image/webp", body: "Belle rando aujourd’hui ! Le soleil se couche sur les Écrins.",
    altText: "Un coucher de soleil derrière les crêtes des Écrins", visualProfile: true,
  });
  if (withRecipeEntries) sources.push(
    { ...sources[0], postId: "051ba30f-7c46-44eb-94f8-13b8593a1c4f", mediaId: "75f711f0-681a-49e1-9ab2-9abb1c586a5b", file: "recette.webp", body: "Recette photo · astronomie" },
    { ...sources[1], postId: "0cd6aa71-edac-44fd-9ca4-d8e2738efc57", mediaId: "75f711f0-681a-49e1-9ab2-9abb1c586a5c", file: "recette.mp4", body: "Recette Short · astronomie" },
  );
  return sources.map(item => ({
    ...item, bytes: readFileSync(item.path), originalKey: "nodefriends/media/" + item.file,
    publishedKey: "nodefriends/published/" + (item.kind === "PHOTO" ? "photo-v1/" : "av-v1/") + item.file,
  }));
}

export async function makeDemoSelector(app, people, { useRealFront = false, validateDatabase = demoDatabase } = {}) {
  const dbUrl = validateDatabase(process.env.NODEFRIENDS_DEMO_DATABASE_URL);
  if (process.env.NODEFRIENDS_DATABASE_URL !== dbUrl) throw Error("La démo ne peut pas utiliser la base NodeFriends ordinaire.");
  const cacheDir = await mkdtemp(join(tmpdir(), "nf-demo-vite-"));
  const vite = await createServer({ configFile: false, envDir: false, appType: "custom", cacheDir,
    server: { middlewareMode: true, hmr: false, watch: null } });
  const modules = await Promise.all([
    vite.ssrLoadModule("/app/sessions/prisma.server.ts"),
    vite.ssrLoadModule("/app/sessions/renewable-store.server.ts"),
    vite.ssrLoadModule("/app/sessions/cookies.server.ts"),
  ]);
  const [{ createNodeFriendsDb }, { createRenewableSessionStore }, { nodeFriendsSessionCookie, clearOpaqueCookie }] = modules;
  const db = createNodeFriendsDb(dbUrl);
  const store = createRenewableSessionStore(db, Buffer.from(process.env.NODEFRIENDS_SESSION_KEY, "base64url"));
  await db.$transaction(async tx => {
    for (const person of Object.values(people)) {
      await tx.nodeFriendsBetaInvite.upsert({ where: { userId: person.id }, create: { userId: person.id }, update: {} });
      await tx.nodeFriendsPublicIdentity.upsert({
        where: { userId: person.id }, create: { userId: person.id, username: person.username, avatarUrl: person.profileImageUrl }, update: { avatarUrl: person.profileImageUrl },
      });
      const profile = demoBio[person.username];
      if (profile) await tx.nodeFriendsProfileDetails.upsert({
        where: { userId: person.id }, update: {}, create: { userId: person.id, ...profile,
          ...(person.username === "alice" ? { coverKey: demoCover(person.id) } : {}) },
      });
    }
    const groupId = "5434a9ed-d9cc-4706-8382-031eb5da53d4";
    await tx.nodeFriendsGroup.upsert({
      where: { id: groupId }, update: {}, create: {
        id: groupId, name: "Coin des explorateurs", visibility: "OPEN", description: "Groupe fictif de démonstration.",
        members: { create: [{ userId: people.alice.id, role: "OWNER" }, { userId: people.bob.id, role: "MEMBER" }] },
      },
    });
    const demoPosts = [
      { id: "100bda66-35ec-476d-926b-59ca34aa6972", authorId: people.alice.id, audience: "PUBLIC",
        body: "Bienvenue dans la démo NodeFriends ! Ce contenu est fictif.", commentPolicy: "MEMBERS" },
      { id: "b83c6ac7-a606-4aeb-a0c1-8f685dc883ff", authorId: people.bob.id, audience: "FRIENDS",
        body: "Publication de Bob réservée à ses amis.", commentPolicy: "FRIENDS" },
      { id: "a93c5f8c-4956-42c5-ab5f-3f020f020d4c", authorId: people.alice.id, audience: "FRIENDS", groupId,
        body: "Premier message dans le groupe de démonstration.", commentPolicy: "MEMBERS" },
    ];
    // Supply enough different publications to exercise the personalization threshold
    // directly in the demo, without having to publish or import anything.
    if (process.env.NODEFRIENDS_FEED_PERSONALIZATION === "1" && process.env.NODEFRIENDS_DEMO_RANKING_CASE !== "1") {
      const topics = [
        [people.alice, "Astronomie : quel est ton meilleur souvenir sous les étoiles ? #Astronomie"],
        [people.bob, "Randonnée : un sentier tranquille au lever du soleil. #Montagne"],
        [people.alice, "Musique : trois titres pour une soirée karaoké. #Musique"],
        [people.bob, "Cinéma : on se refait une soirée courts-métrages ? #Cinéma"],
        [people.alice, "Voyage : carnet de balade dans les rues de Lisbonne. #Voyage"],
        [people.bob, "Programmation : un défi créatif pour ce week-end. #Programmation"],
        [people.alice, "VR : quelles ambiances aimerais-tu retrouver dans un monde social ? #VR"],
      ];
      for (const [i, [person, body]] of topics.entries()) {
        demoPosts.push({ id: "7346eca4-76f1-46c7-b685-" + String(i + 1).padStart(12, "0"),
          authorId: person.id, audience: "PUBLIC", body, commentPolicy: "MEMBERS",
          createdAt: new Date(Date.UTC(2025, 0, 15, 10, i)) });
      }
    }
    for (const post of demoPosts) {
      await tx.nodeFriendsPublication.upsert({ where: { id: post.id }, create: post, update: {} });
    }
    for (const media of demoMultimedia(process.env.NODEFRIENDS_DEMO_RANKING_CASE === "1")) {
      const { mimeType, kind, body, altText } = media, sizeBytes = media.bytes.length;
      await tx.nodeFriendsMedia.upsert({
        where: { id: media.mediaId }, update: {},
        create: { id: media.mediaId, ownerId: people.alice.id, kind, fileName: media.file,
          objectKey: media.originalKey, sizeBytes, mimeType, ready: true },
      });
      // These are separate fictitious posts. Text-only examples remain text-only.
      await tx.nodeFriendsPublication.upsert({
        where: { id: media.postId }, update: {},
        create: { id: media.postId, authorId: people.alice.id, body, audience: "PUBLIC", commentPolicy: "MEMBERS", ...(media.visualProfile ? { createdAt: new Date() } : {}),
          publishedMedia: { create: { position: 1, mediaId: media.mediaId, kind,
            objectKey: media.publishedKey, sizeBytes, mimeType, altText } } },
      });
    }
  });
  const stop = async () => {
    await db.$disconnect();
    await vite.close();
    await rm(cacheDir, { recursive: true, force: true });
  };
  if (useRealFront) return stop;
  const cards = demoAccounts.map(p => `<form method="post" action="/__demo">`
    + `<button name="account" value="${p.username}">Continuer avec ${p.label}</button>`
    + `<p>${p.admin ? "Admin NodeWorld VR fictif" : "Membre fictif"} · UUID : <code>${p.id}</code></p></form>`).join("");
  app.use("/__demo", (_req, res, next) => {
    res.set({ "Cache-Control": "no-store", "X-Robots-Tag": "noindex", "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; form-action 'self'; frame-ancestors 'none'; style-src 'unsafe-inline'" });
    next();
  });
  app.get("/__demo", (_req, res) => res.type("html").send(`<!doctype html><html lang="fr"><meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1"><title>NodeFriends · Démo locale</title>
    <style>body{font:1rem system-ui;max-width:42rem;margin:3rem auto;padding:0 1rem;background:#0d1524;color:#fff}
    a{color:#a7cdff}form{padding:1rem;border-bottom:1px solid #536280}button{font:inherit;padding:.45rem .8rem}code{overflow-wrap:anywhere}</style>
    <main><h1>NodeFriends · Démo locale</h1><p>Données fictives, sans compte ni connexion NodeWorld VR réelle.</p>
    ${cards}<form method="post" action="/__demo"><button name="account" value="guest">Consulter en visiteur</button></form>
    <p>Pour tester deux comptes en parallèle, ouvre deux profils de navigateur distincts.</p></main></html>`));
  app.post("/__demo", (req, res, next) => {
    if (req.get("Origin") !== new URL(process.env.COGNITO_REDIRECT_URI).origin) return res.sendStatus(403);
    next();
  }, (await import("express")).default.urlencoded({ extended: false, limit: "1kb", parameterLimit: 2 }), async (req, res) => {
    const name = req.body?.account;
    if (name === "guest") {
      res.set("Set-Cookie", await clearOpaqueCookie(nodeFriendsSessionCookie));
      return res.redirect(303, "/");
    }
    if (typeof name !== "string" || !Object.hasOwn(people, name)) return res.sendStatus(404);
    const person = people[name];
    const expires = new Date(Date.now() + 8 * 60 * 60 * 1000);
    const { token, firstLogin } = await store.issueFromLogin(person.id, {
      issuer: process.env.COGNITO_ISSUER, subject: person.id,
      idToken: "friend-fixture-" + name, refreshToken: "not-a-real-token", idTokenExpiresAt: expires,
    }, expires, "/fil");
    res.set("Set-Cookie", await nodeFriendsSessionCookie.serialize(token));
    return res.redirect(303, firstLogin ? "/bienvenue" : "/fil");
  });
  app.get("/auth/start", (_req, res) => res.redirect(303, "/__demo"));
  return stop;
}

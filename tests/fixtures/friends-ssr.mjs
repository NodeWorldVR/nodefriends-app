// SSR réel pour Playwright et la démo locale, API NodeWorld en mémoire.
import { randomUUID } from "node:crypto";
import { once } from "node:events";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { createServer } from "node:https";
import { createServer as createHttp } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import express from "express";
import { createRequestHandler } from "@react-router/express";

const demo = process.env.NODEFRIENDS_DEMO_FIXTURE === "1";
const { demoAccounts, demoDatabase, renderDemoDatabase, renderDemoOrigin } = demo ? await import("../../scripts/demo-nodeworld-config.mjs") : {};
const hosted = demo && process.env.NODEFRIENDS_HOSTED_ORIGIN;
const hostedTest = hosted && process.env.NODEFRIENDS_HOSTED_TEST === "1";
const validateDatabase = hosted && !hostedTest ? renderDemoDatabase : demoDatabase;
if (hosted && (hostedTest ? !/^https:\/\/127\.0\.0\.1:[1-9][0-9]*$/.test(hosted) : renderDemoOrigin(hosted) !== hosted)) throw Error("Origine démo incorrecte.");
if (demo && (!process.send || validateDatabase(process.env.NODEFRIENDS_DEMO_DATABASE_URL) !== process.env.NODEFRIENDS_DATABASE_URL ||
    process.env.NODEWORLD_API_URL !== "https://nodeworld.example/" || process.env.COGNITO_ISSUER !== "https://nodeworld.example/issuer")) {
  throw Error("La démo est réservée à son processus et sa base locale.");
}
const profiles = demo
  ? demoAccounts.map(({ id, username, label }) => ({ id, username, displayName: label, createdAt: "2025-01-15T12:00:00.000Z", email: username + "@example.test", profileImageUrl: null }))
  : ["alice", "bob", "attente"].map(username => ({ id: randomUUID(), username, profileImageUrl: null }));
const people = Object.fromEntries(profiles.map(person => [person.username, person]));
const demoFrontPath = demo && process.env.NODEWORLD_DEMO_FRONT_DIR;
const client = hosted && process.env.NODEWORLD_DEMO_CLIENT;
if (hosted && !client) throw Error("Le front de démonstration compilé est obligatoire.");
const provider = (demoFrontPath || client) ? (await import("./demo-nodeworld-auth.mjs")).makeDemoAuth(people, process.env.COGNITO_ISSUER) : null;
let demoFront;
const fixtureUsername = token => provider ? provider.username(token) : /^friend-fixture-([a-z]+)$/.exec(token ?? "")?.[1];
const mockIdentity = name => demo ? (({ id, username, displayName, createdAt, profileImageUrl }) => ({ id, username, displayName, createdAt, profileImageUrl }))(people[name]) : people[name];
const mentionsFixture = process.env.NODEFRIENDS_MENTIONS_FIXTURE === "1";
const searchFixture = process.env.NODEFRIENDS_SEARCH_FIXTURE === "1";
let searchOutage = false;
let friendsOutage = false;
let mentionProfileOutage = false;
const accountIdentityFixture = process.env.NODEFRIENDS_ACCOUNT_IDENTITY_FIXTURE === "1";
let accountIdentityMode = "normal";
let searchDelay = 0;
const profileFixture = process.env.NODEFRIENDS_PROFILE_FIXTURE === "1";
let updatedProfileUsername;
let profileChatHistoryReads = 0;
const profileCoverKey = profileFixture ? "nodefriends/profils/" + people.alice.id + "/" + randomUUID() + ".webp" : null;
if (profileFixture) people.alice.profileImageUrl = "https://nodeworld.example/static/test-avatar.webp";
const requests = new Map();
const friends = new Set();
const accountsBlocked = new Map();
const isSharedBlock = (from, to) => Boolean(accountsBlocked.get(from)?.has(to) || accountsBlocked.get(to)?.has(from));
let waitlisted = true;
let nextBlockFailure;
let adminEnabled = process.env.NODEFRIENDS_MODERATION_FIXTURE === "1";
let acceptedWaitlistSends = 0;
process.on("message", command => {
  if (command === "admit") {
    waitlisted = false;
    process.send("admitted");
  }
  if (command === "remove-admin") {
    adminEnabled = false;
    process.send("admin-removed");
  }
  if (command?.blockFailure) {
    nextBlockFailure = command.blockFailure;
    process.send("block-failure-ready");
  }
  if (profileFixture && command === "profile-rename") {
    updatedProfileUsername = "alice_renommee";
    process.send("profile-renamed");
  }
  if (profileFixture && command === "profile-reads") process.send(profileChatHistoryReads);
  if (searchFixture && command?.search !== undefined) {
    searchOutage = command.search === "unavailable";
    searchDelay = command.search === "delay" ? 350 : 0;
    process.send("search-fixture-updated");
  }
  if (mentionsFixture && typeof command?.mentionProfileOutage === "boolean") {
    mentionProfileOutage = command.mentionProfileOutage;
    process.send("mention-profile-outage-updated");
  }
  if (typeof command?.friendsOutage === "boolean") {
    friendsOutage = command.friendsOutage;
    process.send("friends-outage-updated");
  }
  if (accountIdentityFixture && typeof command?.accountIdentityMode === "string") {
    accountIdentityMode = command.accountIdentityMode;
    process.send("account-identity-mode-updated");
  }
  if (command === "stats") process.send({ acceptedWaitlistSends });
});
const pair = (a, b) => [a, b].sort().join(":");
if (demo) {
  friends.add(pair("alice", "bob"));
  if ((hosted && !hostedTest) || process.env.NODEFRIENDS_DEMO_VISUAL_PROFILE === "1")
    requests.set("0da71e55-05c3-4f90-b2a7-cb89a7cb660d", { id: "0da71e55-05c3-4f90-b2a7-cb89a7cb660d", from: "lina", to: "alice" });
}
const dmFixture = process.env.NODEFRIENDS_DM_FIXTURE === "1"
  ? await (await import("./messenger-upstream.mjs")).makeMessengerFixture(demo ? Object.fromEntries(Object.keys(people).map(name => [name, mockIdentity(name)])) : people, (a, b) => friends.has(pair(a, b)), isSharedBlock, fixtureUsername) : null;
if (demo && dmFixture) {
  dmFixture.command({ op: "external", from: "bob", to: "alice", body: "Tu as d’autres photos de la randonnée ?" });
  dmFixture.command({ op: "external", from: "alice", to: "bob", body: "Salut Bob, ceci est un message de démonstration." });
  dmFixture.command({ op: "external", from: "bob", to: "alice", body: "Salut Alice ! Je teste NodeFriends en local." });
}
if (dmFixture) process.on("message", command => {
  if (command && typeof command === "object" && command.dm) process.send(dmFixture.command(command.dm));
});
const json = Response.json.bind(Response);
const conflict = () => json({}, { status: 409 });
const missing = () => json({}, { status: 404 });
const requestFor = (from, to) => [...requests.values()].find(entry => entry.from === from && entry.to === to);

const exportFixture = process.env.NODEFRIENDS_EXPORT_FIXTURE === "1";
const exportIds = { newest: randomUUID(), older: randomUUID(), thread: randomUUID() };
const exportPhoto = Buffer.from([82, 73, 70, 70, 0, 255, 1, 5]);
const exportChecks = { deleted: 0, pages: 0, history: 0 };
let pauseFirstExport, releaseExport;
if (exportFixture) process.on("message", cmd => {
  if (cmd === "export-stats") process.send(exportChecks);
  if (cmd === "export-pause") {
    pauseFirstExport = new Promise(resolve => { releaseExport = resolve; });
    process.send("export-paused");
  }
  if (cmd === "export-release") { releaseExport?.(); process.send("export-released"); }
});
const externalFetch = globalThis.fetch;
globalThis.fetch = async (input, init) => {
  const url = new URL(input instanceof Request ? input.url : input);
  if (url.origin !== "https://nodeworld.example") {
    if (demo && url.origin !== process.env.NODEFRIENDS_MEDIA_S3_ENDPOINT) throw Error("Appel externe désactivé dans la démo.");
    return externalFetch(input, init);
  }
  if (provider && url.pathname === "/issuer/.well-known/openid-configuration") return provider.discovery(demoFront.origin);
  if (provider && url.pathname === "/issuer/keys") return provider.keys();
  if (provider && url.pathname === "/issuer/token" && init.method === "POST") return provider.token(new URLSearchParams(init.body));
  const bearer = new Headers(init?.headers).get("Authorization")?.match(/^Bearer (\S+)$/)?.[1];
  const me = fixtureUsername(bearer);
  if (!Object.hasOwn(people, me)) return json({}, { status: 401 });
  if (url.pathname === "/auth/session") return json({ isAdmin: adminEnabled && me === "alice" });
  if (exportFixture && url.pathname === "/chat/account-export") {
    exportChecks.pages++;
    if (me === "alice" && !url.searchParams.has("before")) await pauseFirstExport;
    if (me === "attente") return json({ error: "Waitlist" }, { status: 403 });
    if (url.searchParams.has("before")) {
      if (me === "bob") return json({ error: "Fixture interrupted" }, { status: 503 });
      return json({ before: null, messages: [{
        id: exportIds.older, conversationId: exportIds.thread, contact: "bob", direction: "sent",
        text: "Texte envoyé", createdAt: "2026-12-08T15:00:00.000Z", hasImage: false,
      }] });
    }
    const newest = "2026-12-08T16:00:00.000Z";
    return json({ before: newest + "~" + exportIds.newest, messages: [{
      id: exportIds.newest, conversationId: exportIds.thread, contact: "bob", direction: "received",
      text: "Texte reçu", createdAt: newest, hasImage: true,
    }] });
  }
  if (exportFixture && url.pathname === "/chat/account-export/images/" + exportIds.newest) {
    return new Response(exportPhoto, { headers: { "content-type": "image/webp", "content-length": String(exportPhoto.length) } });
  }
  if (exportFixture && /^\/chat\/[^/]+\/messages$/.test(url.pathname)) exportChecks.history++;
  if (searchFixture && url.pathname === "/profiles/me") {
    if (searchOutage) return json({}, { status: 503 });
    if (searchDelay) await new Promise(resolve => setTimeout(resolve, searchDelay));
    return json({ user: people[me], waitlisted: me === "attente" && waitlisted });
  }
  if (profileFixture && url.pathname === "/profiles/me") return json({ user: { ...people[me], ...(me === "alice" && updatedProfileUsername ? { username: updatedProfileUsername } : {}) }, waitlisted: me === "attente" && waitlisted });
  if (accountIdentityFixture && url.pathname === "/profiles/me") {
    if (accountIdentityMode === "unavailable") return json({}, { status: 503 });
    const holder = accountIdentityMode === "wrong" ? people.bob : people[me];
    return json({ user: { ...holder, email: holder.username === "alice" ? "alice@example.test" : null,
      birthDate: "1998-05-04", unusedPrivateField: "marqueur-profil-non-affiché" } });
  }
  if (me === "attente" && waitlisted) return json({ error: "Waitlist" }, { status: 403 });
  const path = url.pathname;
  if (path === "/blocks") {
    const owned = accountsBlocked.get(me) ?? new Map();
    if (init.method === "GET") return json({ blocks: Array.from(owned, ([name, createdAt]) => ({ user: people[name], createdAt })) });
    if (init.method === "POST") {
      const { userId } = JSON.parse(init.body);
      const target = Object.keys(people).find(name => people[name].id === userId);
      if (!target || target === me) return missing();
      if (nextBlockFailure === "refused" || nextBlockFailure === "before") {
        const status = nextBlockFailure === "refused" ? 403 : 502;
        nextBlockFailure = undefined;
        return json({}, { status });
      }
      if (!owned.has(target)) {
        owned.set(target, new Date().toISOString());
        accountsBlocked.set(me, owned);
        friends.delete(pair(me, target));
        for (const [id, request] of requests) if (pair(request.from, request.to) === pair(me, target)) requests.delete(id);
        dmFixture?.notifyBlock(me, target);
      }
      if (nextBlockFailure === "after") {
        nextBlockFailure = undefined;
        return json({}, { status: 502 });
      }
      return json({ block: { user: people[target], createdAt: owned.get(target) } }, { status: 201 });
    }
  }
  if (path.startsWith("/blocks/") && init.method === "DELETE") {
    const target = Object.keys(people).find(name => people[name].id === path.slice(8));
    if (!target || !accountsBlocked.get(me)?.delete(target)) return missing();
    dmFixture?.notifyBlock(me, target);
    return json({ success: true });
  }
  if (dmFixture && (path === "/chat" || path.startsWith("/chat/"))) {
    if (profileFixture && init.method === "GET" && /^\/chat\/[^/]+\/messages$/.test(path)) profileChatHistoryReads++;
    return dmFixture.api(me, url, init);
  }
  if (path === "/profiles/me") return json({ user: people[me], ...(demo ? { onboardingRequired: false, banned: false, waitlisted: false, channels: ["BETA"] } : {}) });
  const readerSubject = path.startsWith("/profiles/") ? Object.values(people).find(person => person.id === path.slice(10)) : null;
  if (readerSubject) {
    if (mentionProfileOutage && me === "attente") return json({}, { status: 503 });
    const target = readerSubject.username;
    if (profileFixture && me === target) {
      if (me === "attente") return json({ error: "Waitlist" }, { status: 403 });
      return json({ user: { ...readerSubject, createdAt: me === "alice" ? "2024-01-19T14:00:00.000Z" : "2025-03-19T00:00:00.000Z",
        email: "private-profile@test.invalid" }, restricted: false, relation: "self" });
    }
    if (!mentionsFixture && me === "attente" && target === "alice") return missing();
    const relation = isSharedBlock(me, target) || dmFixture?.relation(me, target) || !mentionsFixture && me === "alice" && target === "attente" ? "blocked"
      : friends.has(pair(me, target)) ? "friends"
      : requestFor(me, target) ? "requestSent" : requestFor(target, me) ? "requestReceived" : "none";
    if (profileFixture && relation === "friends") {
      return json({ user: { ...readerSubject, createdAt: target === "alice" ? "2024-01-19T14:00:00.000Z" : "2025-03-19T00:00:00.000Z" },
        relation, restricted: false });
    }
    const requestId = relation === "requestSent" ? requestFor(me, target)?.id
      : relation === "requestReceived" ? requestFor(target, me)?.id : null;
    return json({ user: mockIdentity(target), relation, requestId: requestId ?? null });
  }
  if (init.method === "GET") {
    if (path === "/friends") return friendsOutage ? json({}, { status: 503 }) : json({ friends: Object.values(people).filter(p => friends.has(pair(me, p.username))).map(p => mockIdentity(p.username)) });
    if (path === "/friends/requests") return json({ requests: [...requests.values()].filter(r => r.to === me).map(r => ({
      id: r.id, requester: mockIdentity(r.from),
    })) });
    if (path === "/friends/requests/sent") return json({ requests: [...requests.values()].filter(r => r.from === me).map(r => ({
      id: r.id, recipient: mockIdentity(r.to),
    })) });
  }
  if (init.method === "POST" && path === "/friends/request") {
    const { username } = JSON.parse(init.body);
    if (me === "attente") {
      acceptedWaitlistSends++;
      await new Promise(resolve => setTimeout(resolve, 120));
    }
    if (username === "comptebloque") return json({ error: "You blocked this user" }, { status: 403 });
    if (!Object.hasOwn(people, username) || me === username || isSharedBlock(me, username)) return missing();
    if (friends.has(pair(me, username)) || requestFor(me, username)) return conflict();
    const inverse = requestFor(username, me);
    if (inverse) {
      requests.delete(inverse.id);
      friends.add(pair(me, username));
      dmFixture?.notifyFriend(username, me, inverse.id, true);
      return json({ accepted: true });
    }
    const id = randomUUID();
    requests.set(id, { id, from: me, to: username });
    dmFixture?.notifyFriend(username, me, id, false);
    return json({ request: { id, recipient: mockIdentity(username) } });
  }
  const action = path.match(/^\/friends\/request\/([a-f0-9-]+)(?:\/(accept|reject))?$/i);
  if (action) {
    const [, id, command] = action;
    const pending = requests.get(id);
    if (!pending || isSharedBlock(pending.from, pending.to)) return missing();
    if (init.method === "DELETE" && !command && pending.from === me) {
      requests.delete(id);
      return json({ success: true });
    }
    if (init.method === "POST" && command && pending.to === me) {
      if (command === "accept") {
        friends.add(pair(pending.from, me));
        dmFixture?.notifyFriend(pending.from, me, id, true);
      }
      requests.delete(id);
      return json({ success: true });
    }
  }
  const userId = path.match(/^\/friends\/([a-f0-9-]+)$/i)?.[1];
  if (init.method === "DELETE" && userId) {
    const other = Object.values(people).find(person => person.id === userId);
    if (other && friends.delete(pair(me, other.username))) return json({ success: true });
  }
  return missing();
};

const demoData = demo ? await import("./demo-nodeworld.mjs") : null;
const blobs = new Map();
if (demoData) {
  blobs.set("/nf-fixture/" + demoData.demoCover(people.alice.id), demoData.demoArtwork("alpes-demo"));
  for (const entry of demoData.demoMultimedia(process.env.NODEFRIENDS_DEMO_RANKING_CASE === "1")) {
    blobs.set("/nf-fixture/" + entry.originalKey, entry.bytes);
    blobs.set("/nf-fixture/" + entry.publishedKey, entry.bytes);
  }
}
if (profileCoverKey) {
  const { default: sharp } = await import("sharp");
  blobs.set("/nf-fixture/" + profileCoverKey,
    await sharp({ create: { width: 21, height: 12, channels: 3, background: "blue" } }).webp().toBuffer());
}
const s3 = createHttp(async (request, response) => {
  if (!(request.url?.startsWith("/nf-fixture/nodefriends/media/") || request.url?.startsWith("/nf-fixture/nodefriends/published/photo-v1/") || request.url?.startsWith("/nf-fixture/nodefriends/published/av-v1/") || request.url?.startsWith("/nf-fixture/nodefriends/groupes/") || request.url?.startsWith("/nf-fixture/nodefriends/export/") || ((profileFixture || demo) && request.url?.startsWith("/nf-fixture/nodefriends/profils/"))) || !request.headers.authorization?.startsWith("AWS4-HMAC-SHA256 ")) {
    response.writeHead(403).end();
    return;
  }
  const key = new URL(request.url, "http://127.0.0.1").pathname;
  if (request.method === "PUT") {
    const parts = [];
    for await (const chunk of request) parts.push(chunk);
    blobs.set(key, Buffer.concat(parts));
    response.writeHead(200).end();
    return;
  }
  if (request.method === "DELETE" && key.startsWith("/nf-fixture/nodefriends/export/")) {
    if (blobs.delete(key)) exportChecks.deleted++;
    response.writeHead(204).end();
    return;
  }
  if (profileFixture && request.method === "DELETE" && key.startsWith("/nf-fixture/nodefriends/profils/")) {
    blobs.delete(key);
    response.writeHead(204).end();
    return;
  }
  if (request.method === "GET" && blobs.has(key)) {
    const object = blobs.get(key);
    const range = /^bytes=(\d+)-(\d+)$/.exec(request.headers.range ?? "");
    if (range) {
      const start = Number(range[1]);
      const end = Number(range[2]);
      response.writeHead(206, { "Content-Length": end - start + 1, "Content-Range": `bytes ${start}-${end}/${object.length}` }).end(object.subarray(start, end + 1));
      return;
    }
    response.writeHead(200, { "Content-Length": object.length }).end(object);
    return;
  }
  response.writeHead(404).end();
}).listen(0, "127.0.0.1");
await once(s3, "listening");
Object.assign(process.env, {
  NODEFRIENDS_MEDIA_S3_ENDPOINT: `http://127.0.0.1:${s3.address().port}`,
  NODEFRIENDS_MEDIA_S3_BUCKET: "nf-fixture", NODEFRIENDS_MEDIA_S3_REGION: "us-east-1",
  NODEFRIENDS_MEDIA_S3_ACCESS_KEY_ID: "local-fixture", NODEFRIENDS_MEDIA_S3_SECRET_ACCESS_KEY: "local-fixture-only",
});

const build = await import("../../build/server/index.js");
const app = express();


const directory = mkdtempSync(join(tmpdir(), "nf-friends-tls-"));
const key = join(directory, "local.key");
const cert = join(directory, "local.crt");
let server, tls;
try {
  execFileSync("openssl", ["req", "-x509", "-newkey", "rsa:2048", "-keyout", key, "-out", cert,
    "-days", "1", "-nodes", "-subj", "/CN=127.0.0.1", "-addext", "subjectAltName=IP:127.0.0.1"], { stdio: "ignore" });
  tls = { key: readFileSync(key), cert: readFileSync(cert) };
  server = hosted && !hostedTest ? createHttp(app) : createServer(tls, app);
} finally {
  rmSync(directory, { recursive: true, force: true });
}
if (!hosted) {
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
}
const origin = hosted || `https://127.0.0.1:${server.address().port}`;
process.env.COGNITO_REDIRECT_URI = origin + "/auth/callback";
if (demoData) for (const name of ["alice", "bob", "lina"]) people[name].profileImageUrl = origin + "/demo-art/" + name + ".webp";
if (provider) {
  try {
    const gate = hosted && (await import("../../scripts/demo-render-gate.mjs")).makeRenderGate({
      origin, password: process.env.NODEFRIENDS_DEMO_ACCESS_PASSWORD,
    });
    if (gate) {
      app.set("trust proxy", true);
      app.use((req, _res, next) => {
        req.headers["x-forwarded-proto"] = "https";
        req.headers["x-forwarded-host"] = new URL(origin).host;
        next();
      });
      app.use(gate.app);
    }
    const shared = gate && { server, origin, admitted: gate.admitted, client };
    demoFront = await (await import("./demo-nodeworld-front.mjs")).makeDemoFront({
      path: demoFrontPath, tls, auth: provider, messenger: dmFixture, callback: process.env.COGNITO_REDIRECT_URI, api: fetch, shared,
    });
    if (gate) app.use((req, res, next) => {
      if (/^\/(?:login|gate|__demo|__api|assets|world)(?:\/|$)/.test(req.path) ||
          ["/favicon.svg", "/site.webmanifest", "/NodeWorldLogo_white.png"].includes(req.path)) {
        return demoFront.app(req, res, next);
      }
      next();
    });
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}
const stopDemo = demoData ? await demoData.makeDemoSelector(app, people, { useRealFront: Boolean(provider), validateDatabase }) : null;
if (demoData) for (const name of ["alice", "bob", "lina"]) app.get("/demo-art/" + name + ".webp", (_req, res) =>
  res.set({ "Cache-Control": "private, max-age=3600", "X-Content-Type-Options": "nosniff" })
    .type("image/webp").send(demoData.demoArtwork(name)));
app.use(express.static("build/client", hosted ? { cacheControl: false } : undefined));
app.all("/{*splat}", createRequestHandler({ build, mode: "production" }));
if (hosted) {
  server.listen(Number(process.env.PORT), hostedTest ? "127.0.0.1" : "0.0.0.0");
  await once(server, "listening");
}
process.send({ profileCoverKey, port: server.address().port, people, frontOrigin: demoFront?.origin });
process.once("disconnect", async () => {
  dmFixture?.stop();
  await demoFront?.close();
  await stopDemo?.();
  server.close(() => process.exit(0));
  server.closeAllConnections();
  s3.close();
  s3.closeAllConnections();
});

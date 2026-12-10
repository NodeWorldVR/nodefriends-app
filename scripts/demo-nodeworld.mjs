import { fork, spawn } from "node:child_process";
import { once } from "node:events";
import { randomBytes } from "node:crypto";
import { readFile } from "node:fs/promises";
import { resolve, join } from "node:path";
import { demoDatabase } from "./demo-nodeworld-config.mjs";

try {
  const database = demoDatabase(process.env.NODEFRIENDS_DEMO_DATABASE_URL);
  const frontPath = process.env.NODEWORLD_DEMO_FRONT_DIR && resolve(process.env.NODEWORLD_DEMO_FRONT_DIR);
  if (frontPath) {
    const pkg = JSON.parse(await readFile(join(frontPath, "package.json"), "utf8"));
    if (pkg.name !== "@nodeworldvr/app") throw Error("NODEWORLD_DEMO_FRONT_DIR doit désigner le checkout NodeWorldVR/app.");
  }
  // No fallback to the regular database, Cognito or the user's NodeWorld API.
  const env = {
    PATH: process.env.PATH, SystemRoot: process.env.SystemRoot, TEMP: process.env.TEMP, TMP: process.env.TMP,
    NODEFRIENDS_DATABASE_URL: database,
    NODEFRIENDS_DEMO_DATABASE_URL: database,
    NODEWORLD_DEMO_FRONT_DIR: frontPath,
    NODEFRIENDS_FEED_PERSONALIZATION: process.env.NODEFRIENDS_FEED_PERSONALIZATION === "1" ? "1" : "",
    NODEFRIENDS_DEMO_VISUAL_PROFILE: process.env.NODEFRIENDS_DEMO_VISUAL_PROFILE === "1" ? "1" : "",
    NODEFRIENDS_DEMO_FIXTURE: "1",
    NODEFRIENDS_MODERATION_FIXTURE: "1",
    NODEFRIENDS_DM_FIXTURE: "1",
    NODEFRIENDS_MENTIONS_FIXTURE: "1",
    NODEFRIENDS_SESSION_KEY: randomBytes(32).toString("base64url"),
    NODEFRIENDS_OIDC_TRANSACTION_SECONDS: "300",
    COGNITO_REFRESH_TOKEN_VALIDITY_SECONDS: "28800",
    COGNITO_CLIENT_AUTH_METHOD: "none",
    COGNITO_ISSUER: "https://nodeworld.example/issuer",
    COGNITO_WEB_CLIENT_ID: "demo-local",
    NODEWORLD_API_URL: "https://nodeworld.example/",
  };
  const npm = process.env.npm_execpath;
  if (!npm) throw new Error("Lance la démo via npm run demo:nodeworld.");
  async function run(...args) {
    const job = spawn(process.execPath, [npm, ...args], { env, stdio: "inherit" });
    const [code] = await once(job, "exit");
    if (code !== 0) throw new Error("La préparation locale a échoué : " + args.join(" "));
  }
  await run("exec", "--", "prisma", "migrate", "deploy");
  await run("run", "build");
  const child = fork("tests/fixtures/friends-ssr.mjs", [], {
    env: { ...env, NODE_ENV: "production" }, stdio: ["ignore", "inherit", "inherit", "ipc"],
  });
  const done = once(child, "exit");
  const stop = () => { if (child.connected) child.disconnect(); };
  for (const signal of ["SIGINT", "SIGTERM"]) process.once(signal, stop);
  const [ready] = await Promise.race([
    once(child, "message"), done.then(([code]) => { throw new Error("La démo n’a pas démarré : " + code); }),
  ]);
  const url = "https://127.0.0.1:" + ready.port + (ready.frontOrigin ? "/" : "/__demo");
  if (typeof process.send === "function") process.send({ url, frontOrigin: ready.frontOrigin });
  console.log("NodeFriends en démo locale : " + url);
  if (ready.frontOrigin) console.log("Front NodeWorld connecté au mock : " + ready.frontOrigin + "/login");
  console.log("Certificat auto-signé pour cette session locale ; Ctrl+C pour arrêter.");
  const [code] = await done;
  if (code) process.exitCode = code;
} catch (error) {
  console.error(error instanceof Error ? error.message : "Impossible de démarrer la démo locale.");
  process.exitCode = 1;
}

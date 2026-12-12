import { fork, spawn } from "node:child_process";
import { once } from "node:events";
import { randomBytes } from "node:crypto";
import { access } from "node:fs/promises";
import { join, resolve } from "node:path";
import { renderDemoDatabase, renderDemoOrigin } from "./demo-nodeworld-config.mjs";

try {
  if (process.env.RENDER !== "true") throw Error("Lanceur réservé à la démo Render.");
  const origin = renderDemoOrigin(process.env.RENDER_EXTERNAL_URL);
  const database = renderDemoDatabase(process.env.NODEFRIENDS_DEMO_DATABASE_URL);
  const password = process.env.NODEFRIENDS_DEMO_ACCESS_PASSWORD;
  if (!password || password.length < 24 || password.length > 200) throw Error("Code démo requis (24 à 200 caractères).");
  const port = Number(process.env.PORT);
  if (!Number.isInteger(port) || port < 1024 || port > 65535) throw Error("Port Render invalide.");
  const client = resolve("nodeworld-demo-client");
  await access(join(client, "index.html"));
  const env = {
    PATH: process.env.PATH, NODE_ENV: "production", PORT: String(port),
    NODEFRIENDS_HOSTED_ORIGIN: origin, NODEFRIENDS_DEMO_ACCESS_PASSWORD: password,
    NODEWORLD_DEMO_CLIENT: client, NODEFRIENDS_DATABASE_URL: database, NODEFRIENDS_DEMO_DATABASE_URL: database,
    NODEFRIENDS_FEED_PERSONALIZATION: "1", NODEFRIENDS_DEMO_FIXTURE: "1", NODEFRIENDS_MODERATION_FIXTURE: "1",
    NODEFRIENDS_DM_FIXTURE: "1", NODEFRIENDS_MENTIONS_FIXTURE: "1",
    NODEFRIENDS_SESSION_KEY: randomBytes(32).toString("base64url"),
    NODEFRIENDS_OIDC_TRANSACTION_SECONDS: "300", COGNITO_REFRESH_TOKEN_VALIDITY_SECONDS: "28800",
    COGNITO_CLIENT_AUTH_METHOD: "none", COGNITO_ISSUER: "https://nodeworld.example/issuer",
    COGNITO_WEB_CLIENT_ID: "demo-local", NODEWORLD_API_URL: "https://nodeworld.example/",
  };
  // Do not forward the database URL, password, or Prisma stdout to the deployment logs.
  const migrate = spawn(process.execPath, ["node_modules/prisma/build/index.js", "migrate", "deploy"], {
    env: { PATH: env.PATH, NODEFRIENDS_DATABASE_URL: database }, stdio: "ignore",
  });
  const [status] = await once(migrate, "exit");
  if (status !== 0) throw Error("Migration refusée ou base de démo indisponible.");
  const child = fork("tests/fixtures/friends-ssr.mjs", [], { env, stdio: ["ignore", "inherit", "inherit", "ipc"] });
  const exited = once(child, "exit");
  for (const signal of ["SIGINT", "SIGTERM"]) process.once(signal, () => { if (child.connected) child.disconnect(); });
  await Promise.race([once(child, "message"), exited.then(() => { throw Error("Le serveur de démo n’a pas démarré."); })]);
  console.log("Démo isolée prête sur " + origin);
  const [code] = await exited;
  process.exitCode = code ?? 1;
} catch (error) {
  console.error(error instanceof Error ? error.message : "Impossible de démarrer la démo.");
  process.exitCode = 1;
}

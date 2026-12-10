import { spawn } from "node:child_process";
import { once } from "node:events";
import { randomUUID } from "node:crypto";
import { cp, mkdtemp, readFile, rm, symlink } from "node:fs/promises";
import { createServer } from "node:https";
import { tmpdir } from "node:os";
import { resolve, join } from "node:path";
import express from "express";
import { demoClient, demoPool } from "./demo-nodeworld-auth.mjs";

async function send(response, res) {
  res.status(response.status);
  const type = response.headers.get("content-type");
  if (type) res.type(type);
  if (response.body) res.send(Buffer.from(await response.arrayBuffer()));
  else res.end();
}

export async function makeDemoFront({ path, tls, auth, api, messenger, callback, shared }) {
  const checkout = path && resolve(path);
  const snapshot = !shared && await mkdtemp(join(tmpdir(), "nf-demo-front-"));
  const app = express();
  app.disable("x-powered-by");
  const server = shared?.server ?? createServer(tls, app).listen(0, "127.0.0.1");
  const close = async () => {
    if (!shared) { server.close(); server.closeAllConnections(); }
    if (snapshot) await rm(snapshot, { recursive: true, force: true });
  };
  try {
    if (!shared) await once(server, "listening");
    const origin = shared?.origin ?? ("https://127.0.0.1:" + server.address().port);
    const client = shared?.client ?? join(snapshot, "build", "client");
    const sharedHtml = shared && (await readFile(join(client, "index.html"), "utf8"))
      .replace("<head>", `<head><script>(()=>{try{const key="nodefriends-demo:nodeworld-generation", stamp=${JSON.stringify(randomUUID())}; if(localStorage.getItem(key)===stamp)return; const prefix=${JSON.stringify("CognitoIdentityServiceProvider." + demoClient + ".")}; for(const name of Object.keys(localStorage)) if(name.startsWith(prefix)) localStorage.removeItem(name); localStorage.setItem(key,stamp);}catch{}})();</script>`);
    app.use((_req, res, next) => {
      res.set({ "X-Robots-Tag": "noindex", "Referrer-Policy": "same-origin",
        "Content-Security-Policy": `default-src 'self'; connect-src 'self' ${origin.replace("https:", "wss:")}; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; frame-ancestors 'none'; form-action 'self'; base-uri 'none'` });
      next();
    });
    app.get("/__demo/authorize", (req, res) => {
      const current = new URL(req.originalUrl, origin);
      const target = auth.authorize(current.searchParams, callback);
      if (!target) return res.sendStatus(400);
      res.set("Cache-Control", "no-store").redirect(303, target);
    });
    const checkOrigin = (req, res, next) =>
      req.get("Origin") === origin ? next() : res.sendStatus(403);
    app.post("/__demo/cognito", checkOrigin,
      express.json({ type: ["application/x-amz-json-1.1", "application/json"], limit: "16kb" }), async (req, res) => {
      const operation = /^AWSCognitoIdentityProviderService\.([A-Za-z]+)$/.exec(req.get("x-amz-target") ?? "")?.[1];
      if (!operation || !req.body || typeof req.body !== "object") return res.sendStatus(400);
      res.set("Cache-Control", "no-store");
      return send(auth.cognito(operation, req.body), res);
    });
    app.post("/__api/staging-gate/ticket", checkOrigin, express.json({ limit: "8kb" }), async (req, res) => {
      const token = (req.get("Authorization") ?? "").match(/^Bearer (\S+)$/)?.[1];
      const account = token && auth.username(token);
      res.set("Cache-Control", "no-store");
      return send(auth.finish(req.body?.return, account), res);
    });
    app.use("/__api", (req, res, next) => {
      res.set("Cache-Control", "no-store");
      if (req.method !== "GET" && req.method !== "HEAD" && req.get("Origin") !== origin) return res.sendStatus(403);
      next();
    }, express.json({ limit: "32kb" }), async (req, res) => {
      const target = new URL(req.url, "https://nodeworld.example");
      if (target.origin !== "https://nodeworld.example" || target.pathname.startsWith("/issuer/")) return res.sendStatus(404);
      return send(await api(target, { method: req.method, headers: { Authorization: req.get("Authorization") ?? "" },
        body: req.body === undefined ? undefined : JSON.stringify(req.body) }), res);
    });
    if (messenger) server.on("upgrade", (req, socket) => {
      const request = new URL(req.url ?? "/", origin);
      if (request.pathname !== "/ws" || req.headers.origin !== origin || (shared && !shared.admitted(req))) return socket.destroy();
      messenger.upgrade(req, socket, request.searchParams.get("token"));
    });
    app.use(express.static(client, { index: false, redirect: false, cacheControl: !shared }));
    app.get("/{*splat}", (req, res, next) => {
      if (shared && !["/login", "/gate"].includes(req.path)) return next();
      if (!(req.get("Accept") ?? "").includes("text/html") || req.path.startsWith("/__")) return res.sendStatus(404);
      res.set("Cache-Control", "no-store");
      if (sharedHtml) return res.type("html").send(sharedHtml);
      return res.sendFile(join(client, "index.html"));
    });
    if (shared) return { origin, close, app };
    // Build an isolated snapshot; never load the checkout's .env files or publish anything from it.
    for (const name of ["src", "public", "package.json", "tsconfig.json", "vite.config.ts", "react-router.config.ts"]) {
      await cp(join(checkout, name), join(snapshot, name), { recursive: true, dereference: true });
    }
    await symlink(join(checkout, "node_modules"), join(snapshot, "node_modules"), process.platform === "win32" ? "junction" : "dir");
    const build = spawn(process.execPath, [join(snapshot, "node_modules", "@react-router", "dev", "bin.cjs"), "build"], {
      cwd: snapshot, stdio: "inherit",
      env: {
        PATH: process.env.PATH, SystemRoot: process.env.SystemRoot, TEMP: process.env.TEMP, TMP: process.env.TMP,
        VITE_API_URL: origin + "/__api", VITE_WEB_URL: origin, VITE_COGNITO_USER_POOL_ID: demoPool,
        VITE_COGNITO_CLIENT_ID: demoClient, VITE_COGNITO_ENDPOINT: origin + "/__demo/cognito",
        VITE_COGNITO_DOMAIN: "", VITE_POSTHOG_PROJECT_TOKEN: "", VITE_POSTHOG_HOST: origin,
      },
    });
    const [exit] = await once(build, "exit");
    if (exit !== 0) throw Error("Le build du front NodeWorld local a échoué. Vérifie que npm ci a été lancé dans son checkout.");
    return { origin, close, app };
  } catch (error) {
    await close();
    throw error;
  }
}

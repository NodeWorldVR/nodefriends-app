import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import express from "express";

const cookie = "__Host-nodefriends_demo_access";
const digest = value => createHash("sha256").update(value).digest();
export function makeRenderGate({ origin, password }) {
  if (!password || password.length < 24 || password.length > 200) throw Error("Code démo requis (24 à 200 caractères).");
  const answer = digest(password), token = randomBytes(32).toString("base64url"), tokenHash = digest(token);
  const host = new URL(origin).host;
  let attempts = 0, reset = 0;
  const admitted = req => req.headers.host === host && (req.headers.cookie ?? "").split(/;\s*/).some(part => {
    const [name, value] = part.split("=");
    return name === cookie && Boolean(value) && timingSafeEqual(digest(value), tokenHash);
  });
  const app = express.Router();
  const view = (res, status, message = "") => {
    res.set("Content-Security-Policy", "default-src 'none'; form-action 'self'; frame-ancestors 'none'");
    return res.status(status).type("html").send(`<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Accès à la démo NodeFriends</title><h1>Démo privée NodeFriends</h1><p>Données fictives uniquement. N’utilise aucun identifiant réel.</p><p>${message}</p><form action="/__access" method="post"><label>Code d’accès <input type="password" name="password" required maxlength="200"></label> <button type="submit">Ouvrir la démo</button></form></html>`);
  };
  app.get("/__health", (_req, res) => res.status(200).type("text").send("ok"));
  app.use((req, res, next) => {
    res.set({ "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow", "Referrer-Policy": "same-origin", "X-Content-Type-Options": "nosniff" });
    if (req.headers.host !== host) return res.sendStatus(421);
    next();
  });
  app.post("/__access", express.urlencoded({ extended: false, limit: "2kb" }), (req, res) => {
    if (req.get("Origin") !== origin) return res.sendStatus(403);
    const now = Date.now();
    if (now > reset) { attempts = 0; reset = now + 60_000; }
    if (attempts >= 20) return view(res, 429, "Trop de tentatives. Réessaie dans une minute.");
    if (typeof req.body?.password !== "string" || !timingSafeEqual(digest(req.body.password), answer)) {
      attempts++; return view(res, 401, "Code incorrect.");
    }
    const options = { secure: true, httpOnly: true, sameSite: "lax", path: "/" };
    // This process uses fresh demo keys. Never pass an old encrypted session to SSR.
    if (!admitted(req)) {
      res.clearCookie("__Host-nodefriends_session", options);
      res.clearCookie("__Host-nodefriends_oidc", options);
    }
    res.cookie(cookie, token, { ...options, maxAge: 8 * 60 * 60 * 1000 });
    return res.redirect(303, "/");
  });
  app.use((req, res, next) => {
    if (admitted(req)) return next();
    if (req.method === "GET" && (req.get("Accept") ?? "").includes("text/html")) return view(res, 401);
    return res.sendStatus(401);
  });
  return { app, admitted };
}

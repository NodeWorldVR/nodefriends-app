import { createHash, generateKeyPairSync, sign } from "node:crypto";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { Configuration, None, allowInsecureRequests, enableNonRepudiationChecks } from "openid-client";
import { expect, test } from "@playwright/test";
import {
  finishCognitoAuthorization,
  finishCognitoAuthorizationForNodeWorld,
  startCognitoAuthorization,
  type CognitoAuthorizationTransaction,
} from "../../app/cognito-oidc.server";

import { renewCognitoSessionIfNeeded, type CognitoSessionTokens } from "../../app/sessions/cognito-renewal.server";

type Mode = "ok" | "state" | "nonce" | "nodeworld-denied" | "renew" | "renew-rotate" | "renew-other";
const pair = generateKeyPairSync("rsa", { modulusLength: 2048 });
const kid = "fixture";
const jwk = { ...pair.publicKey.export({ format: "jwk" }), kid, alg: "RS256", use: "sig" };

async function createHarness(mode: Mode) {
  const clientId = "test-nodefriends";
  const code = "code-ephemere";
  let origin = "";
  let callback: URL;
  let configuration: Configuration;
  let transaction: CognitoAuthorizationTransaction | undefined;
  let providerNonce = "";
  let providerChallenge = "";
  let exchanged = false;
  let tokenRequests = 0;
  let localSession: CognitoSessionTokens | null = null;

  const server = createServer(async (req, res) => {
    try {
      const current = new URL(req.url ?? "/", origin);
      switch (current.pathname) {
        case "/begin": {
          const started = await startCognitoAuthorization(configuration, callback);
          transaction = started.transaction;
          res.writeHead(302, { location: started.authorizationUrl.href });
          res.end();
          return;
        }
        case "/authorize": {
          providerNonce = current.searchParams.get("nonce") ?? "";
          providerChallenge = current.searchParams.get("code_challenge") ?? "";
          const state = current.searchParams.get("state");
          if (
            current.searchParams.get("redirect_uri") !== callback.href ||
            current.searchParams.get("client_id") !== clientId ||
            current.searchParams.get("response_type") !== "code" ||
            current.searchParams.get("scope") !== "openid" ||
            current.searchParams.get("code_challenge_method") !== "S256" ||
            !providerNonce || !providerChallenge || !state
          ) throw new Error("Demande d’autorisation de test incohérente");
          const target = new URL(callback);
          target.searchParams.set("code", code);
          target.searchParams.set("state", mode === "state" ? "etat-incorrect" : state);
          res.writeHead(302, { location: target.href });
          res.end();
          return;
        }
        case "/token": {
          tokenRequests++;
          let body = "";
          for await (const chunk of req) body += chunk;
          const fields = new URLSearchParams(body);
          const grant = fields.get("grant_type");
          if (grant === "refresh_token") {
            if (fields.get("refresh_token") !== "fixture-refresh" || fields.get("client_id") !== clientId) {
              res.writeHead(400, { "content-type": "application/json" }).end(JSON.stringify({ error: "invalid_grant" }));
              return;
            }
            const epoch = Math.floor(Date.now() / 1000);
            const encode = (field: object) => Buffer.from(JSON.stringify(field)).toString("base64url");
            const data = [
              encode({ alg: "RS256", kid, typ: "JWT" }),
              encode({ iss: origin, aud: clientId, sub: mode === "renew-other" ? "autre-compte" : "compte-fictif", iat: epoch, exp: epoch + 60 }),
            ].join(".");
            const signature = sign("RSA-SHA256", Buffer.from(data), pair.privateKey).toString("base64url");
            res.writeHead(200, { "content-type": "application/json" }).end(JSON.stringify({
              token_type: "Bearer", access_token: "fixture", expires_in: 60, id_token: data + "." + signature,
              ...(mode === "renew-rotate" ? { refresh_token: "fixture-refresh-rotated" } : {}),
            }));
            return;
          }
          const verifier = fields.get("code_verifier") ?? "";
          if (exchanged || req.method !== "POST" || fields.get("grant_type") !== "authorization_code"
            || fields.get("code") !== code || fields.get("client_id") !== clientId
            || fields.get("redirect_uri") !== callback.href
            || createHash("sha256").update(verifier).digest("base64url") !== providerChallenge) {
            res.writeHead(400, { "content-type": "application/json" });
            res.end(JSON.stringify({ error: "invalid_grant" }));
            return;
          }
          exchanged = true;
          const epoch = Math.floor(Date.now() / 1000);
          const encode = (field: object) => Buffer.from(JSON.stringify(field)).toString("base64url");
          const data = [
            encode({ alg: "RS256", kid, typ: "JWT" }),
            encode({
              iss: origin, aud: clientId, sub: "compte-fictif", iat: epoch, exp: epoch + 60,
              nonce: mode === "nonce" ? "nonce-incorrect" : providerNonce,
            }),
          ].join(".");
          const signature = sign("RSA-SHA256", Buffer.from(data), pair.privateKey).toString("base64url");
          res.writeHead(200, { "content-type": "application/json" });
          res.end(JSON.stringify({
            token_type: "Bearer", access_token: "fixture", expires_in: 60, id_token: data + "." + signature,
          }));
          return;
        }
        case "/jwks":
          res.writeHead(200, { "content-type": "application/json" });
          res.end(JSON.stringify({ keys: [jwk] }));
          return;
        case "/callback": {
          const pending = transaction;
          transaction = undefined;
          if (!pending) throw new Error("Aucune transaction valide");
          if (mode === "nodeworld-denied") {
            const profile = await finishCognitoAuthorizationForNodeWorld(
              configuration, callback, current, pending, new URL("https://nodeworld.example"),
              async (input, init) => {
                if (String(input) !== "https://nodeworld.example/profiles/me" ||
                  !new Headers(init?.headers).get("authorization")?.startsWith("Bearer ")) {
                  throw new Error("Appel du contrat NodeWorld invalide");
                }
                return new Response(null, { status: 401 });
              },
            );
            res.writeHead(401, { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" });
            res.end(profile.kind);
            return;
          }
          const identity = await finishCognitoAuthorization(configuration, callback, current, pending);
          res.writeHead(200, { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" });
          if (mode.startsWith("renew")) {
            localSession = {
              ...identity, idToken: "fixture-expired", idTokenExpiresAt: new Date(0), refreshToken: "fixture-refresh",
            };
          }
          res.end("Identité vérifiée : " + identity.subject);
          return;
        }
        case "/renew": {
          const result = await renewCognitoSessionIfNeeded(configuration, localSession);
          if (result.kind !== "renewed") throw new Error("Renouvellement absent");
          localSession = result.tokens;
          res.writeHead(200, { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" });
          res.end("Session prolongée : " + result.tokens.subject);
          return;
        }
        default:
          res.writeHead(404);
          res.end();
      }
    } catch {
      res.writeHead(400, { "content-type": "text/plain; charset=utf-8" });
      res.end("Retour OIDC refusé");
    }
  });

  await new Promise<void>((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });
  origin = "http://127.0.0.1:" + (server.address() as AddressInfo).port;
  callback = new URL(origin + "/callback");
  configuration = new Configuration({
    issuer: origin,
    authorization_endpoint: origin + "/authorize",
    token_endpoint: origin + "/token",
    jwks_uri: origin + "/jwks",
    response_types_supported: ["code"],
    id_token_signing_alg_values_supported: ["RS256"],
  }, clientId, { token_endpoint_auth_method: "none" }, None());
  // Ne concerne que le serveur HTTP synthétique de ce test, sur loopback.
  allowInsecureRequests(configuration);
  enableNonRepudiationChecks(configuration);
  return {
    origin,
    tokenRequests: () => tokenRequests,
    refreshToken: () => localSession?.refreshToken,
    close: () => new Promise<void>((resolve, reject) => server.close(error => error ? reject(error) : resolve())),
  };
}

for (const mode of ["ok", "state", "nonce", "nodeworld-denied"] as const) {
  test(`T-16.02 · fournisseur OIDC synthétique : ${mode}`, async ({ page }) => {
    const fixture = await createHarness(mode);
    try {
      const response = await page.goto(fixture.origin + "/begin");
      if (mode === "ok") {
        expect(response?.status()).toBe(200);
        await expect(page.locator("body")).toHaveText("Identité vérifiée : compte-fictif");
        // Le même retour ne peut pas être traité une seconde fois dans le banc de test.
        expect((await page.reload())?.status()).toBe(400);
        expect(fixture.tokenRequests()).toBe(1);
      } else if (mode === "nodeworld-denied") {
        expect(response?.status()).toBe(401);
        await expect(page.locator("body")).toHaveText("api-denied");
        expect(fixture.tokenRequests()).toBe(1);
      } else {
        expect(response?.status()).toBe(400);
        await expect(page.locator("body")).toHaveText("Retour OIDC refusé");
        expect(fixture.tokenRequests()).toBe(mode === "state" ? 0 : 1);
      }
    } finally {
      await fixture.close();
    }
  });
}


for (const mode of ["renew", "renew-rotate", "renew-other"] as const) {
  test(`T-16.02 · renouvellement Cognito synthétique : ${mode}`, async ({ page }) => {
    const fixture = await createHarness(mode);
    try {
      expect((await page.goto(fixture.origin + "/begin"))?.status()).toBe(200);
      const refreshed = await page.goto(fixture.origin + "/renew");
      if (mode === "renew-other") {
        expect(refreshed?.status()).toBe(400);
        await expect(page.locator("body")).not.toContainText("autre-compte");
        expect(fixture.refreshToken()).toBe("fixture-refresh");
      } else {
        expect(refreshed?.status()).toBe(200);
        await expect(page.locator("body")).toHaveText("Session prolongée : compte-fictif");
        expect(fixture.refreshToken()).toBe(mode === "renew-rotate" ? "fixture-refresh-rotated" : "fixture-refresh");
      }
      expect(fixture.tokenRequests()).toBe(2);
    } finally {
      await fixture.close();
    }
  });
}
